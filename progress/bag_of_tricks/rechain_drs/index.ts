export class ReChain<T = A> {
    public initial_value: A
    public id: A
    constructor(value?: A, id?: A) { this.initial_value = value; this.id = id ? id : _sid() }

    private _use() {
         return master_.rs.useCell(this.initial_value, `re_chain_${this.id}`)
    }
    // the ONLY place a value changes hands — a fresh chain, nothing mutated.
    // write=true means this transformation broadcasts to the store + bus.
    private step(next: A, write = false): ReChain<A> {
        if (write) {
            const [, setV] = this._use();
            setV(next);
        }
        return next instanceof ReChain ? next : new ReChain(next, this.id);
    }
    // when/if/switch return a branch view: then and otherwise can BOTH be
    // written (only one fires, like Chain), and each call returns a fresh
    // ReChain — nothing mutated, order-independent. ✔ ✘
    private branch(passed: boolean) {
        const step = (next: A, write = false) => this.step(next, write);
        return {
            then: (fn: A) => (passed ? step(fn(this.done()), true) : this),
            otherwise: (fn: A) => (passed ? this : step(fn(this.done()), true)),
            else: (fn: A) => (passed ? this : step(fn(this.done()), true)),
            done: () => this.done(),
        };
    }
    public when(pred: (v: T) => boolean) {
        const [v] = this._use()
      //  log(`[RE_CHAIN][WHEN]`, { success: '✔', VALUE: v, PRED: pred, }, t.info)
        return this.branch(!!pred(v));
    }
    public if(pred: (v: T) => boolean) {
        const [v] = this._use()
      //  log(`[RE_CHAIN][IF]`, { success: '✔', VALUE: v, PRED: pred, }, t.info)
        return this.branch(!!pred(v));
    }
    public switch() {
        const [v, setV] = this._use()
        let matched = false;
        let out: ReChain<A> = this;
    //    log(`[RE_CHAIN][SWITCH]`, { success: '✔', VALUE: v, }, t.info)
        const self = this
        return {
            case(val: A, fn: A) {
                if (!matched && (v === val || Object.is(v, val))) {
                    matched = true;
                    const next = fn(v);
                    setV(next); // write-through ✔
                    out = new ReChain(next, self.id);
                }
                return self;
            },
            default(fn: A) {
                if (!matched) {
                    const next = fn(v);
                    setV(next); // write-through ✔
                    out = new ReChain(next, self.id);
                }
                return self;
            },
            done: () => out.done(),
        };
    }
    public gate(pred: (v: T) => boolean): this {
        const [v] = this._use()
        if (!pred(v)) {
            const err: A = new Error('[Chain.gate] predicate failed');
            err.value = v;
         //   log(`[RE_CHAIN][GATE]`, { success: '✘', VALUE: v, PRED: pred, ERROR: err }, t.error)
            throw err;
        }
      //  log(`[RE_CHAIN][GATE]`, { success: '✔', VALUE: v, PRED: pred, }, t.info)
        return this;
    }
    public guard(pred: (v: T) => boolean, onFail?: (v: T) => A) {
        const [v, setV] = this._use()
        if (pred(v)) return this;
        const fallback = onFail ? onFail(v) : v;
        setV(fallback); // write-through ✔
        return this.step(fallback);
    }
    public tap(fn: (v: T) => A) {
        const [v] = this._use()
        fn(v);
        return this;
    }
    public set(k: string, val: A) {
        const [v, setV] = this._use()
        const next = { ...v, [k]: val };
        setV(next); // write-through ✔
        return this.step(next);
    }
    public patch(obj: object) {
        const [v, setV] = this._use()
        const next = { ...v, ...obj };
        setV(next); // write-through ✔
        return this.step(next);
    }
    public get(k: string) {
        const [v] = this._use()
        return this.step(v?.[k]);
    }
    public merge(other: A) {
        const [v, setV] = this._use()
        const next = { ...v, ...(other?.initial_value ?? other) };
        setV(next); // write-through ✔
        return this.step(next);
    }
    public delay(m: number): Promise<ReChain<T>> {
        return new Promise((resolve) => setTimeout(() => resolve(this), m));
    }
    public throw(err: A): never {
        throw err instanceof Error ? err : new Error(String(err));
    }
    public retry(attempts: number, delayMs = 100): Promise<T> {
        return new Promise<T>((resolve, reject) => {
            let n = 0;
            const attempt = () => {
                const [v] = this._use()
                const out = typeof v === 'function' ? (v as Function)() : v;

                if (out !== undefined && out !== null) {
                    Promise.resolve(out).then(resolve, reject);
                    return;
                }

                if (n++ >= attempts) {
                    reject(new Error('[Chain.retry] exhausted'));
                    return;
                }

                setTimeout(attempt, delayMs);
            };
            attempt();
        });
    }
    public catch<R = never>(onRejected: (e: A) => R | PromiseLike<R>): Promise<T | R> {
        return this.then(null, onRejected);
    }
    public finally(fn: () => A): this {
        fn();
        return this;
    }
    public then<R = T>(onFulfilled?: ((v: T) => R | PromiseLike<R>) | null, onRejected?: ((e: A) => R | PromiseLike<R>) | null,): Promise<T | R> {
        const [v] = this._use()
        const raw = typeof v === 'function' ? (v as Function)() : v;
        return Promise.resolve(raw).then(onFulfilled as A, onRejected);
    }
    public done(): T {
        const [v] = this._use()
        return (typeof v === 'function' ? (v as Function)() : v) as T;
    }
}
