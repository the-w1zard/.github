export class ReChain {
    initial_value;
    id;
    constructor(value, id) { this.initial_value = value; this.id = id ? id : _sid(); }
    _use() {
        return master_.rs.useCell(this.initial_value, `re_chain_${this.id}`);
    }
    // the ONLY place a value changes hands — a fresh chain, nothing mutated.
    // write=true means this transformation broadcasts to the store + bus.
    step(next, write = false) {
        if (write) {
            const [, setV] = this._use();
            setV(next);
        }
        return next instanceof ReChain ? next : new ReChain(next, this.id);
    }
    // when/if/switch return a branch view: then and otherwise can BOTH be
    // written (only one fires, like Chain), and each call returns a fresh
    // ReChain — nothing mutated, order-independent. ✔ ✘
    branch(passed) {
        const step = (next, write = false) => this.step(next, write);
        return {
            then: (fn) => (passed ? step(fn(this.done()), true) : this),
            otherwise: (fn) => (passed ? this : step(fn(this.done()), true)),
            else: (fn) => (passed ? this : step(fn(this.done()), true)),
            done: () => this.done(),
        };
    }
    when(pred) {
        const [v] = this._use();
        //  log(`[RE_CHAIN][WHEN]`, { success: '✔', VALUE: v, PRED: pred, }, t.info)
        return this.branch(!!pred(v));
    }
    if(pred) {
        const [v] = this._use();
        //  log(`[RE_CHAIN][IF]`, { success: '✔', VALUE: v, PRED: pred, }, t.info)
        return this.branch(!!pred(v));
    }
    switch() {
        const [v, setV] = this._use();
        let matched = false;
        let out = this;
        //    log(`[RE_CHAIN][SWITCH]`, { success: '✔', VALUE: v, }, t.info)
        const self = this;
        return {
            case(val, fn) {
                if (!matched && (v === val || Object.is(v, val))) {
                    matched = true;
                    const next = fn(v);
                    setV(next); // write-through ✔
                    out = new ReChain(next, self.id);
                }
                return self;
            },
            default(fn) {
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
    gate(pred) {
        const [v] = this._use();
        if (!pred(v)) {
            const err = new Error('[Chain.gate] predicate failed');
            err.value = v;
            //   log(`[RE_CHAIN][GATE]`, { success: '✘', VALUE: v, PRED: pred, ERROR: err }, t.error)
            throw err;
        }
        //  log(`[RE_CHAIN][GATE]`, { success: '✔', VALUE: v, PRED: pred, }, t.info)
        return this;
    }
    guard(pred, onFail) {
        const [v, setV] = this._use();
        if (pred(v))
            return this;
        const fallback = onFail ? onFail(v) : v;
        setV(fallback); // write-through ✔
        return this.step(fallback);
    }
    tap(fn) {
        const [v] = this._use();
        fn(v);
        return this;
    }
    set(k, val) {
        const [v, setV] = this._use();
        const next = { ...v, [k]: val };
        setV(next); // write-through ✔
        return this.step(next);
    }
    patch(obj) {
        const [v, setV] = this._use();
        const next = { ...v, ...obj };
        setV(next); // write-through ✔
        return this.step(next);
    }
    get(k) {
        const [v] = this._use();
        return this.step(v?.[k]);
    }
    merge(other) {
        const [v, setV] = this._use();
        const next = { ...v, ...(other?.initial_value ?? other) };
        setV(next); // write-through ✔
        return this.step(next);
    }
    delay(m) {
        return new Promise((resolve) => setTimeout(() => resolve(this), m));
    }
    throw(err) {
        throw err instanceof Error ? err : new Error(String(err));
    }
    retry(attempts, delayMs = 100) {
        return new Promise((resolve, reject) => {
            let n = 0;
            const attempt = () => {
                const [v] = this._use();
                const out = typeof v === 'function' ? v() : v;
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
    catch(onRejected) {
        return this.then(null, onRejected);
    }
    finally(fn) {
        fn();
        return this;
    }
    then(onFulfilled, onRejected) {
        const [v] = this._use();
        const raw = typeof v === 'function' ? v() : v;
        return Promise.resolve(raw).then(onFulfilled, onRejected);
    }
    done() {
        const [v] = this._use();
        return (typeof v === 'function' ? v() : v);
    }
}
