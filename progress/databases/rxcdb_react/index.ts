// #region ██████████████████████████████████ IMPORTS ███████████████████████████████████████████
import * as _ReactModule from "react"
declare module '#the-cloud' {
    interface ComponentInstance {
        parent?: ComponentInstance | null;
        contextProviders?: Map<string, { value: any; subscribe: (fn: () => void) => () => void }>;
    }
}
let Bun: any = null
if (typeof (globalThis as any).Bun !== 'undefined') { Bun = (globalThis as any).Bun; }
let Deno: any = null
if (typeof (globalThis as any).Deno !== 'undefined') { Deno = (globalThis as any).Deno; }

// #endregion
// #region ██████████████████████████████ STORAGE MEDIUM ████████████████████████████████████████
// #region ██████████████████████████████ REACT TYPES ████████████████████████████████████████

export interface DOMBinding {
    node: Node
    update: (node: Node, value: any) => void
}
export interface HookState {
    value: any
    deps?: any[]
    cleanup?: () => void
    ref?: any
    domRefs?: Map<string, Node>
    bindings?: Set<DOMBinding>
}
export interface ComponentInstance {
    id: string
    hooks: Map<string, HookState>
    unmount: Set<() => void>
    render?: () => void
    parent?: ComponentInstance | null
    contextProviders?: Map<string, { value: any; subscribe: (fn: () => void) => () => void }>
}
export interface RuntimeAdapter {
    getComponentInstance: () => { instance: ComponentInstance, forceUpdate: () => void }
    onHookSubscribe: (key: string, forceUpdate: () => void) => void
}

// #endregion
// #region ██████████████████████████████ RXCDB ████████████████████████████████████████

class RXCDB_REACT {
    // #region █3██████████████████████████████████████████████████████████████
    // #region █4█ CONSTRUCTOR ███████████████████████████████████████████████
    public THE_WIZARD_ROOT_REG = '__THE_WIZARD_REG__'
    public SAURON_MASTER_REG = '__SAURON__'
    public SAURON_SLAVE_REG = '__STATE__'
    private REGISTRIES = (globalThis as any).__sauron_scoped_registries ?? ((globalThis as any).__sauron_scoped_registries = {})
    private _channel?: BroadcastChannel
    private _localChange = false
    private _sauronIdCounter = 0
    public _sid(): string { return String(++this._sauronIdCounter) }
    private _isReactRenderContext
    constructor(private _React: typeof import("react") | null = _ReactModule as any ?? null as any) {
        if (typeof BroadcastChannel !== 'undefined') {
            this._channel = new BroadcastChannel('sauron_storage_sync')
            this._channel.onmessage = (e) => {
                if (this._localChange) {
                    this._localChange = false
                    return
                }

                const { key, value, storageType, path, domain, options } = e.data

                if (value !== undefined) {
                    this.memory.set(key, this.ser(value))
                    switch (storageType) {
                        case 'cookie': return this.setCookie(key, value, options)
                        case 'ss': return this.setSessionStorage(key, value)
                        case 'ls': return this.setLocalStorage(key, value)
                        case 'mem': return this.setMemory(key, value)
                        case 'gt': return
                    }
                } else {
                    this.memory.delete(key)
                    switch (storageType) {
                        case 'cookie': return this.deleteCookie(key, path, domain)
                        case 'ss': return this.deleteSessionStorage(key)
                        case 'ls': return this.deleteLocalStorage(key)
                        case 'mem': return this.deleteMemory(key)
                        case 'gt': return
                    }
                }
            }
        }
        function _isReactRenderContext(): boolean {
            if (!_React) return false
            try {
                _React.useState
                // If useState is callable without throwing, we're in a React render context
                // We probe by checking if the dispatcher is active via a known internal
                const internals = (_React as any).__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED
                const dispatcher = internals?.ReactCurrentDispatcher?.current ?? internals?.H
                return !!dispatcher
            } catch { return false }
        }

        this._isReactRenderContext = _isReactRenderContext()
        if (this._React) {
            this.registerAdapter({
                getComponentInstance: () => {
                    // 1. Safely retrieve or initialize this specific fiber's shared storage mapping instance
                    const [instance] = _React!.useState(() => this.mountComponent(this._sid()))
                    const [, forceUpdate] = _React!.useState(0)

                    // 2. CRITICAL FLUSH: 
                    // If this is the first hook to evaluate within this component's brand new render sweep, 
                    // reset the sequence cursor back to 0 so slot allocations map stably across passes!
                    if (this._currentRenderInstanceCheck !== instance) {
                        this._currentRenderInstanceCheck = instance
                        this._reactHookCursor = 0
                    }

                    return {
                        instance,
                        forceUpdate: () => forceUpdate((n: number) => n + 1)
                    }
                },
                onHookSubscribe: (key, forceUpdate) => {
                    const unsub = this.subscribeToHook(key, forceUpdate)
                    const componentId = key.split(':')[0]
                    const inst = this._components.get(componentId)
                    if (inst) inst.unmount.add(unsub)
                }
            })
        }
    }

    // #endregion
    // #region ███ REACTIVE ████████████████████████████████████████████████████
    public _components = new Map<string, ComponentInstance>()
    public _currentHookState: HookState | null = null
    private _subscribers = new Map<string, Set<() => void>>()
    private _pendingNotifications = new Set<string>()
    private _flushScheduled = false
    private _currentComponent: ComponentInstance | null = null
    public _adapter: RuntimeAdapter | null = null

    private _activeReactComponentInstance: any = null
    private _reactHookCursor = 0
    private _currentRenderInstanceCheck: any = null
    private _devRecord: ((componentId: string, hookName: string, sauronId: string, key: string, value: any) => void) | null = null
    private devRecord(componentId: string, hookName: string, sauronId: string, key: string, value: any) {
        this._devRecord?.(componentId, hookName, sauronId, key, value)
    }
    private _flushHookNotifications() {
        this._flushScheduled = false
        const keys = Array.from(this._pendingNotifications)
        this._pendingNotifications.clear()
        for (const k of keys) {
            const [componentId] = k.split(':')
            const component = this._components.get(componentId) ?? this._root
            const hook = component.hooks.get(k)
            if (!hook || !hook.bindings || hook.bindings.size === 0) {
                // ─── SECURED FALLBACK CHECK ───────────────────────────────────────────
                this._subscribers.get(k)?.forEach(cb => {
                    if (typeof cb === 'function') {
                        cb()
                    }
                })
                // ──────────────────────────────────────────────────────────────────────
                continue
            }
            for (const binding of hook.bindings) { binding.update(binding.node, hook.value) }
        }
    }
    public _root: ComponentInstance = {
        id: '__sauron_root__',
        hooks: new Map(),
        unmount: new Set()
    }
    public mountComponent(id: string, renderFn?: () => void): ComponentInstance {
        const instance: ComponentInstance = {
            id,
            hooks: new Map(),
            unmount: new Set(),
            render: renderFn
        }
        this._components.set(id, instance)
        return instance
    }
    public setCurrentComponent(instance: ComponentInstance | null) {
        this._currentComponent = instance
    }
    public unmountComponent(id: string) {
        const instance = this._components.get(id)
        if (!instance) return
        instance.unmount.forEach(fn => fn())
        instance.hooks.forEach(hook => hook.cleanup?.())
        this._components.delete(id)
    }
    public getCurrentComponent(): ComponentInstance {
        if (this._currentComponent) return this._currentComponent
        return this._root
    }
    public hmrPreserve(): Map<string, Map<string, any>> {
        const snapshot = new Map<string, Map<string, any>>()
        this._components.forEach((instance, id) => {
            const hooks = new Map<string, any>()
            instance.hooks.forEach((state, key) => { hooks.set(key, state.value) })
            snapshot.set(id, hooks)
        })
        return snapshot
    }
    public hmrRestore(snapshot: Map<string, Map<string, any>>) {
        snapshot.forEach((hooks, id) => {
            const instance = this._components.get(id)
            if (!instance) return
            hooks.forEach((value, key) => {
                const state = instance.hooks.get(key)
                if (state) state.value = value
            })
        })
    }
    public subscribeToHook(key: string, cb: () => void): () => void {
        if (!this._subscribers.has(key)) this._subscribers.set(key, new Set())
        this._subscribers.get(key)!.add(cb)
        return () => {
            this._subscribers.get(key)?.delete(cb)
            if (this._subscribers.get(key)?.size === 0) this._subscribers.delete(key)
        }
    }
    public notifyHook(key: string) {
        this._pendingNotifications.add(key)
        if (!this._flushScheduled) {
            this._flushScheduled = true
            queueMicrotask(this._flushHookNotifications)
        }
    }
    public beginHookDependencyCapture(hook: HookState) {
        this._currentHookState = hook
    }
    public endHookDependencyCapture() {
        this._currentHookState = null
    }
    public registerDOMBinding(node: Node, update: (node: Node, value: any) => void) {
        if (!this._currentHookState) return
        if (!this._currentHookState.bindings) this._currentHookState.bindings = new Set()
        this._currentHookState.bindings.add({ node, update })
        const anyNode = node as any
        if (!anyNode.__sauron_bindings__) anyNode.__sauron_bindings__ = new Set<HookState>()
        anyNode.__sauron_bindings__.add(this._currentHookState)
    }
    public registerDOMRef(name: string, node: Node) {
        if (!this._currentHookState) return
        if (!this._currentHookState.domRefs) this._currentHookState.domRefs = new Map()
        this._currentHookState.domRefs.set(name, node)
    }
    public getDOMRef(name: string): Node | undefined {
        if (!this._currentHookState || !this._currentHookState.domRefs) return undefined
        return this._currentHookState.domRefs.get(name)
    }
    public registerAdapter(adapter: RuntimeAdapter) {
        this._adapter = adapter
    }

    public createHook<T>(
        hookName: string,
        sauronId: string,
        initializer: () => HookState,
        updater: (state: HookState, key: string, notify: (key: string) => void) => T
    ): T {
        const isReact = this._isReactRenderContext
        const { instance, forceUpdate } = isReact && this._adapter ? this._adapter.getComponentInstance() : { instance: this.getCurrentComponent(), forceUpdate: undefined }

        const component = instance

        // ─── THE TARGETED FIX ───────────────────────────────────────────────────────
        // Use sequential indexing when in React so it matches React's rendering slots.
        // Otherwise, use Sauron's default compilation ID string.
        const stableSlotId = isReact ? `seq-${this._reactHookCursor++}` : sauronId
        const key = `${component.id}:${hookName}:${stableSlotId}`
        // ────────────────────────────────────────────────────────────────────────────
        if (!this._components.has(component.id)) { this._components.set(component.id, component) }

        if (!component.hooks.has(key)) {
            const state = initializer()
            component.hooks.set(key, state)

            if (component.render) { const unsub = this.subscribeToHook(key, () => component.render?.()); component.unmount.add(unsub); }
        }

        if (this._adapter) { this._adapter.onHookSubscribe(key, forceUpdate!); }

        const notify = (k: string) => {
            if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') { const state = component.hooks.get(k); this.devRecord(component.id, hookName, stableSlotId, k, state?.value); }
            this.notifyHook(k)
        }

        const hookState = component.hooks.get(key)!
        this.beginHookDependencyCapture(hookState)
        try {
            return updater(hookState, key, notify)
        } finally {
            this.endHookDependencyCapture()
        }
    }
    public registerDevRecorder(fn: typeof this._devRecord) {
        this._devRecord = fn
    }
    // #endregion
    // #region ███ PRIVATE █████████████████████████████████████████████████████
    protected memory = new Map<string, unknown>()
    protected mem = new Map<string, string>()
    protected ser(value: unknown): string {
        if (value instanceof Map) { return JSON.stringify({ __type: 'Map', value: Array.from(value.entries()).map(([key, val]) => [this.ser(key), this.ser(val)]) }) }
        if (value instanceof Set) { return JSON.stringify({ __type: 'Set', value: Array.from(value.values()).map(value => this.ser(value)) }) }
        if (typeof value === 'string') return value
        return JSON.stringify(value)
    }
    protected deser(raw: string | null): any {
        if (raw === null) return null
        try {
            const parsed = JSON.parse(raw)
            if (parsed?.__type === 'Map') { return new Map(parsed.value.map(([key, value]: [string, string]) => [this.deser(key), this.deser(value)])) }
            if (parsed?.__type === 'Set') { return new Set(parsed.value.map((value: string) => this.deser(value))) }
            return parsed
        } catch {
            return raw
        }
    }
    private _broadcast(key: string, value: string, storageType: string, fn: string, path?: string, domain?: string, options?: any) {
        this._localChange = true
        this._channel?.postMessage({ key, value, storageType, fn, path, domain, options })
    }
    // #endregion
    // #region ███ MEMORY ██████████████████████████████████████████████████████
    public getMemory(key: string) {
        const v = this.mem.get(key)
        return v === undefined ? null : this.deser(v)
    }
    public async getManyMemory(keys: string[]): Promise<any> {
        const out: Record<string, unknown> = {}
        for (const k of keys) {
            const v = await this.getMemory(k)
            if (v !== null && v !== undefined) out[k] = v
        }
        return out
    }
    public setMemory(key: string, value: any) {
        this.mem.set(key, this.ser(value))
        this._broadcast(key, this.ser(value), 'mem', 'set')
    }
    public async setManyMemory(entries: Record<string, any>): Promise<void> { for (const [k, v] of Object.entries(entries)) { await this.setMemory(k, v); } }
    public async deleteMemory(key: string): Promise<void> {
        this.mem.delete(key)
        this._broadcast(key, '', 'mem', 'delete')
    }
    public async deleteManyMemory(keys: string[]) {
        for (const k of keys) { await this.deleteMemory(k); }
    }
    // #endregion
    // #region ███ SESSION STORAGE ████████████████████████████████████████████
    public getSessionStorage(key: string): Promise<any> {
        if (this.memory.has(key)) { return this.deser(this.memory.get(key) as string) }
        const raw = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(key) : null
        const v = this.deser(raw)
        if (raw !== null) this.memory.set(key, raw)
        return v
    }
    public async getManySessionStorage(keys: string[]): Promise<Record<string, any>> {
        const result: Record<string, any> = {}
        for (const key of keys) {
            result[key] = await this.getSessionStorage(key)
        }
        return result
    }
    public setSessionStorage(key: string, value: any) {
        const serialized = this.ser(value)
        if (typeof sessionStorage !== 'undefined') { sessionStorage.setItem(key, serialized) }
        this.memory.set(key, serialized)

        this._broadcast(key, serialized, 'ss', 'set')
    }
    public async setManySessionStorage(entries: Record<string, any>): Promise<void> {
        for (const [key, value] of Object.entries(entries)) { await this.setSessionStorage(key, value) }
    }
    public deleteSessionStorage(key: string) {
        if (typeof sessionStorage !== 'undefined') { sessionStorage.removeItem(key) }
        this.memory.delete(key)
        this._broadcast(key, '', 'ss', 'delete')
    }
    public async deleteManySessionStorage(keys: string[]) {
        for (const k of keys) { await this.deleteSessionStorage(k); }
    }
    // #endregion
    // #region ███ LOCAL STORAGE ███████████████████████████████████████████████
    public getLocalStorage(key: string) {
        if (this.memory.has(key)) { return this.deser(this.memory.get(key) as string) }
        const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null
        const v = this.deser(raw)

        if (raw !== null) this.memory.set(key, raw)
        return v
    }
    public async getManyLocalStorage(keys: string[]): Promise<Record<string, any>> {
        const result: Record<string, any> = {}
        for (const key of keys) { result[key] = await this.getLocalStorage(key) }
        return result
    }
    public setLocalStorage(key: string, value: string | object) {
        const serialized = this.ser(value)
        if (typeof localStorage !== 'undefined') { localStorage.setItem(key, serialized) }
        this.memory.set(key, serialized)

        this._broadcast(key, serialized, 'ls', 'set')
    }
    public async setManyLocalStorage(entries: Record<string, any>): Promise<void> {
        for (const [key, value] of Object.entries(entries)) { await this.setLocalStorage(key, value) }
    }
    public deleteLocalStorage(key: string) {
        if (typeof localStorage !== 'undefined') { localStorage.removeItem(key) }
        this.memory.delete(key)
        this._broadcast(key, '', 'ls', 'delete')

    }
    public async deleteManyLocalStorage(keys: string[]) {
        for (const k of keys) { await this.deleteLocalStorage(k); }
    }
    // #endregion
    // #region ███ COOKIES ██████████████████████████████████████████████████████
    private getCookieRaw(key: string): string | null {
        if (typeof document === 'undefined') return null
        const cookies = document.cookie.split(';')
        for (const cookie of cookies) {
            const [name, value] = cookie.trim().split('=')
            if (name === key) return decodeURIComponent(value)
        }
        return null
    }
    private setCookieRaw(
        key: string,
        value: string,
        options?: {
            maxAge?: number
            path?: string
            domain?: string
            secure?: boolean
            httpOnly?: boolean
            sameSite?: 'strict' | 'lax' | 'none'
        }
    ): void {
        if (typeof document === 'undefined') return

        let cookie = `${encodeURIComponent(key)}=${encodeURIComponent(value)}`

        if (options?.maxAge !== undefined) cookie += `; Max-Age=${options.maxAge}`
        if (options?.path) cookie += `; Path=${options.path}`
        if (options?.domain) cookie += `; Domain=${options.domain}`
        if (options?.secure) cookie += '; Secure'
        if (options?.httpOnly) cookie += '; HttpOnly'
        if (options?.sameSite) cookie += `; SameSite=${options.sameSite.charAt(0).toUpperCase() + options.sameSite.slice(1)}`

        document.cookie = cookie
    }
    public getCookie(key: string) {
        if (this.memory.has(key)) { return this.deser(this.memory.get(key) as string) }
        const raw = this.getCookieRaw(key)
        const v = this.deser(raw)

        if (raw !== null) this.memory.set(key, raw)
        return v
    }
    public async getManyCookie(keys: string[]): Promise<Record<string, any>> {
        const result: Record<string, any> = {}
        for (const key of keys) { result[key] = await this.getCookie(key) }
        return result
    }
    public setCookie(key: string, value: any, options?: { maxAge?: number; path?: string; domain?: string; secure?: boolean; httpOnly?: boolean; sameSite?: 'strict' | 'lax' | 'none'; }) {
        const serialized = this.ser(value)
        this.setCookieRaw(key, serialized, options)
        this.memory.set(key, serialized)

        this._broadcast(key, serialized, 'cookie', 'set', undefined, undefined, options)
    }
    public async setManyCookie(entries: Record<string, any>, options?: { maxAge?: number; path?: string; domain?: string; secure?: boolean; httpOnly?: boolean; sameSite?: 'strict' | 'lax' | 'none' }): Promise<void> {
        for (const [key, value] of Object.entries(entries)) {
             this.setCookie(key, value, options)
        }
    }
    public deleteCookie(key: string, path?: string, domain?: string) {
        this.setCookieRaw(key, '', {
            maxAge: 0,
            path: path || '/',
            domain,
        })

        this.memory.delete(key)
        this._broadcast(key, '', 'cookie', 'delete', path, domain)

    }
    public async deleteManyCookie(keys: string[]) {
        for (const k of keys) {  this.deleteCookie(k); }
    }
    // #endregion
    // #region ███ GT ███████████████████████████████████████████████████████████
    public setGT(label: string, value: any) {
        if (!label) return
        (globalThis as any)[`${label}`] = value
    }
    public async setManyGT(entries: Record<string, any>): Promise<void> {
        for (const [k, v] of Object.entries(entries)) { this.setGT(k, v as any); }
    }
    public async getGT(label: string) {
        if (!label) return undefined
        const v = await (globalThis as any)[`${label}`]
        return v
    }
    public async getManyGT(keys: string[]): Promise<any> {
        const out: Record<string, unknown> = {}
        for (const k of keys) { const v = await this.getGT(k); if (v !== null && v !== undefined) out[k] = v; }
        return out
    }
    public deleteGT(label: string): void {
        if (!label) return
        delete (globalThis as any)[label]
    }
    public async deleteManyGT(keys: string[]): Promise<void> {
        for (const k of keys) this.deleteGT(k);
    }
    // #endregion
    // #region ███ SAURON ███████████████████████████████████████████████████████
    public getAllSauron<T = any>(opts?: ScopeOptions): Record<string | symbol, T> { return this.state.getAll<T>(opts) }
    public setSauron<T>(label: string, value: T, triggerRender = true, sl_reg?: any, ms_reg?: any, globalKey?: any): void {
        if (!label) return
        this.state.set(label, value, { triggerRender, sl_reg, ms_reg, globalKey })
    }
    public getSauron<T>(label: string, sl_reg?: any, ms_reg?: any, globalKey?: any): T | undefined {
        if (!label) return undefined
        return this.state.get<T>(label, { sl_reg, ms_reg, globalKey })
    }
    public subSauron<T>(label: string, fn: (value: T) => void, sl_reg?: any, ms_reg?: any, globalKey?: any): () => void {
        if (!label || !fn) return () => { }
        return this.state.subscribe<T>(label, fn, { sl_reg, ms_reg, globalKey })
    }
    public deleteSauron(label: string, sl_reg?: any, ms_reg?: any, globalKey?: any): boolean {
        if (!label) return false
        return this.state.delete(label, { sl_reg, ms_reg, globalKey })
    }
    public subAllSauron(fn: (key: string | symbol, value: any) => void, sl_reg?: any, ms_reg?: any, globalKey?: any): () => void {
        if (!fn) return () => { }
        return this.state.subscribeAll(fn, { sl_reg, ms_reg, globalKey })
    }
    public useSauron<T>(label: string, __sauron_id__ = this._sid()): [T | undefined, (v: T) => void] {
        let _key: string
        return this.createHook('useSauron', __sauron_id__, () => {
            const hookState: HookState = { value: this.getSauron<T>(label) }
            hookState.cleanup = this.state.subscribe(label, (v) => {
                hookState.value = v
                this.notifyHook(_key)
            })
            return hookState
        },
            (hookState, key) => {
                _key = key
                const setValue = (v: T) => this.setSauron(label, v)
                return [hookState.value as T | undefined, setValue]
            }
        )
    }
    public useSauronSelector<T, S>(label: string, selector: (v: T | undefined) => S, __sauron_id__ = this._sid()): [S] {
        let _key: string
        return this.createHook('useSauronSelector', __sauron_id__, () => {
            const hookState: HookState = {
                value: selector(this.getSauron(label) as T | undefined)
            }

            hookState.cleanup = this.state.subscribe(label, (v) => {
                const next = selector(v as T | undefined)
                if (next !== hookState.value) {
                    hookState.value = next
                    this.notifyHook(_key)
                }
            })

            return hookState
        },

            (hookState, key) => {
                _key = key
                return [hookState.value as S]
            }
        )
    }
    public useSauronOptimistic<T>(label: string, __sauron_id__ = this._sid()): [T | undefined, (v: T) => void, () => void, () => boolean] {
        let _key: string
        return this.createHook('useSauronOptimistic', __sauron_id__, () => {
            const s: OptimisticHookState = {
                value: this.getSauron(label) as T | undefined,
                previousValue: undefined,
                isPending: false
            }

            s.cleanup = this.state.subscribe(label, (v) => {
                s.value = v
                s.isPending = false
                this.notifyHook(_key)
            })

            return s
        },
            (hookState, key) => {
                _key = key
                const s = hookState as OptimisticHookState
                const setOptimistic = (v: T) => {
                    s.previousValue = s.value
                    s.value = v
                    s.isPending = true
                    this.setSauron(label, v)
                }
                const revert = () => {
                    if (s.previousValue !== undefined) {
                        s.value = s.previousValue
                        s.isPending = false
                        this.setSauron(label, s.previousValue)
                    }
                }
                return [s.value as T | undefined, setOptimistic, revert, () => s.isPending]
            }
        )
    }
    public useSauronMulti<T extends Record<string, any>>(labels: string[], __sauron_id__ = this._sid()): [T, (label: string, value: any) => void] {
        let _key: string
        return this.createHook('useSauronMulti', __sauron_id__, () => {
            const hookState: HookState = {
                value: labels.reduce((acc, label) => {
                    acc[label] = this.getSauron(label)
                    return acc
                }, {} as Record<string, any>)
            }
            const unsubs = labels.map(label =>
                this.state.subscribe(label, (v) => {
                    hookState.value = { ...hookState.value, [label]: v }
                    this.notifyHook(_key)
                })
            )
            hookState.cleanup = () => unsubs.forEach(u => u())
            return hookState
        },
            (hookState, key) => {
                _key = key
                return [hookState.value as T, (label: string, value: any) => this.setSauron(label, value)]
            }
        )
    }
    public createSauronContext<T>(defaultValue?: T, name = `sauron_ctx_${Math.random().toString(36).substring(2, 9)}`, component_scope = this.SAURON_SLAVE_REG, group_scope = this.SAURON_MASTER_REG, umbrella_scope = this.THE_WIZARD_ROOT_REG): SauronContext<T> {
        return {
            id: name, // key, now globally accessible without props drilling or importing or exporting if a user defined name is provided 
            DefaultValue: defaultValue, // value
            sl_reg: component_scope, // 'component' or 'instance' defined scope
            ms_reg: group_scope, // 'group' or 'category' defined scope
            globalKey: umbrella_scope, // 'app'  or 'umbrella' defined scope
        };
    }
    public useSauronContext<T>(context: SauronContext<T>): T {
        return this.createHook("useSauronContext", context.id, () => {
            const value = this.state.get<T>(context.id, { sl_reg: context.sl_reg, ms_reg: context.ms_reg, globalKey: context.globalKey, })
            return {
                value: value === undefined ? context.DefaultValue : value,
                ref: context,
            }
        }, (hookState, key, notify) => {
            if (!hookState.cleanup) {
                hookState.cleanup = this.state.subscribe<T>(context.id, value => {
                    hookState.value = value
                    notify(key)
                }, { sl_reg: context.sl_reg, ms_reg: context.ms_reg, globalKey: context.globalKey, })
            }

            const value = this.state.get<T>(context.id, { sl_reg: context.sl_reg, ms_reg: context.ms_reg, globalKey: context.globalKey, })
            if (value !== undefined) { hookState.value = value }
            return hookState.value === undefined ? context.DefaultValue : hookState.value
        })
    }
    // #endregion
    // #region ███ SS CONTEXT ███████████████████████████████████████████████████
    public createSSContext<T>(defaultValue?: T, name = `sstorage_ctx_${this._sid}`, component_scope = 'SSTORAGE_STATE', group_scope = 'SSTORAGE_CONTEXTS', umbrella_scope = 'THE_WIZARD'): SStorageContext<T> {
        return {
            id: name,
            DefaultValue: defaultValue,
            sl_reg: component_scope,
            ms_reg: group_scope,
            globalKey: umbrella_scope,
        }
    }
    public useSSContext<T>(context: SauronContext<T>): T {
        return this.createHook("useSauronContext", context.id, () => {
            const value = this.session_state.get<T>(context.id, {
                sl_reg: context.sl_reg,
                ms_reg: context.ms_reg,
                globalKey: context.globalKey,
            })

            return {
                value: value === undefined ? context.DefaultValue : value,
                ref: context,
            }
        }, (hookState, key, notify) => {
            if (!hookState.cleanup) {
                hookState.cleanup = this.session_state.subscribe<T>(context.id, value => {
                    hookState.value = value
                    notify(key)
                }, {
                    sl_reg: context.sl_reg,
                    ms_reg: context.ms_reg,
                    globalKey: context.globalKey,
                })
            }

            const value = this.session_state.get<T>(context.id, {
                sl_reg: context.sl_reg,
                ms_reg: context.ms_reg,
                globalKey: context.globalKey,
            })

            if (value !== undefined) {
                hookState.value = value
            }

            return hookState.value === undefined
                ? context.DefaultValue
                : hookState.value
        })
    }
    // #endregion
    // #region ███ SESSION STORE ████████████████████████████████████████████████
    public getNestedSSStoreMap<K, V>(sl_reg: any = this.SAURON_SLAVE_REG, ms_reg: any = this.SAURON_MASTER_REG, globalKey: any = this.THE_WIZARD_ROOT_REG,): Map<K, V> {
        let root = this.get(globalKey, 'ss')
        if (!root) {
            root = new Map<any, Map<any, Map<any, any>>>()
            this.set(globalKey, root)
        }

        let masterMap = root.get(ms_reg)
        if (!masterMap) {
            masterMap = new Map<any, Map<any, any>>();
            root.set(ms_reg, masterMap);
        }

        let slaveMap = masterMap.get(sl_reg)
        if (!slaveMap) {
            slaveMap = new Map<K, V>();
            masterMap.set(sl_reg, slaveMap);
        }
        return slaveMap
    }
    public session_store = {
        get: <T>(key: any, opts: ScopeOptions = {}): T | undefined => {
            const { sl_reg, ms_reg, globalKey } = opts
            const _state = this.getNestedSSStoreMap<any, any>(sl_reg, ms_reg, globalKey)
            const _persistent = this.getNestedSSStoreMap<any, any>(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey)
            const _persistKeys = this.getNestedSSStoreMap<any, boolean>(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey)

            if (_state.has(key)) return _state.get(key)
            if (_persistKeys.has(key) && _persistent.has(key)) {
                const v = _persistent.get(key)
                _state.set(key, v)
                return v
            }
            return undefined
        },
        set: <T>(key: any, value: T | ((prev: T | undefined) => T), opts: { triggerRender?: boolean } & ScopeOptions = { triggerRender: true }) => {
            const { triggerRender = true, sl_reg, ms_reg, globalKey } = opts
            const _state = this.getNestedSSStoreMap<any, any>(sl_reg, ms_reg, globalKey)
            const _persistent = this.getNestedSSStoreMap<any, any>(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey)
            const _persistKeys = this.getNestedSSStoreMap<any, boolean>(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey)
            const _listeners = this.getNestedSSStoreMap<any, Set<(value: any) => void>>(sl_reg ? `${sl_reg}_LISTENERS` : undefined, ms_reg, globalKey)

            const prev = _state.get(key)
            const next = typeof value === 'function' ? (value as (prev: T | undefined) => T)(prev) : value
            if (Object.is(prev, next)) return
            _state.set(key, next)
            if (_persistKeys.has(key)) _persistent.set(key, next)
            if (triggerRender) _listeners.get(key)?.forEach(l => l(next))
        },
        subscribe: <T>(key: any, listener: (value: T) => void, opts: ScopeOptions = {}): () => void => {
            const { sl_reg, ms_reg, globalKey } = opts
            const _listeners = this.getNestedSSStoreMap<any, Set<(value: any) => void>>(sl_reg ? `${sl_reg}_LISTENERS` : undefined, ms_reg, globalKey)

            if (!_listeners.has(key)) _listeners.set(key, new Set())
            _listeners.get(key)!.add(listener)
            return () => {
                _listeners.get(key)?.delete(listener)
                if (_listeners.get(key)?.size === 0) _listeners.delete(key)
            }
        },
        delete: (key: any, opts: ScopeOptions = {}): boolean => {
            const { sl_reg, ms_reg, globalKey } = opts
            const _state = this.getNestedSSStoreMap<any, any>(sl_reg, ms_reg, globalKey)
            const _persistent = this.getNestedSSStoreMap<any, any>(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey)
            const _persistKeys = this.getNestedSSStoreMap<any, boolean>(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey)
            const _listeners = this.getNestedSSStoreMap<any, Set<(value: any) => void>>(sl_reg ? `${sl_reg}_LISTENERS` : undefined, ms_reg, globalKey)

            const existed = _state.delete(key)
            if (_persistKeys.has(key)) {
                _persistKeys.delete(key)
                _persistent.delete(key)
            }
            _listeners.get(key)?.forEach(l => l(undefined))
            _listeners.delete(key)
            return existed
        },
        entries: <T = any>(opts: ScopeOptions = {}): [any, T][] => {
            const { sl_reg, ms_reg, globalKey } = opts
            const _state = this.getNestedSSStoreMap<any, any>(sl_reg, ms_reg, globalKey)
            return Array.from(_state.entries())
        },
        persist: (key: any, opts: ScopeOptions = {}): void => {
            const { sl_reg, ms_reg, globalKey } = opts
            const _persistKeys = this.getNestedSSStoreMap<any, Set<any>>(
                sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined,
                ms_reg,
                globalKey
            ) as unknown as Set<any>
            _persistKeys.add(key)
        },
        unpersist: (key: any, opts: ScopeOptions = {}): void => {
            const { sl_reg, ms_reg, globalKey } = opts
            const _persistent = this.getNestedSSStoreMap<any, any>(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey)
            const _persistKeys = this.getNestedSSStoreMap<any, boolean>(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey)
            _persistKeys.delete(key)
            _persistent.delete(key)
        },
        has: (key: any, opts: ScopeOptions = {}): boolean => {
            const { sl_reg, ms_reg, globalKey } = opts
            const _state = this.getNestedSSStoreMap<any, any>(sl_reg, ms_reg, globalKey)
            const _persistent = this.getNestedSSStoreMap<any, any>(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey)
            const _persistKeys = this.getNestedSSStoreMap<any, boolean>(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey)

            return _state.has(key) || (_persistKeys.has(key) && _persistent.has(key))
        },
        clear: (opts: ScopeOptions = {}): void => {
            const { sl_reg, ms_reg, globalKey } = opts
            const _state = this.getNestedSSStoreMap<any, any>(sl_reg, ms_reg, globalKey)
            const _listeners = this.getNestedSSStoreMap<any, Set<(value: any) => void>>(sl_reg ? `${sl_reg}_LISTENERS` : undefined, ms_reg, globalKey)
            _state.clear()
            _listeners.clear()
        },
        clearPersistent: (opts: ScopeOptions = {}): void => {
            const { sl_reg, ms_reg, globalKey } = opts
            const _persistent = this.getNestedSSStoreMap<any, any>(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey)
            const _persistKeys = this.getNestedSSStoreMap<any, boolean>(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey)
            _persistent.clear()
            _persistKeys.clear()
        }
    }
    // #endregion
    // #region ███ SESSION STATE ████████████████████████████████████████████████
    public getScopedSSStateMetadata(sl_reg: any = this.SAURON_SLAVE_REG, ms_reg: any = this.SAURON_MASTER_REG, globalKey: any = this.THE_WIZARD_ROOT_REG) {
        let root = this.get(globalKey)

        if (!root) {
            root = new Map<any, Map<any, Map<any, any>>>()
            this.set(globalKey, root)
        }

        let masterMap = root.get(ms_reg)
        if (!masterMap) {
            masterMap = new Map<any, Map<any, any>>()
            root.set(ms_reg, masterMap)
            this.set(globalKey, root)
        }

        let metaMap = masterMap.get(`${sl_reg}_META`)
        if (!metaMap) {
            metaMap = {
                _batches: new Set<string | symbol>(),
                _batchQueue: new Map<string | symbol, any>(),
                _batchOpts: new Map<string | symbol, { triggerRender?: boolean }>(),
                _globalListeners: new Set<(key: string | symbol, value: any) => void>(),
                _waiters: new Map<string | symbol, Set<(value: any) => void>>()
            }
            masterMap.set(`${sl_reg}_META`, metaMap)
            this.set(globalKey, root)
        }

        return metaMap
    }
    public session_state: SauronState = {
        get: <T>(key: string | symbol, opts: ScopeOptions = {}): T | undefined => { return this.session_store.get<T>(key, opts) },
        set: <T>(key: string | symbol, value: T | ((prev: T | undefined) => T), opts: { triggerRender?: boolean } & ScopeOptions = {}): void => {
            const { sl_reg, ms_reg, globalKey, triggerRender = true } = opts
            const meta = this.getScopedSSStateMetadata(sl_reg, ms_reg, globalKey)

            if (meta._batches.has(key)) {
                const prev = this.session_store.get<T>(key, opts)
                const next = typeof value === 'function' ? (value as (prev: T | undefined) => T)(prev) : value
                meta._batchQueue.set(key, next)
                meta._batchOpts.set(key, { triggerRender })
                return
            }
            this.session_store.set(key, value, { triggerRender, sl_reg, ms_reg, globalKey })

            // Broadcast to scoped global subscribers
            const finalVal = this.session_store.get(key, opts)
            for (const listener of meta._globalListeners) {
                try {
                    listener(key, finalVal)
                } catch (err) {
                    console.error(`[Sauron Global Listener Error]:`, err)
                }
            }
        },
        delete: (key: string | symbol, opts: ScopeOptions = {}): boolean => {
            const { sl_reg, ms_reg, globalKey } = opts
            const meta = this.getScopedSSStateMetadata(sl_reg, ms_reg, globalKey)

            meta._batchQueue.delete(key)
            meta._batchOpts.delete(key)
            const deleted = this.session_store.delete(key, opts)

            if (deleted) {
                for (const listener of meta._globalListeners) {
                    try {
                        listener(key, undefined)
                    } catch (err) {
                        console.error(`[Sauron Global Listener Error]:`, err)
                    }
                }
            }
            return deleted
        },
        getByPrefix: <T>(prefix: string, opts: ScopeOptions = {}): { key: string; value: T }[] => {
            return this.session_store.entries<T>(opts)
                .filter(([key]) => typeof key === 'string' && key.startsWith(prefix))
                .map(([key, value]) => ({ key: key as string, value }))
        },
        getAll: <T = any>(opts: ScopeOptions = {}): Record<string | symbol, T> => {
            const result: Record<string | symbol, T> = {}
            for (const [key, value] of this.session_store.entries<T>(opts)) {
                result[key] = value
            }
            return result
        },
        subscribe: <T>(key: string | symbol, listener: (value: T) => void, opts: ScopeOptions = {}): () => void => {
            return this.session_store.subscribe<T>(key, listener, opts)
        },
        subscribeAll: (listener: (key: string | symbol, value: any) => void, opts: ScopeOptions = {}): () => void => {
            const { sl_reg, ms_reg, globalKey } = opts
            const meta = this.getScopedSSStateMetadata(sl_reg, ms_reg, globalKey)
            meta._globalListeners.add(listener)
            return () => {
                meta._globalListeners.delete(listener)
            }
        },
        batch: (key: string | symbol, fn: () => void, opts: ScopeOptions = {}): void => {
            const { sl_reg, ms_reg, globalKey } = opts
            const meta = this.getScopedSSStateMetadata(sl_reg, ms_reg, globalKey)

            meta._batches.add(key)
            try {
                fn()
                if (meta._batchQueue.has(key)) {
                    const value = meta._batchQueue.get(key)
                    const batchOpts = meta._batchOpts.get(key) ?? {}
                    meta._batchQueue.delete(key)
                    meta._batchOpts.delete(key)
                    this.session_store.set(key, value, { ...batchOpts, sl_reg, ms_reg, globalKey })
                }
            } finally {
                meta._batches.delete(key)
            }
        },
        clear: (opts: ScopeOptions = {}): void => {
            const { sl_reg, ms_reg, globalKey } = opts
            const meta = this.getScopedSSStateMetadata(sl_reg, ms_reg, globalKey)
            this.session_store.clear(opts)
            meta._batches.clear()
            meta._batchQueue.clear()
            meta._batchOpts.clear()
            meta._globalListeners.clear()
        }
    }
    public publishSSC(key: string | symbol, value: any, opts?: ScopeOptions): void { this.session_state.set(key, value, opts) }
    public subscribeSSC<T = any>(key: string | symbol, listener: (value: T) => void, opts?: ScopeOptions): () => void { return this.session_state.subscribe<T>(key, listener, opts) }
    public getAllSSC<T = any>(opts?: ScopeOptions): Record<string | symbol, T> { return this.session_state.getAll<T>(opts) }
    public setSSC<T>(label: string, value: T, triggerRender = true, sl_reg?: any, ms_reg?: any, globalKey?: any): void {
        if (!label) return
        this.session_state.set(label, value, { triggerRender, sl_reg, ms_reg, globalKey })
    }
    public getSSC<T>(label: string, sl_reg?: any, ms_reg?: any, globalKey?: any): T | undefined {
        if (!label) return undefined
        return this.session_state.get<T>(label, { sl_reg, ms_reg, globalKey })
    }
    public subSSC<T>(label: string, fn: (value: T) => void, sl_reg?: any, ms_reg?: any, globalKey?: any): () => void {
        if (!label || !fn) return () => { }
        return this.session_state.subscribe<T>(label, fn, { sl_reg, ms_reg, globalKey })
    }
    public deleteSSC(label: string, sl_reg?: any, ms_reg?: any, globalKey?: any): boolean {
        if (!label) return false
        return this.session_state.delete(label, { sl_reg, ms_reg, globalKey })
    }
    public subAllSSC(fn: (key: string | symbol, value: any) => void, sl_reg?: any, ms_reg?: any, globalKey?: any): () => void {
        if (!fn) return () => { }
        return this.session_state.subscribeAll(fn, { sl_reg, ms_reg, globalKey })
    }
    // #endregion
    // #region ███ STORE ████████████████████████████████████████████████████████
    public getNestedStoreMap<K, V>(sl_reg: any = this.SAURON_SLAVE_REG, ms_reg: any = this.SAURON_MASTER_REG, globalKey: any = this.THE_WIZARD_ROOT_REG,): Map<K, V> {
        let root = (globalThis as any)[globalKey]
        if (!root) { root = new Map<any, Map<any, Map<any, any>>>();; (globalThis as any)[globalKey] = root; }

        let masterMap = root.get(ms_reg)
        if (!masterMap) { masterMap = new Map<any, Map<any, any>>(); root.set(ms_reg, masterMap); }
        let slaveMap = masterMap.get(sl_reg)
        if (!slaveMap) { slaveMap = new Map<K, V>(); masterMap.set(sl_reg, slaveMap); }
        return slaveMap
    }
    public store = {
        get: <T>(key: any, opts: ScopeOptions = {}): T | undefined => {
            const { sl_reg, ms_reg, globalKey } = opts
            const _state = this.getNestedStoreMap<any, any>(sl_reg, ms_reg, globalKey)
            const _persistent = this.getNestedStoreMap<any, any>(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey)
            const _persistKeys = this.getNestedStoreMap<any, boolean>(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey)

            if (_state.has(key)) return _state.get(key)
            if (_persistKeys.has(key) && _persistent.has(key)) {
                const v = _persistent.get(key)
                _state.set(key, v)
                return v
            }
            return undefined
        },
        set: <T>(key: any, value: T | ((prev: T | undefined) => T), opts: { triggerRender?: boolean } & ScopeOptions = { triggerRender: true }): void => {
            const { triggerRender = true, sl_reg, ms_reg, globalKey } = opts
            const _state = this.getNestedStoreMap<any, any>(sl_reg, ms_reg, globalKey)
            const _persistent = this.getNestedStoreMap<any, any>(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey)
            const _persistKeys = this.getNestedStoreMap<any, boolean>(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey)
            const _listeners = this.getNestedStoreMap<any, Set<(value: any) => void>>(sl_reg ? `${sl_reg}_LISTENERS` : undefined, ms_reg, globalKey)

            const prev = _state.get(key)
            const next = typeof value === 'function' ? (value as (prev: T | undefined) => T)(prev) : value
            if (Object.is(prev, next)) return
            _state.set(key, next)
            if (_persistKeys.has(key)) _persistent.set(key, next)
            if (triggerRender) _listeners.get(key)?.forEach(l => l(next))
        },
        subscribe: <T>(key: any, listener: (value: T) => void, opts: ScopeOptions = {}): () => void => {
            const { sl_reg, ms_reg, globalKey } = opts
            const _listeners = this.getNestedStoreMap<any, Set<(value: any) => void>>(sl_reg ? `${sl_reg}_LISTENERS` : undefined, ms_reg, globalKey)

            if (!_listeners.has(key)) _listeners.set(key, new Set())
            _listeners.get(key)!.add(listener)
            return () => {
                _listeners.get(key)?.delete(listener)
                if (_listeners.get(key)?.size === 0) _listeners.delete(key)
            }
        },
        delete: (key: any, opts: ScopeOptions = {}): boolean => {
            const { sl_reg, ms_reg, globalKey } = opts
            const _state = this.getNestedStoreMap<any, any>(sl_reg, ms_reg, globalKey)
            const _persistent = this.getNestedStoreMap<any, any>(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey)
            const _persistKeys = this.getNestedStoreMap<any, boolean>(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey)
            const _listeners = this.getNestedStoreMap<any, Set<(value: any) => void>>(sl_reg ? `${sl_reg}_LISTENERS` : undefined, ms_reg, globalKey)

            const existed = _state.delete(key)
            if (_persistKeys.has(key)) {
                _persistKeys.delete(key)
                _persistent.delete(key)
            }
            _listeners.get(key)?.forEach(l => l(undefined))
            _listeners.delete(key)
            return existed
        },
        entries: <T = any>(opts: ScopeOptions = {}): [any, T][] => {
            const { sl_reg, ms_reg, globalKey } = opts
            const _state = this.getNestedStoreMap<any, any>(sl_reg, ms_reg, globalKey)
            return Array.from(_state.entries())
        },
        persist: (key: any, opts: ScopeOptions = {}): void => {
            const { sl_reg, ms_reg, globalKey } = opts
            const _persistKeys = this.getNestedStoreMap<any, Set<any>>(
                sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined,
                ms_reg,
                globalKey
            ) as unknown as Set<any>
            _persistKeys.add(key)
        },
        unpersist: (key: any, opts: ScopeOptions = {}): void => {
            const { sl_reg, ms_reg, globalKey } = opts
            const _persistent = this.getNestedStoreMap<any, any>(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey)
            const _persistKeys = this.getNestedStoreMap<any, boolean>(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey)
            _persistKeys.delete(key)
            _persistent.delete(key)
        },
        has: (key: any, opts: ScopeOptions = {}): boolean => {
            const { sl_reg, ms_reg, globalKey } = opts
            const _state = this.getNestedStoreMap<any, any>(sl_reg, ms_reg, globalKey)
            const _persistent = this.getNestedStoreMap<any, any>(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey)
            const _persistKeys = this.getNestedStoreMap<any, boolean>(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey)

            return _state.has(key) || (_persistKeys.has(key) && _persistent.has(key))
        },
        clear: (opts: ScopeOptions = {}): void => {
            const { sl_reg, ms_reg, globalKey } = opts
            const _state = this.getNestedStoreMap<any, any>(sl_reg, ms_reg, globalKey)
            const _listeners = this.getNestedStoreMap<any, Set<(value: any) => void>>(sl_reg ? `${sl_reg}_LISTENERS` : undefined, ms_reg, globalKey)
            _state.clear()
            _listeners.clear()
        },
        clearPersistent: (opts: ScopeOptions = {}): void => {
            const { sl_reg, ms_reg, globalKey } = opts
            const _persistent = this.getNestedStoreMap<any, any>(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey)
            const _persistKeys = this.getNestedStoreMap<any, boolean>(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey)
            _persistent.clear()
            _persistKeys.clear()
        }
    }
    // #endregion
    // #region ███ STATE ████████████████████████████████████████████████████████
    public getScopedStateMetadata(sl_reg: any = this.SAURON_SLAVE_REG, ms_reg: any = this.SAURON_MASTER_REG, globalKey: any = this.THE_WIZARD_ROOT_REG) {
        let root = (globalThis as any)[globalKey]
        if (!root) {
            root = new Map<any, Map<any, Map<any, any>>>()
                ; (globalThis as any)[globalKey] = root
        }

        let masterMap = root.get(ms_reg)
        if (!masterMap) { masterMap = new Map<any, Map<any, any>>(); root.set(ms_reg, masterMap); }

        let metaMap = masterMap.get(`${sl_reg}_META`)
        if (!metaMap) {
            metaMap = {
                _batches: new Set<string | symbol>(),
                _batchQueue: new Map<string | symbol, any>(),
                _batchOpts: new Map<string | symbol, { triggerRender?: boolean }>(),
                _globalListeners: new Set<(key: string | symbol, value: any) => void>()
            }
            masterMap.set(`${sl_reg}_META`, metaMap)
        }
        return metaMap
    }
    public state: SauronState = {
        get: <T>(key: string | symbol, opts: ScopeOptions = {}): T | undefined => { return this.store.get<T>(key, opts) },
        set: <T>(key: string | symbol, value: T | ((prev: T | undefined) => T), opts: { triggerRender?: boolean } & ScopeOptions = {}): void => {
            const { sl_reg, ms_reg, globalKey, triggerRender = true } = opts
            const meta = this.getScopedStateMetadata(sl_reg, ms_reg, globalKey)
            if (meta._batches.has(key)) {
                const prev = this.store.get<T>(key, opts)
                const next = typeof value === 'function' ? (value as (prev: T | undefined) => T)(prev) : value
                meta._batchQueue.set(key, next)
                meta._batchOpts.set(key, { triggerRender })
                return
            }; this.store.set(key, value, { triggerRender, sl_reg, ms_reg, globalKey })
            const finalVal = this.store.get(key, opts)
            const waiters = meta._waiters?.get(key)
            if (waiters) {
                for (const resolveFn of waiters) {
                    try { resolveFn(finalVal) } catch (err) { console.error(`[Sauron Waiter Error]:`, err) }
                }; meta._waiters.delete(key)
            }; for (const listener of meta._globalListeners) {// Broadcast to scoped global subscribers
                try { listener(key, finalVal) } catch (err) { console.error(`[Sauron Global Listener Error]:`, err) }
            }
        },
        delete: (key: string | symbol, opts: ScopeOptions = {}): boolean => {
            const { sl_reg, ms_reg, globalKey } = opts
            const meta = this.getScopedStateMetadata(sl_reg, ms_reg, globalKey)

            meta._batchQueue.delete(key)
            meta._batchOpts.delete(key)
            const deleted = this.store.delete(key, opts)

            if (deleted) {
                for (const listener of meta._globalListeners) {
                    try {
                        listener(key, undefined)
                    } catch (err) {
                        console.error(`[Sauron Global Listener Error]:`, err)
                    }
                }
            }
            return deleted
        },
        getByPrefix: <T>(prefix: string, opts: ScopeOptions = {}): { key: string; value: T }[] => {
            return this.store.entries<T>(opts)
                .filter(([key]) => typeof key === 'string' && key.startsWith(prefix))
                .map(([key, value]) => ({ key: key as string, value }))
        },
        getAll: <T = any>(opts: ScopeOptions = {}): Record<string | symbol, T> => {
            const result: Record<string | symbol, T> = {}
            for (const [key, value] of this.store.entries<T>(opts)) {
                result[key] = value
            }
            return result
        },
        subscribe: <T>(key: string | symbol, listener: (value: T) => void, opts: ScopeOptions = {}): () => void => {
            return this.store.subscribe<T>(key, listener, opts)
        },
        subscribeAll: (listener: (key: string | symbol, value: any) => void, opts: ScopeOptions = {}): () => void => {
            const { sl_reg, ms_reg, globalKey } = opts
            const meta = this.getScopedStateMetadata(sl_reg, ms_reg, globalKey)
            meta._globalListeners.add(listener)
            return () => {
                meta._globalListeners.delete(listener)
            }
        },
        batch: (key: string | symbol, fn: () => void, opts: ScopeOptions = {}): void => {
            const { sl_reg, ms_reg, globalKey } = opts
            const meta = this.getScopedStateMetadata(sl_reg, ms_reg, globalKey)

            meta._batches.add(key)
            try {
                fn()
                if (meta._batchQueue.has(key)) {
                    const value = meta._batchQueue.get(key)
                    const batchOpts = meta._batchOpts.get(key) ?? {}
                    meta._batchQueue.delete(key)
                    meta._batchOpts.delete(key)
                    this.store.set(key, value, { ...batchOpts, sl_reg, ms_reg, globalKey })
                }
            } finally {
                meta._batches.delete(key)
            }
        },
        clear: (opts: ScopeOptions = {}): void => {
            const { sl_reg, ms_reg, globalKey } = opts
            const meta = this.getScopedStateMetadata(sl_reg, ms_reg, globalKey)
            this.store.clear(opts)
            meta._batches.clear()
            meta._batchQueue.clear()
            meta._batchOpts.clear()
            meta._globalListeners.clear()
        }
    }
    public publish(key: string | symbol, value: any, opts?: ScopeOptions): void { this.state.set(key, value, opts) }
    public subscribe<T = any>(key: string | symbol, listener: (value: T) => void, opts?: ScopeOptions): () => void { return this.state.subscribe<T>(key, listener, opts) }
    // #endregion
    // #region ███ HYPER FOCUSED GLOBAL REGISTRIES ███████████████████████████
    public createScopedReg(name: string = this._sid()): SauronRegistry {
        // Completely isolated store + infra
        const _state = new Map<any, any>()
        const _listeners = new Map<any, Set<(value: any) => void>>()
        const _batches = new Set<string | symbol>()
        const _batchQueue = new Map<string | symbol, any>()
        const _batchOpts = new Map<string | symbol, { triggerRender?: boolean }>()
        const _globalListeners = new Set<(key: string | symbol, value: any) => void>()

        const registry: SauronRegistry = {
            name,
            get<T>(key: string | symbol): T | undefined { return _state.get(key) },
            set<T>(key: string | symbol, value: T | ((prev: T | undefined) => T), opts: { triggerRender?: boolean } = {}): void {
                if (_batches.has(key)) {
                    const prev = _state.get(key)
                    const next = typeof value === 'function' ? (value as any)(prev) : value
                    _batchQueue.set(key, next)
                    _batchOpts.set(key, opts)
                    return
                }

                const prev = _state.get(key)
                const next = typeof value === 'function' ? (value as any)(prev) : value

                if (Object.is(prev, next)) return

                _state.set(key, next)

                // Notify key listeners
                const ls = _listeners.get(key)
                if (ls) {
                    for (const fn of ls) {
                        try { fn(next) } catch (err) {
                            console.error(`[Registry ${name} Listener Error]:`, err)
                        }
                    }
                }

                // Notify global listeners
                for (const fn of _globalListeners) {
                    try { fn(key, next) } catch (err) {
                        console.error(`[Registry ${name} Global Listener Error]:`, err)
                    }
                }
            },
            delete(key: string | symbol): boolean {
                _batchQueue.delete(key)
                _batchOpts.delete(key)

                const existed = _state.delete(key)

                if (existed) {
                    for (const fn of _globalListeners) {
                        try { fn(key, undefined) } catch (err) {
                            console.error(`[Registry ${name} Global Listener Error]:`, err)
                        }
                    }
                }

                return existed
            },
            getByPrefix<T>(prefix: string): { key: string; value: T }[] {
                const out: { key: string; value: T }[] = []
                for (const [k, v] of _state.entries()) {
                    if (typeof k === 'string' && k.startsWith(prefix)) {
                        out.push({ key: k, value: v })
                    }
                }
                return out
            },
            getAll<T = any>(): Record<string | symbol, T> {
                const out: Record<string | symbol, T> = {}
                for (const [k, v] of _state.entries()) out[k] = v
                return out
            },
            subscribe<T>(key: string | symbol, listener: (value: T) => void): () => void {
                if (!_listeners.has(key)) _listeners.set(key, new Set())
                _listeners.get(key)!.add(listener)
                return () => {
                    const set = _listeners.get(key)
                    if (!set) return
                    set.delete(listener)
                    if (set.size === 0) _listeners.delete(key)
                }
            },
            subscribeAll(listener: (key: string | symbol, value: any) => void): () => void {
                _globalListeners.add(listener)
                return () => _globalListeners.delete(listener)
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
                        registry.set(key, value, opts)
                    }
                } finally {
                    _batches.delete(key)
                }
            },
            clear(): void {
                _state.clear()
                _listeners.clear()
                _batches.clear()
                _batchQueue.clear()
                _batchOpts.clear()
                _globalListeners.clear()
            },
            destroy(): void { registry.clear() }
        }
        return registry
    }
    // #endregion
    // #region ███ SCOPED GLOBAL REGISTRIES ███████████████████████████████████
    public createRegistry(name: string = this._sid()): SauronState & { name: string; destroy(): void } {
        if (this.REGISTRIES[name]) return this.REGISTRIES[name]
        const registries = this.REGISTRIES;
        // Completely isolated store + infra
        const _state = new Map<any, any>()
        const _listeners = new Map<any, Set<(value: any) => void>>()
        const _globalListeners = new Set<(key: any, value: any) => void>()
        const _batches = new Set<any>()
        const _batchQueue = new Map<any, any>()
        const _batchOpts = new Map<any, { triggerRender?: boolean }>()

        const api: SauronState & { name: string; destroy(): void } = {
            name,
            get<T>(key: any): T | undefined {
                return _state.get(key)
            },
            set<T>(key: any, value: T | ((prev: T | undefined) => T), opts: { triggerRender?: boolean } = {}): void {
                if (_batches.has(key)) {
                    const prev = _state.get(key)
                    const next = typeof value === 'function' ? (value as any)(prev) : value
                    _batchQueue.set(key, next)
                    _batchOpts.set(key, opts)
                    return
                }

                const prev = _state.get(key)
                const next = typeof value === 'function' ? (value as any)(prev) : value

                if (Object.is(prev, next)) return

                _state.set(key, next)

                // key listeners
                const ls = _listeners.get(key)
                if (ls) for (const fn of ls) fn(next)

                // global listeners
                for (const fn of _globalListeners) fn(key, next)
            },
            delete(key: any): boolean {
                _batchQueue.delete(key)
                _batchOpts.delete(key)

                const existed = _state.delete(key)
                if (!existed) return false

                for (const fn of _globalListeners) fn(key, undefined)
                return true
            },
            getByPrefix<T>(prefix: string): { key: string; value: T }[] {
                const out: { key: string; value: T }[] = []
                for (const [k, v] of _state.entries()) {
                    if (typeof k === 'string' && k.startsWith(prefix)) {
                        out.push({ key: k, value: v })
                    }
                }
                return out
            },
            getAll<T = any>(): Record<any, T> {
                const out: Record<any, T> = {}
                for (const [k, v] of _state.entries()) out[k] = v
                return out
            },
            subscribe<T>(key: any, listener: (value: T) => void): () => void {
                if (!_listeners.has(key)) _listeners.set(key, new Set())
                _listeners.get(key)!.add(listener)
                return () => _listeners.get(key)!.delete(listener)
            },
            subscribeAll(listener: (key: any, value: any) => void): () => void {
                _globalListeners.add(listener)
                return () => _globalListeners.delete(listener)
            },
            batch(key: any, fn: () => void): void {
                _batches.add(key)
                try {
                    fn()
                    if (_batchQueue.has(key)) {
                        const value = _batchQueue.get(key)
                        const opts = _batchOpts.get(key) ?? {}
                        _batchQueue.delete(key)
                        _batchOpts.delete(key)
                        api.set(key, value, opts)
                    }
                } finally {
                    _batches.delete(key)
                }
            },
            clear(): void {
                _state.clear()
                _listeners.clear()
                _globalListeners.clear()
                _batches.clear()
                _batchQueue.clear()
                _batchOpts.clear()
            },
            destroy(): void {
                api.clear()
                delete registries[name]
            }
        }

        this.REGISTRIES[name] = api
        return api
    }
    public getRegistry(name: string) { return this.REGISTRIES[name] }
    public getAllRegistries() { return this.REGISTRIES }
    public getGR(label: string, registry: string) {
        if (!label) return undefined
        return this.state.get(label)
    }
    // #endregion
    // #region ███ API ██████████████████████████████████████████████████████████
    // #region ███ API █████████████████████████████████████ GET ███████████████
    public get(key: string, db_type?: db_tt) {
        switch (db_type) {
            case 'cookie': return this.getCookie(key)
            case 'ls': return this.getLocalStorage(key)
            case 'mem': return this.getMemory(key)
            case 'gt': return this.getGT(key)
            case 'ss': return this.getSessionStorage(key)
            default: return this.getSessionStorage(key)
        }
    }
    // #endregion
    // #region ███ API █████████████████████████████████████ GET MANY ██████████
    public async getMany(keys: string[], db_type?: db_tt): Promise<Record<string, any>> {
        switch (db_type) {
            case 'cookie': return await this.getManyCookie(keys)
            case 'ls': return await this.getManyLocalStorage(keys)
            case 'mem': return await this.getManyMemory(keys)
            case 'gt': return await this.getManyGT(keys)
            case 'ss': return await this.getManySessionStorage(keys)
            default: return await this.getManySessionStorage(keys)
        }
    }
    // #endregion
    // #region ███ API █████████████████████████████████████ SET ████████████████
    public set(key: string, value: any, db_type?: db_tt, options?: { maxAge?: number; path?: string; domain?: string; secure?: boolean; httpOnly?: boolean; sameSite?: 'strict' | 'lax' | 'none'; }) {
        switch (db_type) {
            case 'cookie': return this.setCookie(key, value, options)
            case 'ls': return this.setLocalStorage(key, value)
            case 'mem': return this.setMemory(key, value)
            case 'gt': return this.setGT(key, value)
            case 'ss': return this.setSessionStorage(key, value)
            default: return this.setSessionStorage(key, value)
        }
    }
    // #endregion
    // #region ███ API █████████████████████████████████████ SET MANY ██████████
    public async setMany(entries: Record<string, any>, db_type?: db_tt, options?: { maxAge?: number; path?: string; domain?: string; secure?: boolean; httpOnly?: boolean; sameSite?: 'strict' | 'lax' | 'none' }): Promise<void> {
        switch (db_type) {
            case 'cookie': return this.setManyCookie(entries, options)
            case 'ls': return this.setManyLocalStorage(entries)
            case 'mem': return this.setManyMemory(entries)
            case 'gt': return this.setManyGT(entries)
            case 'ss': return this.setManySessionStorage(entries)
            default: return this.setManySessionStorage(entries)
        }
    }
    // #endregion
    // #region ███ API █████████████████████████████████████ DELETE ████████████
    public delete(key: string, db_type?: db_tt, path?: string, domain?: string) {
        switch (db_type) {
            case 'cookie': return this.deleteCookie(key, path, domain)
            case 'ls': return this.deleteLocalStorage(key)
            case 'mem': return this.deleteMemory(key)
            case 'gt': return this.deleteGT(key)
            case 'ss': return this.deleteSessionStorage(key)
            default: return this.deleteSessionStorage(key)
        }
    }
    // #endregion
    // #region ███ API █████████████████████████████████████ DELETE MANY ███████
    public deleteMany(keys: string[], db_type?: db_tt) {
        switch (db_type) {
            case 'cookie': return this.deleteManyCookie(keys)
            case 'ls': return this.deleteManyLocalStorage(keys)
            case 'mem': return this.deleteManyMemory(keys)
            case 'gt': return this.deleteManyGT(keys)
            case 'ss': return this.deleteManySessionStorage(keys)
            default: return this.deleteManySessionStorage(keys)
        }
    }
    // #endregion
    // #endregion // #region ███ ASYNC ████████████████████████████████████████████████████████
    private getCacheKey(key: any, sl_reg = this.SAURON_SLAVE_REG, ms_reg = this.SAURON_MASTER_REG, globalKey = this.THE_WIZARD_ROOT_REG): string {
        if (!sl_reg && !ms_reg && !globalKey) return String(key)
        return JSON.stringify({ key, sl_reg, ms_reg, globalKey })
    }
    private _resourceCache = new Map<string, ResourceEntry<any>>()
    private getResourceEntry<T>(cacheKey: string): ResourceEntry<T> | undefined {
        return this._resourceCache.get(cacheKey)
    }
    private setResourceEntry<T>(cacheKey: string, entry: ResourceEntry<T>) {
        this._resourceCache.set(cacheKey, entry)
    }
    // #endregion
    // #region ███ ASYNC ███████████████████████████████████ USE ASYNC █████████
    public useAsync<T>(sauronId: string, run: (signal: AbortSignal) => Promise<T>, deps: any[] = []): AsyncState<T> {
        return this.createHook<AsyncState<T>>("useAsync", sauronId, () => ({ value: { value: undefined, pending: false, error: null, version: 0 } as AsyncHookValue<T> }), (hookState, key, notify) => {
            const s = hookState.value as AsyncHookValue<T>
            const prev = hookState.deps
            const changed = !prev || prev.length !== deps.length || prev.some((d, i) => d !== deps[i])

            hookState.deps = deps

            if (changed) {
                s.abort?.abort()

                const abort = new AbortController()
                s.abort = abort
                s.pending = true
                s.error = null
                s.version++
                notify(key)

                run(abort.signal)
                    .then(result => {
                        if (abort.signal.aborted) return
                        s.value = result
                        s.pending = false
                        s.error = null
                        s.version++
                        notify(key)
                    })
                    .catch(err => {
                        if (abort.signal.aborted) return
                        s.error = err
                        s.pending = false
                        s.version++
                        notify(key)
                    })
            }

            return { value: s.value, pending: s.pending, error: s.error, version: s.version }
        })
    }
    // #endregion
    // #region ███ ASYNC ███████████████████████████████████ USE RESOURCE ██████
    public useResource<T>(sauronId: string, key: any, fetcher: (signal: AbortSignal) => Promise<T>, options: ResourceOptions<T> = {}): AsyncState<T> {
        const { staleTime = 0, cacheTime = 5 * 60_000, initialData, sl_reg, ms_reg, globalKey } = options
        const cacheKey = this.getCacheKey(key, sl_reg, ms_reg, globalKey)

        if (!this._resourceCache.has(cacheKey)) {
            this.setResourceEntry<T>(cacheKey, {
                state: { value: initialData, pending: false, error: null, version: 0 },
                updatedAt: 0
            })
        }

        const entry = this.getResourceEntry<T>(cacheKey)!
        const now = Date.now()
        const isStale = now - entry.updatedAt > staleTime

        return this.createHook<AsyncState<T>>("useResource", sauronId, () => ({ value: { ...entry.state } as AsyncHookValue<T> }), (hookState, hookKey, notify) => {
            const s = hookState.value as AsyncHookValue<T>
            const es = entry.state

            s.value = es.value
            s.pending = es.pending
            s.error = es.error
            s.version = es.version

            if (!es.pending && (isStale || es.value === undefined)) {
                es.abort?.abort()

                const abort = new AbortController()
                es.abort = abort
                es.pending = true
                es.error = null
                es.version++
                entry.updatedAt = now

                s.pending = es.pending
                s.error = es.error
                s.version = es.version
                notify(hookKey)

                fetcher(abort.signal)
                    .then(result => {
                        if (abort.signal.aborted) return
                        es.value = result
                        es.pending = false
                        es.error = null
                        es.version++
                        entry.updatedAt = Date.now()

                        s.value = es.value
                        s.pending = es.pending
                        s.error = es.error
                        s.version = es.version
                        notify(hookKey)
                    })
                    .catch(err => {
                        if (abort.signal.aborted) return
                        es.error = err
                        es.pending = false
                        es.version++
                        entry.updatedAt = Date.now()

                        s.error = es.error
                        s.pending = es.pending
                        s.version = es.version
                        notify(hookKey)
                    })

                if (cacheTime > 0) {
                    if (entry.timeoutId) clearTimeout(entry.timeoutId)
                    entry.timeoutId = setTimeout(() => { this._resourceCache.delete(cacheKey) }, cacheTime)
                }
            }

            return { value: s.value, pending: s.pending, error: s.error, version: s.version }
        })
    }
    // #region ███ ASYNC ███████████████████████████████████ USE GLOBAL RESOURCE ██████
    public useGlobalResource<T>(sauronId: string, key: string | symbol, fetcher: (signal: AbortSignal) => Promise<T>, options?: ResourceOptions<T>): AsyncState<T> {
        const { sl_reg, ms_reg, globalKey, ...resourceOpts } = options || {}

        return this.useResource<T>(sauronId, key, async signal => {
            const existing = this.state.get<T>(key, { sl_reg, ms_reg, globalKey })
            if (existing !== undefined) return existing
            const result = await fetcher(signal)
            this.state.set(key, result, { triggerRender: true, sl_reg, ms_reg, globalKey })
            return result
        }, { sl_reg, ms_reg, globalKey, ...resourceOpts })
    }
    // #endregion
    // #endregion

    // #endregion
}
export const ss_react = new RXCDB_REACT()
// #endregion
// #region ██████████████████████████████ TYPES ████████████████████████████████████████
/**    // #region ███ BINARY ██████████████████████████████████████████████████████
    public getBinary(key: string) {
        return this.kv_ngin.get(key);
    }
    public async getManyBinary(keys: string[]): Promise<any> {
        const out: Record<string, unknown> = {}
        for (const k of keys) {
            const v = await this.getBinary(k)
            if (v !== null && v !== undefined) out[k] = v
        }
        return out
    }
    public setBinary(key: string, value: any) {
        return this.kv_ngin.set(key, value);
    }
    public async setManyBinary(entries: Record<string, any>) {
        for (const [k, v] of Object.entries(entries)) { await this.setBinary(k, v); }
    }
    public deleteBinary(key: string) {
        return this.kv_ngin.delete(key);
    }
    public async deleteManyBinary(keys: string[]) {
        for (const k of keys) { await this.deleteBinary(k); }
    }
    // #endregion
    // #region ███ BINARY D/ENC ████████████████████████████████████████████████
    private readonly encoder = new TextEncoder()
    private readonly decoder = new TextDecoder()
    private ensureAvailable(buf: Uint8Array, pos: number, length: number): void { if (pos < 0 || length < 0 || pos + length > buf.length) throw new Error("CBOR: truncated buffer") }
    private readUint(buf: Uint8Array, pos: number): [number, number] {
        this.ensureAvailable(buf, pos, 1)
        const info = buf[pos] & 0x1f
        if (info <= 23) return [info, pos + 1]
        if (info === 24) { this.ensureAvailable(buf, pos + 1, 1); return [buf[pos + 1], pos + 2] }
        if (info === 25) { this.ensureAvailable(buf, pos + 1, 2); return [new DataView(buf.buffer, buf.byteOffset + pos + 1, 2).getUint16(0, false), pos + 3]; }
        if (info === 26) { this.ensureAvailable(buf, pos + 1, 4); return [new DataView(buf.buffer, buf.byteOffset + pos + 1, 4).getUint32(0, false), pos + 5]; }
        if (info === 27) {
            this.ensureAvailable(buf, pos + 1, 8)
            const value = new DataView(buf.buffer, buf.byteOffset + pos + 1, 8).getBigUint64(0, false)
            if (value > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("CBOR: integer exceeds Number.MAX_SAFE_INTEGER")
            return [Number(value), pos + 9]
        }; throw new Error(`CBOR: unsupported additional info ${info}`)
    }
    private encodeUint64(majorShifted: number, n: bigint): Uint8Array {
        if (n <= 23n) return new Uint8Array([majorShifted | Number(n)])
        if (n <= 0xffn) { return new Uint8Array([majorShifted | 24, Number(n)]) }
        if (n <= 0xffffn) {
            const b = new Uint8Array(3)
            b[0] = majorShifted | 25
            new DataView(b.buffer).setUint16(1, Number(n), false)
            return b
        }
        if (n <= 0xffffffffn) {
            const b = new Uint8Array(5)
            b[0] = majorShifted | 26
            new DataView(b.buffer).setUint32(1, Number(n), false)
            return b
        }
        const b = new Uint8Array(9)
        b[0] = majorShifted | 27
        new DataView(b.buffer).setBigUint64(1, n, false)
        return b
    }
    private encode(value: CBORValue): Uint8Array {
        const parts: Uint8Array[] = []
        this.encodeValue(value, parts)
        const total = parts.reduce((n, p) => n + p.length, 0)
        const out = new Uint8Array(total)
        let offset = 0
        for (const p of parts) { out.set(p, offset); offset += p.length }
        return out
    }
    private encodeValue(v: CBORValue, out: Uint8Array[]): void {
        if (v === null) { out.push(new Uint8Array([0xf6])); return; }
        if (v === undefined) { out.push(new Uint8Array([0xf7])); return; }
        if (v === true) { out.push(new Uint8Array([0xf5])); return }
        if (v === false) { out.push(new Uint8Array([0xf4])); return }

        if (typeof v === 'number') {
            if (Number.isSafeInteger(v)) {
                if (v >= 0) out.push(this.encodeUint64(0x00, BigInt(v)))
                else out.push(this.encodeUint64(0x20, BigInt(-1 - v)))
            } else {
                const b = new Uint8Array(9)
                b[0] = 0xfb
                new DataView(b.buffer).setFloat64(1, v, false)
                out.push(b)
            }
            return
        }

        if (typeof v === 'string') { const encoded = this.encoder.encode(v); out.push(this.encodeUint(0x60, encoded.length)); out.push(encoded); return; }
        if (v instanceof Uint8Array) { out.push(this.encodeUint(0x40, v.length)); out.push(v); return; }
        if (Array.isArray(v)) {
            out.push(this.encodeUint(0x80, v.length));
            for (const item of v) { this.encodeValue(item, out); }
            return;
        }
        if (typeof v === 'object') {
            const proto = Object.getPrototypeOf(v)
            if (proto !== Object.prototype && proto !== null) throw new Error(`CBOR: unsupported object type ${v.constructor?.name ?? "unknown"}`)
            const keys = Object.keys(v)
            out.push(this.encodeUint(0xa0, keys.length))
            for (const key of keys) { this.encodeValue(key, out); this.encodeValue(v[key], out); }
            return
        }; throw new Error(`CBOR: unsupported value type ${typeof v}`)
    }
    private encodeUint(majorShifted: number, n: number): Uint8Array {
        if (n <= 23) return new Uint8Array([majorShifted | n]);
        if (n <= 0xff) return new Uint8Array([majorShifted | 24, n]);
        if (n <= 0xffff) { const b = new Uint8Array(3); b[0] = majorShifted | 25; new DataView(b.buffer).setUint16(1, n, false); return b };
        const b = new Uint8Array(5); b[0] = majorShifted | 26; new DataView(b.buffer).setUint32(1, n, false); return b;
    }
    private decode(buf: Uint8Array): CBORValue {
        const [value, end] = this.decodeValue(buf, 0);
        if (end !== buf.length) { throw new Error("CBOR: trailing bytes") };
        return value;
    }
    private decodeValue(buf: Uint8Array, pos: number): [CBORValue, number] {
        this.ensureAvailable(buf, pos, 1)
        const first = buf[pos]
        const major = first >> 5
        const info = first & 0x1f

        if (major === 7) {
            if (info === 20) return [false, pos + 1]
            if (info === 21) return [true, pos + 1]
            if (info === 22) return [null, pos + 1]
            if (info === 23) return [undefined, pos + 1]
            if (info === 27) { this.ensureAvailable(buf, pos + 1, 8); const dv = new DataView(buf.buffer, buf.byteOffset + pos + 1, 8); return [dv.getFloat64(0, false), pos + 9]; }
        }
        const [n, nextPos] = this.readUint(buf, pos)
        if (major === 0) return [n, nextPos]
        if (major === 1) return [-1 - n, nextPos]
        if (major === 2) { this.ensureAvailable(buf, nextPos, n); const bytes = buf.slice(nextPos, nextPos + n); return [bytes, nextPos + n]; }
        if (major === 3) { this.ensureAvailable(buf, nextPos, n); const bytes = buf.slice(nextPos, nextPos + n); return [this.decoder.decode(bytes), nextPos + n]; }
        if (major === 4) {
            const arr: CBORValue[] = []
            let p = nextPos
            for (let i = 0; i < n; i++) { const [item, np] = this.decodeValue(buf, p); arr.push(item); p = np; }
            return [arr, p]
        }
        if (major === 5) {
            const obj: Record<string, CBORValue> = {}
            let p = nextPos
            for (let i = 0; i < n; i++) { const [k, kp] = this.decodeValue(buf, p); const [v, vp] = this.decodeValue(buf, kp); obj[k as string] = v; p = vp; }
            return [obj, p]
        }; throw new Error(`CBOR: unsupported major type ${major}`)
    }
    public encode_msg(msg: any): Uint8Array {// Instead of leaking a raw object, encode an explicit fallback/error frame
        if (msg instanceof Uint8Array) return msg;// If it's already an encoded Uint8Array, don't re-encode it
        try { return this.encode(msg); }
        catch (err) { console.log("[BINARY_PIPE] Failed to encode outbound packet strictly:", err); return this.encode({ type: "error", error: "Encoding failed", id: msg?.id || "unknown" }); }
    }
    public decode_msg(raw: any): any {// Guard: If it didn't arrive as binary, it's a protocol violation for this core layer
        if (!(raw instanceof Uint8Array) && !(typeof Buffer !== 'undefined' && Buffer.isBuffer(raw))) { console.error("[BINARY_PIPE] Protocol violation: Expected encoded Uint8Array data stream."); return null; }
        try {
            const uint8 = raw instanceof Uint8Array ? raw : new Uint8Array((raw as any).buffer, (raw as any).byteOffset, (raw as any).length); return this.decode(uint8);
        } catch (err) {
            console.error("[BINARY_PIPE] Failed to decode inbound packet:", err);
            return null;
        }
    }
    // #endregion
    // #region ███ KV FILE WRITE NGIN ██████████████████████████████████████████
    private indexMap = new Map<string, IndexEntry>();
    private baseDir: string;
    private memoryCache = new Map<string, { value: any; expiry: number }>();
    private defaultMemoryTtlMs: number;
    public init_kv_ngin(namespaceDir: string, memoryTtlMs = 15 * 60 * 1000) {
        const path = CONJURE_LIB_RIFT('path')
        this.baseDir = path.resolve(namespaceDir);
        this.defaultMemoryTtlMs = memoryTtlMs;
        this.kv_ngin.initializeStorage();
    }
    public kv_ngin = {
        initializeStorage: (): void => {
            const fs = CONJURE_LIB_RIFT('fs')
            if (!fs.existsSync(this.baseDir)) {
                fs.mkdirSync(this.baseDir, { recursive: true });
            }
            this.kv_ngin.rebuildIndexFromDisk();
        },
        rebuildIndexFromDisk: (): void => {
            const fs = CONJURE_LIB_RIFT('fs')
            const path = CONJURE_LIB_RIFT('path')
            const entries = fs.readdirSync(this.baseDir, { withFileTypes: true });
            const now = Date.now();

            for (const entry of entries) {
                if (entry.isFile() && entry.name.endsWith('.bin')) {
                    const key = path.basename(entry.name, '.bin');
                    const fullPath = path.join(this.baseDir, entry.name);
                    const stats = fs.statSync(fullPath);

                    this.indexMap.set(key, {
                        updatedAt: stats.mtimeMs,
                        isBinaryFile: true,
                        filePath: fullPath
                    });
                }
            }
        },
        set: async <T>(key: string, value: T, ttlMs?: number): Promise<void> => {
            if (typeof Bun !== 'undefined') {
                const fs = CONJURE_LIB_RIFT('fs')
                const path = CONJURE_LIB_RIFT('path')
                const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, '_');
                const filePath = path.join(this.baseDir, `${safeKey}.bin`);
                const tempPath = `${filePath}.tmp`;

                let p: Uint8Array;
                if (value instanceof Uint8Array) {
                    p = value;
                } else if (value instanceof ArrayBuffer) {
                    p = new Uint8Array(value);
                } else {
                    p = this.encode_msg(value);
                }

                // Atomic write via temp file rename to prevent corruption
                await Bun.write(tempPath, p);
                Bun.renameSync(tempPath, filePath)

                const stats = fs.statSync(filePath);
                this.indexMap.set(key, { updatedAt: stats.mtimeMs, isBinaryFile: true, filePath });

                // Set memory cache hot layer with TTL
                const expiry = (now: any) => now + (ttlMs || this.defaultMemoryTtlMs);
                this.memoryCache.set(key, { value, expiry: expiry(Date.now()) });
            } else if (typeof Deno !== 'undefined') {
                const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, '_');
                const filePath = `${this.baseDir}/${safeKey}.bin`;
                const tempPath = `${filePath}.tmp`;
                const dir = filePath.substring(0, filePath.lastIndexOf('/'));

                let p: Uint8Array;
                if (value instanceof Uint8Array) {
                    p = value;
                } else if (value instanceof ArrayBuffer) {
                    p = new Uint8Array(value);
                } else {
                    p = this.encode_msg(value);
                }

                // Atomic write via temp file rename to prevent corruption
                await Deno.mkdir(dir, { recursive: true });
                await Deno.writeFile(tempPath, p);
                Deno.renameSync(tempPath, filePath);

                const stats = Deno.statSync(filePath);
                this.indexMap.set(key, { updatedAt: stats.mtime?.getTime() ?? Date.now(), isBinaryFile: true, filePath });

                // Set memory cache hot layer with TTL
                const expiry = Date.now() + (ttlMs || this.defaultMemoryTtlMs);
                this.memoryCache.set(key, { value, expiry });
            } else {
                const fs = CONJURE_LIB_RIFT('fs')
                const path = CONJURE_LIB_RIFT('path')
                const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, '_');
                const filePath = path.join(this.baseDir, `${safeKey}.bin`);
                const tempPath = `${filePath}.tmp`;

                let p: Uint8Array;
                if (value instanceof Uint8Array) {
                    p = value;
                } else if (value instanceof ArrayBuffer) {
                    p = new Uint8Array(value);
                } else {
                    p = this.encode_msg(value);
                }

                // Atomic write via temp file rename to prevent corruption
                fs.writeFileSync(tempPath, p);
                fs.renameSync(tempPath, filePath);

                const stats = fs.statSync(filePath);
                this.indexMap.set(key, { updatedAt: stats.mtimeMs, isBinaryFile: true, filePath });

                // Set memory cache hot layer with TTL
                const expiry = (now: any) => now + (ttlMs || this.defaultMemoryTtlMs);
                this.memoryCache.set(key, { value, expiry: expiry(Date.now()) });
            }
        },
        get: async<T>(key: string): Promise<T | null> => {
            if (typeof Bun !== 'undefined') {
                const fs = CONJURE_LIB_RIFT('fs');
                const now = Date.now();
                const cached = this.memoryCache.get(key);
                if (cached) {
                    if (cached.expiry > now) { return cached.value as T; }
                    this.memoryCache.delete(key);
                }
                const indexEntry = this.indexMap.get(key);
                if (!indexEntry || !indexEntry.filePath) { return null; }

                // Check if file exists using Bun's file API
                const file = Bun.file(indexEntry.filePath);
                const exists = await file.exists();
                if (!exists) { return null; }

                const rawBuffer = await file.arrayBuffer();
                if (rawBuffer.byteLength === 0) return null;

                try {
                    const decoded = this.decode_msg(new Uint8Array(rawBuffer));
                    this.memoryCache.set(key, { value: decoded, expiry: now + this.defaultMemoryTtlMs });
                    return decoded as T;
                } catch {
                    return new Uint8Array(rawBuffer) as unknown as T;
                }
            } else if (typeof Deno !== 'undefined') {
                const now = Date.now();
                const cached = this.memoryCache.get(key);
                if (cached) {
                    if (cached.expiry > now) { return cached.value as T; }
                    this.memoryCache.delete(key);
                }
                const indexEntry = this.indexMap.get(key);
                if (!indexEntry || !indexEntry.filePath) { return null; }

                try {
                    const fileInfo = await Deno.stat(indexEntry.filePath);
                    if (!fileInfo.isFile) { return null; }
                } catch {
                    return null;
                }

                const rawBuffer = await Deno.readFile(indexEntry.filePath);
                if (rawBuffer.length === 0) return null;

                try {
                    const decoded = this.decode_msg(rawBuffer);
                    this.memoryCache.set(key, { value: decoded, expiry: now + this.defaultMemoryTtlMs });
                    return decoded as T;
                } catch {
                    return rawBuffer as unknown as T;
                }
            } else {
                const fs = CONJURE_LIB_RIFT('fs')
                const now = Date.now();
                const cached = this.memoryCache.get(key);
                if (cached) {
                    if (cached.expiry > now) { return cached.value as T; }
                    this.memoryCache.delete(key);
                }
                const indexEntry = this.indexMap.get(key);
                if (!indexEntry || !indexEntry.filePath || !fs.existsSync(indexEntry.filePath)) { return null; }
                const rawBuffer = fs.readFileSync(indexEntry.filePath);// If it's a raw binary array/buffer storage mode, return the Uint8Array directly
                if (rawBuffer.length === 0) return null;
                try {
                    const decoded = this.decode_msg(rawBuffer);
                    this.memoryCache.set(key, { value: decoded, expiry: now + this.defaultMemoryTtlMs });
                    return decoded as T;
                } catch {// Fallback for raw byte buffers if CBOR decode fails
                    return rawBuffer as unknown as T;
                }
            }

        },
        delete: async (key: string): Promise<boolean> => {
            if (typeof Bun !== 'undefined') {
                const indexEntry = this.indexMap.get(key);
                if (indexEntry?.filePath) {
                    const file = Bun.file(indexEntry.filePath);
                    if (await file.exists()) {
                        await file.delete(); // Bun's native delete
                    }
                }
                this.indexMap.delete(key);
                this.memoryCache.delete(key);
                return true;
            } else if (typeof Deno !== 'undefined') {
                const indexEntry = this.indexMap.get(key);
                if (indexEntry?.filePath) {
                    try {
                        await Deno.remove(indexEntry.filePath);
                    } catch {
                        // File doesn't exist or can't be deleted
                    }
                }
                this.indexMap.delete(key);
                this.memoryCache.delete(key);
                return true;
            } else {
                const fs = CONJURE_LIB_RIFT('fs')
                const indexEntry = this.indexMap.get(key);
                if (indexEntry?.filePath && fs.existsSync(indexEntry.filePath)) { fs.unlinkSync(indexEntry.filePath); }
                this.indexMap.delete(key);
                this.memoryCache.delete(key);
                return true;
            }
        },
        getRunningSize: (): number => { return this.indexMap.size; }
    }
    // #endregion */
interface ScopeOptions {
    sl_reg?: any
    ms_reg?: any
    globalKey?: any
}
export interface SauronState {
    get<T>(key: string | symbol, opts?: ScopeOptions): T | undefined
    set<T>(key: string | symbol, value: T | ((prev: T | undefined) => T), opts?: { triggerRender?: boolean } & ScopeOptions): void
    delete(key: string | symbol, opts?: ScopeOptions): boolean
    getByPrefix<T>(prefix: string, opts?: ScopeOptions): { key: string; value: T }[]
    getAll<T = any>(opts?: ScopeOptions): Record<string | symbol, T>
    subscribe<T>(key: string | symbol, listener: (value: T) => void, opts?: ScopeOptions): () => void
    subscribeAll(listener: (key: string | symbol, value: any) => void, opts?: ScopeOptions): () => void
    batch(key: string | symbol, fn: () => void, opts?: ScopeOptions): void
    clear(opts?: ScopeOptions): void
}
export interface SStorageContext<T = any> {
    id: string
    DefaultValue?: T
    Provider?: any

    sl_reg?: string
    ms_reg?: string
    globalKey?: string
}
export interface SStorageState {
    get<T>(key: string, opts?: ScopeOptions): T | undefined
    set<T>(key: string, value: T | ((prev: T | undefined) => T), opts?: { triggerRender?: boolean } & ScopeOptions): void
    delete(key: string, opts?: ScopeOptions): boolean
    getByPrefix<T>(prefix: string, opts?: ScopeOptions): { key: string; value: T }[]
    getAll<T = any>(opts?: ScopeOptions): Record<string, T>
    subscribe<T>(key: string, listener: (value: T) => void, opts?: ScopeOptions): () => void
    subscribeAll(listener: (key: string, value: any) => void, opts?: ScopeOptions): () => void
    batch(key: string, fn: () => void, opts?: ScopeOptions): void
    clear(opts?: ScopeOptions): void
}
export interface SauronRegistry extends SauronState {
    name: string
    destroy(): void
}

export interface SauronContext<T> {
    id: string;
    DefaultValue?: T;
    Provider?: any;
    sl_reg?: string
    ms_reg?: string
    globalKey?: string
}
interface IndexEntry {
    offset?: number;
    length?: number;
    updatedAt: number;
    isBinaryFile?: boolean;
    filePath?: string;
}
interface OptimisticHookState extends HookState {
    previousValue: any
    isPending: boolean
}
type CBORValue = undefined | null | boolean | number | string | Uint8Array | CBORValue[] | { [k: string]: CBORValue }
type db_tt = 'cookie' | 'ss' | 'ls' | 'mem' | 'gt' | 'binary'
export interface HookState {
    value: any
    deps?: any[]
    cleanup?: () => void
}
export interface ComponentInstance {
    id: string
    hooks: Map<string, HookState>
    unmount: Set<() => void>
    render?: () => void
    parent?: ComponentInstance | null
    contextProviders?: Map<string, { value: any; subscribe: (fn: () => void) => () => void }>
}
export interface AsyncState<T = any> {
    value: T | undefined
    pending: boolean
    error: any
    version: number
}
export interface ResourceOptions<T> {
    staleTime?: number
    cacheTime?: number
    initialData?: T
    sl_reg?: any
    ms_reg?: any
    globalKey?: any
}
interface AsyncHookValue<T> extends AsyncState<T> {
    abort?: AbortController
}
interface ResourceEntry<T = any> {
    state: AsyncHookValue<T>
    updatedAt: number
    timeoutId?: any
}
// #endregion




