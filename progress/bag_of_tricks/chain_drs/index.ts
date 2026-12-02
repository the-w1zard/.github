export class Chain<T = A> {
    public initial_value: T
    public id: A
    constructor(value?: A, id?: A) { this.initial_value = value; this.id = id ? id : _sid() }

    private _use() {
      return master_.rs.useCell(`re_chain_${this.id}`, this.initial_value,)
    }

    /* ---------- branch logic ---------- */
    when(p: boolean | ((v: T) => boolean)) {
        const [v] = this._use()
        const ok = typeof p === 'function' ? (p as (v: T) => boolean)(v) : p
        return {
            then: (fn: (v: T) => T | Promise<T>) => (ok ? fn(v) : undefined),
            otherwise: (fn: (v: T) => T | Promise<T>) => (ok ? v : fn(v)),
        }
    }
    if(p: boolean | ((v: T) => boolean)) { return this.when(p) as T}

    switch() {
        const self = this
        const [v0, setV] = this._use()
        let matched = false
        let current: A = v0
        const view: {
            case: <V = A>(m: V, fn: (v: T) => T | Promise<T>) => A
            default: (fn: (v: T) => T | Promise<T>) => Chain<T>
            done: () => T
        } = {
            case: (m, fn) => {
                if (!matched && current === m) {
                    matched = true
                    current = fn(current) as T
                    setV(current)
                    self.initial_value = current
                }
                return view
            },
            default: (fn) => {
                if (!matched) {
                    current = fn(current) as T
                    setV(current)
                    self.initial_value = current
                }
                return self 
            },
            done: () => current as T,
        }
        return view as T
    }

    guard(p: (v: T) => boolean, e: A = new Error('guard failed')) {
        const [v] = this._use()
        if (!p(v)) throw e
        return this
    }

    /* ---------- mutation steps ---------- */
    set(v: T | ((c: T) => T)) {
        const [current, setV] = this._use()
        const next = (typeof v === 'function' ? (v as A)(current) : v) as T
        setV(next)
        this.initial_value = next
        return this
    }
    patch(p: Partial<T>) {
        const [current, setV] = this._use()
        const next = { ...(current as A), ...(p as A) } as T
        setV(next)
        this.initial_value = next
        return this
    }
    merge(o: A) {
        const [current, setV] = this._use()
        const next = { ...(current as A), ...(o as A) } as T
        setV(next)
        this.initial_value = next
        return this
    }
    tap(fn: (v: T) => A) {
        const [v] = this._use()
        fn(v)
        return this
    }
    get<K extends keyof T>(k: K): Chain<T[K]> {
        const [v] = this._use()
        return new Chain(v?.[k] as T[K])
    }

    /* ---------- async ---------- */
    then(fn: (v: T) => T | Promise<T>) {
        const [v] = this._use()
        return Promise.resolve(v).then(fn).then((next: A) => new Chain(next) as T)
    }
    catch(fn: (e: A) => T) {
        const [v] = this._use()
        return Promise.resolve(v).catch(fn).then((next: A) => new Chain(next)as T)
    }
    retry(fn: (v: T) => Promise<T>, opts: { attempts?: number; baseDelayMs?: number } = {}) {
        const attempts = opts.attempts ?? 3, base = opts.baseDelayMs ?? 2000
        const [v0] = this._use()
        return (async () => {
            let lastErr: A
            for (let i = 0; i < attempts; i++) {
                try { return new Chain(await fn(v0)) }
                catch (e) { lastErr = e; if (i < attempts - 1) await new Promise(r => setTimeout(r, base * 2 ** i))as T }
            }
            throw lastErr
        })()
    }
    delay(m: number) { return new Promise<Chain<T>>(r => setTimeout(() => r(this), m)as T) }
    throw(e: A): never { throw e }

    done(): T {
        const [v] = this._use()
        return (typeof v === 'function' ? (v as Function)() : v) as T
    }
}
