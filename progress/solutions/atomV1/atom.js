export class SIGNAL_CELL {
    at(k) { return `${k}_ATOM_`; }
    initial;
    key;
    node; // The one canonical value source. Alien owns value storage, dependency tracking, computed propagation, effects, and batching.
    globalListeners = new Set();
    listeners = new Set(); // Platform/manual subscriptions: state.subscribe(key, callback)
    externalSubscribers = new Set(); // Component/hook/render bridge subscriptions: signal read in a component → notifyHook(hookKey)
    waiters = new Set(); // Await-next-write subscriptions.
    conflict;
    conflictStrategy;
    version = 0;
    undoStack;
    historyIndex = 0;
    history;
    historyMax = 50;
    // Index of the currently materialized snapshot. `0` is always the initial snapshot when history is enabled.
    persisted = false;
    hasWritten = false;
    lifecycle;
    async;
    metrics;
    sealed = false;
    frozen = false;
    schema;
    contracts = new Map();
    causal = [];
    lastWriteSource;
    batches = new Set();
    batchQueue = new Map();
    batchOpts = new Map();
    triggerRender = true;
    boundary = 'same-app';
    constructor(key, initial, options) {
        this.key = key;
        this.initial = initial;
        this.node = master_.pf.signal(initial);
        if (options?.schema)
            this.schema = options.schema;
        if (options?.lifecycle)
            this.lifecycle = options.lifecycle;
        if (options?.conflict)
            this.conflict = options.conflict;
        if (options?.conflictStrategy)
            this.conflictStrategy = options.conflictStrategy;
        if (options?.triggerRender !== undefined) {
            this.triggerRender = options.triggerRender;
        }
        if (options?.history) {
            this.historyMax = Math.max(1, options.history.max ?? 50);
            this.history = [{ k: 0, value: initial, timestamp: Date.now(), source: "initial", }];
            this.historyIndex = 0;
        }
    }
    read() {
        /**
         * Tracking read:
         * Alien records computed/effect dependencies here.
         */
        return this.node();
    }
    peek() {
        /**
         * Non-tracking read if Alien exposes `peek`.
         */
        return this.node.peek?.() ?? this.node();
    }
    write(incoming, options = {}) {
        if (this.frozen)
            return this.peek();
        const previous = this.peek();
        let next = typeof incoming === "function" ? incoming(previous) : incoming;
        next = this.validate(next);
        if (!Object.is(previous, next) && this.conflict) {
            const resolved = master_.pf._resolveConflict(this.conflict, previous, next, this.conflictStrategy);
            if (resolved === null)
                return previous;
            next = resolved;
        }
        this.assertContracts(next, previous);
        if (Object.is(previous, next))
            return previous;
        this.hasWritten = true;
        this.node(next);
        this.version += 1;
        this.lastWriteSource = options.source ?? "write";
        if (options.recordHistory !== false) {
            this.recordHistory(previous, next, this.lastWriteSource);
        }
        this.recordCausal(next, this.lastWriteSource, options.cause);
        this.recordMetrics();
        this.lifecycle?.onWrite?.(next, previous);
        this.notifyListeners({ key: this.key, previous, current: next, version: this.version, timestamp: Date.now(), source: this.lastWriteSource, });
        this.resolveWaiters(next);
        if (options.triggerRender ?? this.triggerRender) {
            this.notifyExternalSubscribers();
        }
        return next;
    }
    subscribe(listener) {
        let listeners = master_.pf._listeners.get(this.key);
        if (!listeners) {
            listeners = new Set();
            master_.pf._listeners.set(this.key, listeners);
        }
        listeners.add(listener);
        return () => {
            listeners.delete(listener);
            if (listeners.size === 0) {
                master_.pf._listeners.delete(this.key);
            }
        };
    }
    subscribeExternal(callback) {
        let _externalSubscribers = master_.pf._externalSubscribers.get(this.key);
        if (!_externalSubscribers) {
            _externalSubscribers = new Set();
            master_.pf._externalSubscribers.set(this.key, _externalSubscribers);
        }
        _externalSubscribers.add(callback);
        return () => {
            _externalSubscribers.delete(callback);
            if (_externalSubscribers.size === 0) {
                master_.pf._externalSubscribers.delete(this.key);
            }
        };
    }
    waitForNext() {
        return new Promise(resolve => {
            master_.pf._waiters.set(this.key, new Set([...(master_.pf._waiters.get(this.key) ?? []), resolve]));
        });
    }
    setSchema(schema) {
        this.schema = schema;
        return this;
    }
    setLifecycle(lifecycle) {
        this.lifecycle = lifecycle;
        return this;
    }
    setConflict(conflict, strategy) {
        this.conflict = conflict;
        this.conflictStrategy = strategy;
        return this;
    }
    setFrozen() {
        this.frozen = true;
    }
    setUnfrozen() {
        this.frozen = false;
    }
    setSealed() {
        this.sealed = true;
    }
    setUnsealed() {
        this.sealed = false;
    }
    setBoundary() {
    }
    validate(next) {
        if (!this.schema) {
            return next;
        }
        return master_.pf._validateSchema(this.schema, next);
    }
    assertContracts(next, previous) {
        for (const contract of this.contracts.values()) {
            let valid = false;
            try {
                valid = contract.postcondition(next, previous);
            }
            catch (error) {
                console.error(`[Sauron] contract "${contract.name}" threw for "${String(this.key)}":`, error);
            }
            if (valid)
                continue;
            const message = `[Sauron] contract "${contract.name}" violated ` +
                `on write to "${String(this.key)}"`;
            if (contract.block) {
                throw new Error(message);
            }
            console.error(message);
        }
    }
    recordHistory(previous, next, source) {
        if (!this.history)
            return;
        this.history.splice(this.historyIndex + 1);
        const last = this.history[this.history.length - 1];
        this.history.push({
            k: (last?.k ?? -1) + 1,
            prev: previous,
            value: next,
            next,
            timestamp: Date.now(),
            source,
            undone: false,
        });
        while (this.history.length > this.historyMax) {
            this.history.shift();
        }
        this.historyIndex = this.history.length - 1;
    }
    getHistory() { return this.history ?? []; }
    timeTravel(steps = 1) {
        if (!this.history?.length || steps <= 0)
            return undefined;
        const idx = Math.max(0, Math.min(this.history.length - 1, this.historyIndex + steps));
        if (idx === this.historyIndex)
            return undefined;
        this.historyIndex = idx;
        return this.replayHistory("time-travel");
    }
    back(steps = 1) { return this.timeTravel(-Math.abs(steps)); }
    forward(steps = 1) { return this.timeTravel(Math.abs(steps)); }
    goto(sequence) {
        if (!this.history?.length)
            return undefined;
        const idx = this.history.findIndex(entry => entry.k === sequence);
        if (idx < 0 || idx === this.historyIndex)
            return undefined;
        this.historyIndex = idx;
        return this.replayHistory("time-travel.goto");
    }
    replayHistory(source) {
        const entry = this.history[this.historyIndex];
        return this.write(entry.value, {
            source,
            cause: "time-travel",
            triggerRender: true,
            recordHistory: false,
        });
    }
    recordCausal(value, source, cause) {
        this.causal.push({ value, source, cause, timestamp: Date.now(), });
        if (this.causal.length > 100) {
            this.causal.shift();
        }
    }
    recordMetrics() {
        if (!this.metrics)
            return;
        this.metrics.writeCount += 1;
        this.metrics.lastWrite = Date.now();
    }
    notifyListeners(change) {
        const listeners = master_.pf._listeners.get(this.key);
        if (!listeners)
            return;
        for (const listener of listeners) {
            try {
                listener(change);
            }
            catch (error) {
                console.error(`[Sauron:SIGNAL_CELL:${String(this.key)}] listener failed:`, error);
            }
        }
    }
    resolveWaiters(value) {
        const waiting = master_.pf._waiters.get(this.key);
        if (!waiting)
            return;
        master_.pf._waiters.delete(this.key);
        for (const resolve of waiting) {
            try {
                resolve(value);
            }
            catch (error) {
                console.error(`[Sauron:SIGNAL_CELL:${String(this.key)}] waiter failed:`, error);
            }
        }
    }
    notifyExternalSubscribers() {
        const subscribers = master_.pf._externalSubscribers.get(this.key);
        if (!subscribers)
            return;
        for (const callback of subscribers) {
            try {
                master_.pf.callback();
            }
            catch (error) {
                console.error(`[Sauron:SIGNAL_CELL:${String(this.key)}] external subscriber failed:`, error);
            }
        }
    }
}
