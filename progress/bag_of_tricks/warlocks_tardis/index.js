class WARLOCKS_TARDIS {
    //public root: WALOCKS_DOOM_CONTAINER<T>;
    constructor() {
        //this.root = root;
        //const [v, setV] = this._useSSSCLASS();
        //	this.root.locks_tardis.setPrev(setV, this);
        //	this.master = v;
        //	useEffect(() => { this.master = v; }, [v]);
    }
    //public FULFIL_THIS_WARLOCKS_TARDIS(r: A) {		this.root = r;	}
    //public REFRESH_WARLOCKS_TARDIS_ROOT() {		return this.root.acquire_root("REFRESH_WARLOCKS_TARDIS_ROOT");	}
    wait_and_promise_(timeoutMs, k, sl, ms, rt, isOpen, current) {
        return new Promise((resolve, reject) => {
            let timer;
            const unsub = this.root.rs.sub((next) => {
                if (next?.opened) {
                    if (timer)
                        clearTimeout(timer);
                    unsub();
                    resolve(next.value);
                }
            }, k, sl, ms, rt);
            if (isOpen) { // opened while we were subscribing
                if (timer)
                    clearTimeout(timer);
                unsub();
                resolve(current);
                return;
            }
            if (timeoutMs) {
                timer = setTimeout(() => {
                    unsub();
                    reject(new Error(`[rift] wait() timed out after ${timeoutMs}ms`));
                }, timeoutMs);
            }
        });
    }
    timedPromise_(gate, timeoutMs) {
        let timer;
        const timeout = new Promise((_, reject) => {
            timer = setTimeout(() => reject(new Error(`[rift] wait() timed out after ${timeoutMs}ms`)), timeoutMs);
        });
        return Promise.race([gate, timeout]).finally(() => clearTimeout(timer));
    }
    async runWithRetry(fn, label, maxAttempts = 3, baseDelay = 1000) {
        let attempt = 0;
        let delay = baseDelay;
        while (attempt < maxAttempts) {
            try {
                return await fn();
            }
            catch (err) {
                attempt++;
                console.log(`[TimeMachine:${label}] attempt ${attempt} failed`, err);
                if (attempt >= maxAttempts) {
                    console.log(`[TimeMachine:${label}] all retries failed`);
                    return;
                }
                await new Promise((res) => setTimeout(res, delay));
                delay *= 2;
            }
        }
    }
    async retryWithBackoff({ attempts = 4, baseDelayMs = 1000, maxDelayMs = 12000, isCancelled = () => false, attempt = async (n) => {
        console.log(`[STAFF_AGAIN] attempt ${n}`);
    }, onAttemptFailed = (n, e) => console.log(`attempt ${n} failed`, e), onGiveUp = () => console.log("[✘][THE_WIZARD][STAFF_AGAIN]"), }) {
        /**
    useEffect(() => {
        let cancelled = false;
        retryWithBackoff({
            isCancelled: () => cancelled,
            attempt: async (n) => {
                console.log(`[STAFF_AGAIN] attempt ${n}`);
                return staff ?? undefined;
            },
        });
        return () => { cancelled = true; };
    }, []);
    */
        const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
        const maxDelay = maxDelayMs ?? Infinity;
        let delay = baseDelayMs;
        for (let n = 1; n <= attempts; n++) {
            if (isCancelled?.())
                return undefined;
            try {
                const v = await attempt(n);
                if (v !== undefined)
                    return v;
            }
            catch (err) {
                onAttemptFailed?.(n, err);
            }
            if (n === attempts)
                break;
            if (isCancelled?.())
                return undefined;
            await sleep(delay);
            if (isCancelled?.())
                return undefined;
            delay = Math.min(delay * 2, maxDelay);
        }
        onGiveUp?.();
        return undefined;
    }
    patchState(setState, patch) {
        setState((prev) => ({ ...prev, ...patch }));
    }
    onceB(fn) {
        let called = false;
        let value;
        return ((...args) => {
            if (!called) {
                called = true;
                value = fn(...args);
            }
            return value;
        });
    }
    once(fn) {
        let cached;
        let done = false;
        return () => {
            if (!done) {
                cached = fn();
                done = true;
            }
            return cached;
        };
    }
    lazy(factory) {
        return new Lazy(factory);
    }
    executor() { return new _serialExecutor(); }
    invoke = (fn) => (_event) => fn(); // Make an event handler that ignores the event.
    ignoreArg = (fn) => (_arg) => fn(); // Adapt a no-argument callback to APIs that pass an event.
    sleep_ = (ms) => new Promise(resolve => setTimeout(resolve, ms));
    setKey_(setState, key, value) {
        setState((prev) => ({ ...prev, [key]: value }));
    }
    setPrevB_(setter) { setter((prev) => !prev); } //  setPrev(setV, this);
    setPrev_(setter, v, k) { setter((prev) => (k !== undefined ? { ...prev, [k]: v } : { ...prev, ...v })); }
    gate() {
        // It's deferred minus the failure case. And it's the right choice when failure genuinely doesn't exist — "wait for this thing to be ready" is not a thing that fails, it just takes longer than you're willing to wait. So the caller brings the timeout (which is what wait(ms) does), not the gate. That asymmetry is important: the gate doesn't decide what "too late" means; the waiter does. Which is why wait(0) = forever and wait(5000) = give up at 5s are both correct — the gate is timeless, the wait has a time.
        let resolve;
        const promise = new Promise((r) => {
            resolve = r;
        });
        return { promise, open: resolve };
    }
    reGate() {
        /**
     * const g = gate<void>()

    g.open()
    await g.promise // resolves

    g.reset()

    const next = g.promise
    g.open()
    await next // resolves in the next cycle
    */
        let open;
        let promise;
        let opened = false;
        const reset = () => {
            opened = false;
            promise = new Promise((resolve) => (open = resolve));
        };
        const release = (v) => {
            if (opened)
                return;
            opened = true;
            open(v);
        };
        reset();
        return {
            get promise() {
                return promise;
            },
            get opened() {
                return opened;
            },
            open: release,
            reset,
        };
    }
    Finally(value, fn) {
        fn();
        return value;
    }
    evaluator(v) {
        // ── axis 2 first: is it async? thenable (promise-like, not necessarily Promise)  ─────────────────────══
        if (v != null && typeof v.then === 'function') /* */
            return 'thenable';
        // ─── async iterable ───────────────────────────────────────────────────────────────────────═────────────
        if (v != null && typeof v[Symbol.asyncIterator] === 'function') /* */
            return 'async-iterable';
        // ── axis 1: what shape? ────────────────────────────────────────────────────────────────────────────────
        if (v === null) /* null (typeof null === 'object', so separate) */
            return 'null';
        const t = typeof v /* */;
        if (t !== 'object' && t !== 'function') /* primitive: str/num/bool/bigint/sym/undefined */
            return t;
        if (typeof v === 'function') /* function */
            return 'function';
        if (ArrayBuffer.isView(v)) /* TypedArray or DataView */
            return 'array';
        if (v instanceof Map) /* */
            return 'map';
        if (v instanceof Set) /* */
            return 'set';
        if (v instanceof Date) /* */
            return 'date';
        if (v instanceof RegExp) /* */
            return 'regexp';
        if (v instanceof Error) /* */
            return 'error';
        if (typeof v[Symbol.iterator] === 'function') /* */
            return 'iterable';
        if (t === 'object') /* plain record */
            return 'object';
        // ─── iterable ──────────────────────────────────────────────────────────────────────────────────────────
        if (v != null && typeof v[Symbol.iterator] === 'function') /* */
            return 'iterator';
        if (typeof v === 'string') /* */
            return 'string';
        if (typeof v === 'number') /* */
            return 'number';
        if (typeof v === 'boolean') /* */
            return 'boolean';
        if (typeof v === 'bigint') /* */
            return 'bigint';
        if (typeof v === 'symbol') /* */
            return 'symbol';
        if (typeof v === 'undefined') /* */
            return 'undefined';
        // ─── objects by constructor ────────────────────────────────────────────────────────────────────────────
        if (v instanceof Array) /* or Array.isArray(v) */
            return 'Array';
        if (v instanceof WeakMap) /* */
            return 'WeakMap';
        if (v instanceof WeakSet) /* */
            return 'WeakSet';
        if (v instanceof Promise) /* */
            return 'Promise';
        if (v instanceof ArrayBuffer) /* */
            return 'ArrayBuffer';
        // ─── node-specific ─────────────────────────────────────────────────────────────────────────────────────
        if (v instanceof Buffer) /* Node buffer */
            return 'Buffer';
        if (v instanceof URL) /* oWHATWG URL */
            return 'URL';
        if (v instanceof URLSearchParams) /* */
            return 'URLSearchParams';
        // ─── plain object / record ─────────────────────────────────────────────────────────────────────────────
        if (typeof v === 'object' && v !== null && !Array.isArray(v)
            && !(v instanceof Map) && !(v instanceof Set)) /* */
            return 'plainObject';
        // ───────────────────────────────────────────────────────────────────────────────────────────────────────
    }
    deferred() {
        let resolve;
        let reject;
        const promise = new Promise((res, rej) => {
            resolve = res;
            reject = rej;
        });
        return { promise, resolve, reject };
    }
    callIf(condition, fn) {
        return condition ? fn() : undefined;
    }
    barrier(n) {
        // Resolves when n callers have called .arrive(). That's it. And this is the only correct way to express "wait until N things have happened" without inventing a shared counter, a mutex, and a condition variable every time. Every distributed system, every parallel test runner, every "wait for all peers to check in" pattern, every "wait for the rasterizer to finish N tiles" — all of them are barriers. And 99% of them hand-roll the counter and the resolve call and get the race condition wrong.
        const { promise, resolve } = this.gate();
        let arrived = 0;
        return {
            arrive() {
                if (++arrived >= n)
                    resolve();
            },
            wait() {
                return promise;
            },
        };
    }
}
class _serialExecutor {
    chain = Promise.resolve();
    enqueue(fn) {
        const run = this.chain.then(fn);
        this.chain = run.then(() => undefined, () => undefined);
        return run;
    }
    get idle() { return this.chain; }
}
export function executor() { return new _serialExecutor(); }
export class Lazy {
    _factory;
    _isValueCreated = false;
    _value = null;
    get isValueCreated() { return this._isValueCreated; }
    get value() {
        if (!this._isValueCreated) {
            this._value = this._factory();
            this._isValueCreated = true;
        }
        return this._value;
    }
    constructor(factory) { this._factory = factory; }
}
