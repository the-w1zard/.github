//                                    COMPUTE BACKOFF
import { CIRCUITBREAKER } from "../../resolvers/circuit_breaker/circuit_breaker.js";
export function computeBackoff(attempt, opts) {
    const raw = Math.min(opts.max, opts.base * Math.pow(opts.factor, attempt));
    if (!opts.jitter)
        return raw;
    // full jitter, per AWS backoff guidance
    return Math.random() * raw;
}
// #endregion
// #region ███████████████ LONGPOLL ████████████████████████████████████████████████████
export class LPEmitter {
    listeners = new Map();
    on(event, handler) {
        if (!this.listeners.has(event))
            this.listeners.set(event, new Set());
        this.listeners.get(event).add(handler);
        return () => this.off(event, handler);
    }
    off(event, handler) {
        this.listeners.get(event)?.delete(handler);
    }
    emit(event, p) {
        this.listeners.get(event)?.forEach((h) => {
            try {
                h(p);
            }
            catch {
                /* listener errors never break the poll loop */
            }
        });
    }
    clear() {
        this.listeners.clear();
    }
}
export function hasWindow() {
    return typeof window !== 'undefined';
}
export function hasDocument() {
    return typeof document !== 'undefined';
}
export function hasBroadcastChannel() {
    return typeof BroadcastChannel !== 'undefined';
}
export function hasNavigatorOnline() {
    return typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean';
}
export function defaultRetryable(status, _error) {
    if (status === null)
        return true; // network error / timeout — retryable
    if (status === 408)
        return true;
    if (status >= 500)
        return true;
    if (status === 429)
        return true;
    return false; // 4xx (auth, not found, etc.) — terminal
}
/**
 * const poll = new LongPoll<ChatMessage[]>({
  url: '/api/events',
  getCursor: (state) => ({ since: state.cursor }),
  setCursor: (data) => data.nextCursor,
  backoff: { base: 1000, factor: 2, max: 30_000, jitter: true },
  timeoutMs: 30_000,
  inactivityMs: 45_000,
  retryable: (status) => status === 408 || status >= 500,
  crossTabLeaderElection: true,
});

poll.on('data', (messages) => renderMessages(messages));
poll.on('error', (err) => console.warn('poll error', err));
poll.start();

// or, async-iterator style:
for await (const messages of poll) {
  renderMessages(messages);
}
 */
export class LONGPOLL {
    opts;
    backoffOpts;
    adaptiveOpts;
    circuitBreaker = null;
    LPEmitter = new LPEmitter();
    _state = 'idle';
    abortController = null;
    inactivityTimer = null;
    scheduleTimer = null;
    cursor;
    attempt = 0;
    currentAdaptiveDelay = 0;
    inFlight = false; // concurrency guard
    destroyed = false;
    // cross-tab leader election
    rt = null;
    _isLeader = true;
    leaderHeartbeatTimer = null;
    lastLeaderPing = 0;
    // async-iterator plumbing
    pullQueue = [];
    pushQueue = [];
    constructor(options) {
        this.opts = {
            timeoutMs: 30_000,
            inactivityMs: 0,
            pauseOnHidden: true,
            pauseOnOffline: true,
            ...options,
        };
        this.backoffOpts = {
            base: 1000,
            factor: 2,
            max: 30_000,
            jitter: true,
            ...options.backoff,
        };
        this.adaptiveOpts = {
            min: 0,
            max: 8000,
            step: 500,
            ...options.adaptiveInterval,
        };
        this.cursor = options.getInitialCursor?.();
        if (options.crossTabLeaderElection && hasBroadcastChannel()) {
            this.setupLeaderElection();
        }
        if (this.opts.pauseOnHidden && hasDocument()) {
            document.addEventListener('visibilitychange', this.handleVisibilityChange);
        }
        if (this.opts.pauseOnOffline && hasWindow()) {
            window.addEventListener('online', this.handleOnline);
            window.addEventListener('offline', this.handleOffline);
        }
        if (options.circuitBreaker !== false) {
            const cb = options.circuitBreaker ?? {};
            this.circuitBreaker = new CIRCUITBREAKER({
                enabled: true,
                failureThreshold: cb.failureThreshold ?? 5,
                cooldownMs: cb.cooldownMs ?? 15_000,
                cooldownFactor: cb.cooldownFactor ?? 2,
                cooldownMaxMs: cb.cooldownMaxMs ?? 300_000,
                halfOpenMaxAttempts: cb.halfOpenMaxAttempts ?? 1,
            }, (from, to) => {
                this.LPEmitter.emit('circuitChange', { from, to });
                this.opts.onMetric?.({
                    type: to === 'open' ? 'circuitOpen' : to === 'half-open' ? 'circuitHalfOpen' : 'circuitClose',
                });
                if (to === 'open') {
                    this.setState('circuit-open');
                }
                else if (this._state === 'circuit-open') {
                    // let the loop re-enter its normal connecting/backoff flow
                    this.setState('connecting');
                }
            });
        }
    }
    // -- public getters --------------------------------------------------
    get state() {
        return this._state;
    }
    get isLeader() {
        return this._isLeader;
    }
    // -- public API ---------------------------------------------------------
    start() {
        if (this.destroyed)
            throw new Error('LongPoll instance was destroyed');
        if (this._state !== 'idle' && this._state !== 'closed')
            return;
        this.setState('connecting');
        this.loop();
    }
    async stop() {
        this.clearTimers();
        this.abortController?.abort();
        this.setState('closed');
        this.LPEmitter.emit('close', undefined);
    }
    destroy() {
        this.destroyed = true;
        this.clearTimers();
        this.abortController?.abort();
        this.rt?.close();
        if (this.opts.pauseOnHidden && hasDocument()) {
            document.removeEventListener('visibilitychange', this.handleVisibilityChange);
        }
        if (this.opts.pauseOnOffline && hasWindow()) {
            window.removeEventListener('online', this.handleOnline);
            window.removeEventListener('offline', this.handleOffline);
        }
        this.LPEmitter.clear();
        // release any pending async-iterator consumers
        this.pullQueue.forEach((resolve) => resolve({ value: undefined, done: true }));
        this.pullQueue = [];
    }
    pause() {
        if (this._state === 'closed' || this._state === 'paused')
            return;
        this.clearTimers();
        this.abortController?.abort();
        this.setState('paused');
    }
    resume() {
        if (this._state !== 'paused')
            return;
        this.setState('connecting');
        this.loop();
    }
    on(event, handler) {
        return this.LPEmitter.on(event, handler);
    }
    off(event, handler) {
        this.LPEmitter.off(event, handler);
    }
    [Symbol.asyncIterator]() {
        return {
            next: () => {
                if (this.pushQueue.length > 0) {
                    return Promise.resolve({ value: this.pushQueue.shift(), done: false });
                }
                if (this.destroyed || this._state === 'closed') {
                    return Promise.resolve({ value: undefined, done: true });
                }
                return new Promise((resolve) => this.pullQueue.push(resolve));
            },
            return: () => {
                this.stop();
                return Promise.resolve({ value: undefined, done: true });
            },
        };
    }
    get circuitState() { return this.circuitBreaker?.state ?? 'closed'; }
    // -- core loop ------------------------------------------------------------
    async loop() {
        while (!this.destroyed && this._state !== 'closed' && this._state !== 'paused') {
            if (!this._isLeader) {
                await this.sleep(1000);
                continue;
            }
            if (this.circuitBreaker && !this.circuitBreaker.canAttempt()) {
                // circuit is open and cooldown hasn't elapsed — don't touch the network at all
                await this.sleep(Math.min(this.circuitBreaker.cooldownRemainingMs, 5000));
                continue;
            }
            if (this.inFlight)
                return;
            await this.pollOnce();
            if (this.destroyed || this._state === 'closed' || this._state === 'paused')
                return;
            const delay = this._state === 'backoff'
                ? computeBackoff(this.attempt, this.backoffOpts)
                : this.currentAdaptiveDelay;
            if (this._state === 'backoff') {
                this.LPEmitter.emit('retry', { attempt: this.attempt, delayMs: delay });
                this.opts.onMetric?.({ type: 'retry', attempt: this.attempt });
            }
            await this.sleep(delay);
        }
    }
    async pollOnce() {
        this.inFlight = true;
        const fetcher = this.opts.fetcher ?? globalThis.fetch;
        if (!fetcher) {
            this.handleFailure(null, new Error('No fetch implementation available'));
            this.inFlight = false;
            return;
        }
        this.abortController = new AbortController();
        this.armInactivityWatchdog();
        const url = typeof this.opts.url === 'function' ? this.opts.url() : this.opts.url;
        let init = {
            ...this.opts.buildRequest?.(this.cursor),
            signal: this.timeoutSignal(this.abortController),
        };
        if (this.opts.interceptors?.beforeRequest) {
            init = await this.opts.interceptors.beforeRequest(init);
            // beforeRequest may have replaced signal; ensure ours still wins
            init.signal = init.signal ?? this.abortController.signal;
        }
        const startedAt = Date.now();
        this.opts.onMetric?.({ type: 'request', attempt: this.attempt });
        try {
            const res = await fetcher(url, init);
            this.clearInactivityWatchdog();
            await this.opts.interceptors?.onResponse?.(res);
            if (!res.ok) {
                const retryable = (this.opts.retryable ?? defaultRetryable)(res.status, null);
                if (retryable) {
                    this.handleFailure(res.status, new Error(`HTTP ${res.status}`));
                }
                else {
                    this.LPEmitter.emit('error', new Error(`Non-retryable HTTP ${res.status}`));
                    await this.stop();
                }
                return;
            }
            const parsed = this.opts.parseResponse
                ? await this.opts.parseResponse(res)
                : { data: (await res.json()) };
            if (parsed.cursor !== undefined)
                this.cursor = parsed.cursor;
            this.opts.onMetric?.({
                type: 'success',
                durationMs: Date.now() - startedAt,
                status: res.status,
            });
            this.attempt = 0;
            this.circuitBreaker?.recordSuccess();
            if (this._state !== 'open' && this._state !== 'circuit-open') {
                this.setState('open');
                this.LPEmitter.emit('open', undefined);
            }
            else if (this._state === 'circuit-open') {
                this.setState('open');
                this.LPEmitter.emit('open', undefined);
            }
            this.attempt = 0;
            if (this._state !== 'open') {
                this.setState('open');
                this.LPEmitter.emit('open', undefined);
            }
            if (parsed.data !== null && parsed.data !== undefined) {
                this.emit(parsed.data);
                this.currentAdaptiveDelay = this.adaptiveOpts.min;
            }
            else {
                // empty response — back off the *polling cadence*, not the retry backoff
                this.currentAdaptiveDelay = Math.min(this.adaptiveOpts.max, this.currentAdaptiveDelay + this.adaptiveOpts.step);
            }
            this.broadcastToFollowers(parsed.data);
        }
        catch (err) {
            this.clearInactivityWatchdog();
            const isAbort = err instanceof Error && err.name === 'AbortError';
            this.opts.onMetric?.({
                type: isAbort ? 'timeout' : 'error',
                durationMs: Date.now() - startedAt,
                error: err,
            });
            const retryable = (this.opts.retryable ?? defaultRetryable)(null, err);
            if (retryable) {
                this.handleFailure(null, err);
            }
            else {
                this.LPEmitter.emit('error', err);
                await this.stop();
            }
        }
        finally {
            this.inFlight = false;
        }
    }
    handleFailure(status, error) {
        this.attempt += 1;
        this.circuitBreaker?.recordFailure();
        this.LPEmitter.emit('error', error);
        this.opts.onMetric?.({ type: 'error', status: status ?? undefined, error, attempt: this.attempt });
        if (this.circuitBreaker?.state !== 'open') {
            this.setState('backoff');
        }
    }
    // -- emission (event + async iterator) -----------------------------------
    emit(data) {
        this.LPEmitter.emit('data', data);
        if (this.pullQueue.length > 0) {
            this.pullQueue.shift()({ value: data, done: false });
        }
        else {
            this.pushQueue.push(data);
        }
    }
    // -- timeout / inactivity watchdog --------------------------------------
    timeoutSignal(controller) {
        if (this.opts.timeoutMs > 0) {
            setTimeout(() => controller.abort(), this.opts.timeoutMs);
        }
        return controller.signal;
    }
    armInactivityWatchdog() {
        if (!this.opts.inactivityMs)
            return;
        this.inactivityTimer = setTimeout(() => {
            this.abortController?.abort();
        }, this.opts.inactivityMs);
    }
    clearInactivityWatchdog() {
        if (this.inactivityTimer) {
            clearTimeout(this.inactivityTimer);
            this.inactivityTimer = null;
        }
    }
    // -- state machine --------------------------------------------------------
    setState(next) {
        if (next === this._state)
            return;
        const from = this._state;
        this._state = next;
        this.LPEmitter.emit('stateChange', { from, to: next });
    }
    sleep(ms) {
        return new Promise((resolve) => {
            this.scheduleTimer = setTimeout(resolve, Math.max(0, ms));
        });
    }
    clearTimers() {
        if (this.scheduleTimer)
            clearTimeout(this.scheduleTimer);
        if (this.inactivityTimer)
            clearTimeout(this.inactivityTimer);
        if (this.leaderHeartbeatTimer)
            clearInterval(this.leaderHeartbeatTimer);
        this.scheduleTimer = null;
        this.inactivityTimer = null;
    }
    // -- visibility / online guards -------------------------------------------
    handleVisibilityChange = () => {
        if (document.hidden) {
            if (this._state === 'open' || this._state === 'backoff' || this._state === 'connecting') {
                this.pause();
            }
        }
        else if (this._state === 'paused') {
            this.resume();
        }
    };
    handleOnline = () => {
        if (this._state === 'paused')
            this.resume();
    };
    handleOffline = () => {
        if (this._state !== 'closed')
            this.pause();
    };
    // -- cross-tab leader election --------------------------------------------
    // Simple ping-based election: every tab announces itself; the tab with the
    // lowest random id that has pinged recently is leader. Non-leaders receive
    // data via broadcast instead of polling themselves.
    tabId = Math.random().toString(36).slice(2);
    setupLeaderElection() {
        this.rt = new BroadcastChannel(this.opts.channelName ?? 'longpoll-leader');
        this.rt.onmessage = (evt) => {
            const msg = evt.data;
            if (msg.type === 'ping' && msg.id) {
                if (msg.id < this.tabId)
                    this._isLeader = false;
            }
            else if (msg.type === 'data' && !this._isLeader) {
                this.emit(msg.data);
            }
        };
        this.leaderHeartbeatTimer = setInterval(() => {
            this._isLeader = true; // assume leadership, get contradicted by pings
            this.rt.postMessage({ type: 'ping', id: this.tabId });
        }, 2000);
    }
    broadcastToFollowers(data) {
        if (this.rt && this._isLeader && data != null) {
            this.rt.postMessage({ type: 'data', data });
        }
    }
}
/**

 */
// #endregion
