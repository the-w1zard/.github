// the-cloud/the-cloud/hook-state.ts

// the-cloud/the-cloud/hook-store.ts
const _state: Map<any, any> = (globalThis as any).__SAURON_STATE__ ?? ((globalThis as any).__SAURON_STATE__ = new Map())
const _listeners: Map<any, Set<(value: any) => void>> = (globalThis as any).__SAURON_LISTENERS__ ?? ((globalThis as any).__SAURON_LISTENERS__ = new Map())
const _persistent: Map<any, any> = (globalThis as any).__SAURON_PERSISTENT__ ?? ((globalThis as any).__SAURON_PERSISTENT__ = new Map())
const _persistKeys: Set<any> = (globalThis as any).__SAURON_PERSIST_KEYS__ ?? ((globalThis as any).__SAURON_PERSIST_KEYS__ = new Set())
// pending fragment renders, coalesced before they ever reach sendsub

export const store = {
  get<T>(key: any): T | undefined {
    // recordDependency(key)
    if (_state.has(key)) return _state.get(key)
    if (_persistKeys.has(key) && _persistent.has(key)) {
      const v = _persistent.get(key)
      _state.set(key, v)
      return v
    }
    return undefined
  },
  set1<T>(key: any, value: T | ((prev: T | undefined) => T)): void {
    const prev = _state.get(key)
    const next = typeof value === 'function' ? (value as (prev: T | undefined) => T)(prev) : value
    if (Object.is(prev, next)) return
    _state.set(key, next)
    if (_persistKeys.has(key)) _persistent.set(key, next)
    _listeners.get(key)?.forEach(l => l(next))
  },
  set<T>(key: any, value: T | ((prev: T | undefined) => T), opts: { triggerRender?: boolean } = { triggerRender: true }): void {
    const { triggerRender = true } = opts
    const prev = _state.get(key)
    const next = typeof value === 'function' ? (value as (prev: T | undefined) => T)(prev) : value
    if (Object.is(prev, next)) return
    _state.set(key, next)
    if (_persistKeys.has(key)) _persistent.set(key, next)
    if (triggerRender) _listeners.get(key)?.forEach(l => l(next))
  },
  subscribe<T>(key: any, listener: (value: T) => void): () => void {
    if (!_listeners.has(key)) _listeners.set(key, new Set())
    _listeners.get(key)!.add(listener)
    return () => {
      _listeners.get(key)?.delete(listener)
      if (_listeners.get(key)?.size === 0) _listeners.delete(key)
    }
  },
  delete(key: any): boolean {
    const existed = _state.delete(key)
    if (_persistKeys.has(key)) {
      _persistKeys.delete(key)
      _persistent.delete(key)
    }
    _listeners.get(key)?.forEach(l => l(undefined))
    _listeners.delete(key)
    return existed
  },
  entries<T = any>(): [any, T][] { return Array.from(_state.entries()) },
  persist(key: any): void { _persistKeys.add(key) },
  unpersist(key: any): void {
    _persistKeys.delete(key)
    _persistent.delete(key)
  },
  has(key: any): boolean { return _state.has(key) || (_persistKeys.has(key) && _persistent.has(key)) },
  clear(): void {
    _state.clear()
    _listeners.clear()
  },
  clearPersistent(): void {
    _persistent.clear()
    _persistKeys.clear()
  }
}

export interface SauronState {
  get<T>(key: string | symbol): T | undefined
  set<T>(key: string | symbol, value: T | ((prev: T | undefined) => T), opts?: { triggerRender?: boolean }): void
  delete(key: string | symbol): boolean
  getByPrefix<T>(prefix: string): { key: string; value: T }[]
  getAll<T = any>(): Record<string | symbol, T>
  subscribe<T>(key: string | symbol, listener: (value: T) => void): () => void
  subscribeAll(listener: (key: string | symbol, value: any) => void): () => void
  batch(key: string | symbol, fn: () => void): void
  clear(): void
}

const _batches = new Set<string | symbol>()
const _batchQueue = new Map<string | symbol, any>()
const _batchOpts = new Map<string | symbol, { triggerRender?: boolean }>()
const _globalListeners = new Set<(key: string | symbol, value: any) => void>()

export const state: SauronState = {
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

    // Broadcast to global subscribers
    const finalVal = store.get(key)
    for (const listener of _globalListeners) {
      try {
        listener(key, finalVal)
      } catch (err) {
        console.error(`[Sauron Global Listener Error]:`, err)
      }
    }
  },

  delete(key: string | symbol): boolean {
    _batchQueue.delete(key)
    _batchOpts.delete(key)
    const deleted = store.delete(key)

    if (deleted) {
      for (const listener of _globalListeners) {
        try {
          listener(key, undefined)
        } catch (err) {
          console.error(`[Sauron Global Listener Error]:`, err)
        }
      }
    }
    return deleted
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

  subscribe<T>(key: string | symbol, listener: (value: T) => void): () => void {
    return store.subscribe<T>(key, listener)
  },

  subscribeAll(listener: (key: string | symbol, value: any) => void): () => void {
    _globalListeners.add(listener)
    return () => {
      _globalListeners.delete(listener)
    }
  },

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
    _globalListeners.clear()
  }
}
export default state

export function publish(key: string | symbol, value: any): void { state.set(key, value) }
export function subscribe<T = any>(key: string | symbol, listener: (value: T) => void): () => void { return state.subscribe<T>(key, listener) }
export function getAllSauron<T = any>(): Record<string | symbol, T> {  return state.getAll<T>()}
export function setSauron<T>(label: string, value: T, triggerRender = true): void {
  if (!label) return
  state.set(label, value, { triggerRender })
}
export function getSauron<T>(label: string): T | undefined {
  if (!label) return undefined
  return state.get<T>(label)
}
export function subSauron<T>(label: string, fn: (value: T) => void): () => void {
  if (!label || !fn) return () => { }
  return state.subscribe<T>(label, fn)
}
export function deleteSauron(label: string): boolean {
  if (!label) return false
  return state.delete(label)
}
export function subAllSauron(fn: (key: string | symbol, value: any) => void): () => void {
  if (!fn) return () => { }
  return state.subscribeAll(fn)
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
