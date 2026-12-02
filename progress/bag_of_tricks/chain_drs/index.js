export class Chain {
    initial_value;
    id;
    constructor(value, id) { this.initial_value = value; this.id = id ? id : _sid(); }
    _use() {
        return master_.rs.useCell(`re_chain_${this.id}`, this.initial_value);
    }
    /* ---------- branch logic ---------- */
    when(p) {
        const [v] = this._use();
        const ok = typeof p === 'function' ? p(v) : p;
        return {
            then: (fn) => (ok ? fn(v) : undefined),
            otherwise: (fn) => (ok ? v : fn(v)),
        };
    }
    if(p) { return this.when(p); }
    switch() {
        const self = this;
        const [v0, setV] = this._use();
        let matched = false;
        let current = v0;
        const view = {
            case: (m, fn) => {
                if (!matched && current === m) {
                    matched = true;
                    current = fn(current);
                    setV(current);
                    self.initial_value = current;
                }
                return view;
            },
            default: (fn) => {
                if (!matched) {
                    current = fn(current);
                    setV(current);
                    self.initial_value = current;
                }
                return self;
            },
            done: () => current,
        };
        return view;
    }
    guard(p, e = new Error('guard failed')) {
        const [v] = this._use();
        if (!p(v))
            throw e;
        return this;
    }
    /* ---------- mutation steps ---------- */
    set(v) {
        const [current, setV] = this._use();
        const next = (typeof v === 'function' ? v(current) : v);
        setV(next);
        this.initial_value = next;
        return this;
    }
    patch(p) {
        const [current, setV] = this._use();
        const next = { ...current, ...p };
        setV(next);
        this.initial_value = next;
        return this;
    }
    merge(o) {
        const [current, setV] = this._use();
        const next = { ...current, ...o };
        setV(next);
        this.initial_value = next;
        return this;
    }
    tap(fn) {
        const [v] = this._use();
        fn(v);
        return this;
    }
    get(k) {
        const [v] = this._use();
        return new Chain(v?.[k]);
    }
    /* ---------- async ---------- */
    then(fn) {
        const [v] = this._use();
        return Promise.resolve(v).then(fn).then((next) => new Chain(next));
    }
    catch(fn) {
        const [v] = this._use();
        return Promise.resolve(v).catch(fn).then((next) => new Chain(next));
    }
    retry(fn, opts = {}) {
        const attempts = opts.attempts ?? 3, base = opts.baseDelayMs ?? 2000;
        const [v0] = this._use();
        return (async () => {
            let lastErr;
            for (let i = 0; i < attempts; i++) {
                try {
                    return new Chain(await fn(v0));
                }
                catch (e) {
                    lastErr = e;
                    if (i < attempts - 1)
                        await new Promise(r => setTimeout(r, base * 2 ** i));
                }
            }
            throw lastErr;
        })();
    }
    delay(m) { return new Promise(r => setTimeout(() => r(this), m)); }
    throw(e) { throw e; }
    done() {
        const [v] = this._use();
        return (typeof v === 'function' ? v() : v);
    }
}
