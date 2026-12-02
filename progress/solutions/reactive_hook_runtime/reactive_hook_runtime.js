// the-cloud/the-cloud/hook-state.ts
// the-cloud/the-cloud/hook-store.ts
const _state = globalThis.__SAURON_STATE__ ?? (globalThis.__SAURON_STATE__ = new Map());
const _listeners = globalThis.__SAURON_LISTENERS__ ?? (globalThis.__SAURON_LISTENERS__ = new Map());
const _persistent = globalThis.__SAURON_PERSISTENT__ ?? (globalThis.__SAURON_PERSISTENT__ = new Map());
const _persistKeys = globalThis.__SAURON_PERSIST_KEYS__ ?? (globalThis.__SAURON_PERSIST_KEYS__ = new Set());
// pending fragment renders, coalesced before they ever reach sendsub
export const store = {
    get(key) {
        // recordDependency(key)
        if (_state.has(key))
            return _state.get(key);
        if (_persistKeys.has(key) && _persistent.has(key)) {
            const v = _persistent.get(key);
            _state.set(key, v);
            return v;
        }
        return undefined;
    },
    set1(key, value) {
        const prev = _state.get(key);
        const next = typeof value === 'function' ? value(prev) : value;
        if (Object.is(prev, next))
            return;
        _state.set(key, next);
        if (_persistKeys.has(key))
            _persistent.set(key, next);
        _listeners.get(key)?.forEach(l => l(next));
    },
    set(key, value, opts = { triggerRender: true }) {
        const { triggerRender = true } = opts;
        const prev = _state.get(key);
        const next = typeof value === 'function' ? value(prev) : value;
        if (Object.is(prev, next))
            return;
        _state.set(key, next);
        if (_persistKeys.has(key))
            _persistent.set(key, next);
        if (triggerRender)
            _listeners.get(key)?.forEach(l => l(next));
    },
    subscribe(key, listener) {
        if (!_listeners.has(key))
            _listeners.set(key, new Set());
        _listeners.get(key).add(listener);
        return () => {
            _listeners.get(key)?.delete(listener);
            if (_listeners.get(key)?.size === 0)
                _listeners.delete(key);
        };
    },
    delete(key) {
        const existed = _state.delete(key);
        if (_persistKeys.has(key)) {
            _persistKeys.delete(key);
            _persistent.delete(key);
        }
        _listeners.get(key)?.forEach(l => l(undefined));
        _listeners.delete(key);
        return existed;
    },
    entries() { return Array.from(_state.entries()); },
    persist(key) { _persistKeys.add(key); },
    unpersist(key) {
        _persistKeys.delete(key);
        _persistent.delete(key);
    },
    has(key) { return _state.has(key) || (_persistKeys.has(key) && _persistent.has(key)); },
    clear() {
        _state.clear();
        _listeners.clear();
    },
    clearPersistent() {
        _persistent.clear();
        _persistKeys.clear();
    }
};
const _batches = new Set();
const _batchQueue = new Map();
const _batchOpts = new Map();
const _globalListeners = new Set();
export const state = {
    get(key) { return store.get(key); },
    set(key, value, opts = {}) {
        if (_batches.has(key)) {
            const prev = store.get(key);
            const next = typeof value === 'function' ? value(prev) : value;
            _batchQueue.set(key, next);
            _batchOpts.set(key, opts);
            return;
        }
        store.set(key, value);
        // Broadcast to global subscribers
        const finalVal = store.get(key);
        for (const listener of _globalListeners) {
            try {
                listener(key, finalVal);
            }
            catch (err) {
                console.error(`[Sauron Global Listener Error]:`, err);
            }
        }
    },
    delete(key) {
        _batchQueue.delete(key);
        _batchOpts.delete(key);
        const deleted = store.delete(key);
        if (deleted) {
            for (const listener of _globalListeners) {
                try {
                    listener(key, undefined);
                }
                catch (err) {
                    console.error(`[Sauron Global Listener Error]:`, err);
                }
            }
        }
        return deleted;
    },
    getByPrefix(prefix) {
        return store.entries()
            .filter(([key]) => typeof key === 'string' && key.startsWith(prefix))
            .map(([key, value]) => ({ key: key, value }));
    },
    getAll() {
        const result = {};
        for (const [key, value] of store.entries()) {
            result[key] = value;
        }
        return result;
    },
    subscribe(key, listener) {
        return store.subscribe(key, listener);
    },
    subscribeAll(listener) {
        _globalListeners.add(listener);
        return () => {
            _globalListeners.delete(listener);
        };
    },
    batch(key, fn) {
        _batches.add(key);
        try {
            fn();
            if (_batchQueue.has(key)) {
                const value = _batchQueue.get(key);
                const opts = _batchOpts.get(key) ?? {};
                _batchQueue.delete(key);
                _batchOpts.delete(key);
                store.set(key, value, opts);
            }
        }
        finally {
            _batches.delete(key);
        }
    },
    clear() {
        store.clear();
        _batches.clear();
        _batchQueue.clear();
        _batchOpts.clear();
        _globalListeners.clear();
    }
};
export default state;
export function publish(key, value) { state.set(key, value); }
export function subscribe(key, listener) { return state.subscribe(key, listener); }
export function getAllSauron() { return state.getAll(); }
export function setSauron(label, value, triggerRender = true) {
    if (!label)
        return;
    state.set(label, value, { triggerRender });
}
export function getSauron(label) {
    if (!label)
        return undefined;
    return state.get(label);
}
export function subSauron(label, fn) {
    if (!label || !fn)
        return () => { };
    return state.subscribe(label, fn);
}
export function deleteSauron(label) {
    if (!label)
        return false;
    return state.delete(label);
}
export function subAllSauron(fn) {
    if (!fn)
        return () => { };
    return state.subscribeAll(fn);
}
/**export const state: SauronState = {
  get<T>(key: string | symbol): T | undefined { return store.get<T>(key) },
  set<T>(key: string | symbol, value: T | ((prev: T | undefined) => T), opts: { triggerRender?: boolean } = {}): void {
    if (_batches.has(key)) {
      const prev = store.get<T>(key)
      const next = typeof value === 'function' ? (value as (prev: T | undefined) => T)(prev) : value
      _batchQueue.set(key, next)
      _batchOpts.set(key, opts)
      return
    }
    store.set(key, value)
  },
  delete(key: string | symbol): boolean {
    _batchQueue.delete(key)
    _batchOpts.delete(key)
    return store.delete(key)
  },
  getByPrefix<T>(prefix: string): { key: string; value: T }[] {
    return store.entries<T>()
      .filter(([key]) => typeof key === 'string' && key.startsWith(prefix))
      .map(([key, value]) => ({ key: key as string, value }))
  },
  getAll<T = any>(): Record<string | symbol, T> {
    const result: Record<string | symbol, T> = {}
    for (const [key, value] of store.entries<T>()) {
      result[key] = value
    }
    return result
  },
  subscribe<T>(key: string | symbol, listener: (value: T) => void): () => void { return store.subscribe<T>(key, listener) },
  batch(key: string | symbol, fn: () => void): void {
    _batches.add(key)
    try {
      fn()
      if (_batchQueue.has(key)) {
        const value = _batchQueue.get(key)
        const opts = _batchOpts.get(key) ?? {}
        _batchQueue.delete(key)
        _batchOpts.delete(key)
        store.set(key, value, opts)
      }
    } finally {
      _batches.delete(key)
    }
  },
  clear(): void {
    store.clear()
    _batches.clear()
    _batchQueue.clear()
    _batchOpts.clear()
  }
} */
