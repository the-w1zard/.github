// #region ██████████████████████████████████ IMPORTS ███████████████████████████████████████████
import * as _ReactModule from "react";
let Bun = null;
if (typeof globalThis.Bun !== 'undefined') {
    Bun = globalThis.Bun;
}
let Deno = null;
if (typeof globalThis.Deno !== 'undefined') {
    Deno = globalThis.Deno;
}
// #endregion
// #region ██████████████████████████████ RXCDB ████████████████████████████████████████
class RXCDB_REACT {
    _React;
    // #region █3██████████████████████████████████████████████████████████████
    // #region █4█ CONSTRUCTOR ███████████████████████████████████████████████
    THE_WIZARD_ROOT_REG = '__THE_WIZARD_REG__';
    SAURON_MASTER_REG = '__SAURON__';
    SAURON_SLAVE_REG = '__STATE__';
    REGISTRIES = globalThis.__sauron_scoped_registries ?? (globalThis.__sauron_scoped_registries = {});
    _channel;
    _localChange = false;
    _sauronIdCounter = 0;
    _sid() { return String(++this._sauronIdCounter); }
    _isReactRenderContext;
    constructor(_React = _ReactModule ?? null) {
        this._React = _React;
        if (typeof BroadcastChannel !== 'undefined') {
            this._channel = new BroadcastChannel('sauron_storage_sync');
            this._channel.onmessage = (e) => {
                if (this._localChange) {
                    this._localChange = false;
                    return;
                }
                const { key, value, storageType, path, domain, options } = e.data;
                if (value !== undefined) {
                    this.memory.set(key, this.ser(value));
                    switch (storageType) {
                        case 'cookie': return this.setCookie(key, value, options);
                        case 'ss': return this.setSessionStorage(key, value);
                        case 'ls': return this.setLocalStorage(key, value);
                        case 'mem': return this.setMemory(key, value);
                        case 'gt': return;
                    }
                }
                else {
                    this.memory.delete(key);
                    switch (storageType) {
                        case 'cookie': return this.deleteCookie(key, path, domain);
                        case 'ss': return this.deleteSessionStorage(key);
                        case 'ls': return this.deleteLocalStorage(key);
                        case 'mem': return this.deleteMemory(key);
                        case 'gt': return;
                    }
                }
            };
        }
        function _isReactRenderContext() {
            if (!_React)
                return false;
            try {
                _React.useState;
                // If useState is callable without throwing, we're in a React render context
                // We probe by checking if the dispatcher is active via a known internal
                const internals = _React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED;
                const dispatcher = internals?.ReactCurrentDispatcher?.current ?? internals?.H;
                return !!dispatcher;
            }
            catch {
                return false;
            }
        }
        this._isReactRenderContext = _isReactRenderContext();
        if (this._React) {
            this.registerAdapter({
                getComponentInstance: () => {
                    // 1. Safely retrieve or initialize this specific fiber's shared storage mapping instance
                    const [instance] = _React.useState(() => this.mountComponent(this._sid()));
                    const [, forceUpdate] = _React.useState(0);
                    // 2. CRITICAL FLUSH: 
                    // If this is the first hook to evaluate within this component's brand new render sweep, 
                    // reset the sequence cursor back to 0 so slot allocations map stably across passes!
                    if (this._currentRenderInstanceCheck !== instance) {
                        this._currentRenderInstanceCheck = instance;
                        this._reactHookCursor = 0;
                    }
                    return {
                        instance,
                        forceUpdate: () => forceUpdate((n) => n + 1)
                    };
                },
                onHookSubscribe: (key, forceUpdate) => {
                    const unsub = this.subscribeToHook(key, forceUpdate);
                    const componentId = key.split(':')[0];
                    const inst = this._components.get(componentId);
                    if (inst)
                        inst.unmount.add(unsub);
                }
            });
        }
    }
    // #endregion
    // #region ███ REACTIVE ████████████████████████████████████████████████████
    _components = new Map();
    _currentHookState = null;
    _subscribers = new Map();
    _pendingNotifications = new Set();
    _flushScheduled = false;
    _currentComponent = null;
    _adapter = null;
    _activeReactComponentInstance = null;
    _reactHookCursor = 0;
    _currentRenderInstanceCheck = null;
    _devRecord = null;
    devRecord(componentId, hookName, sauronId, key, value) {
        this._devRecord?.(componentId, hookName, sauronId, key, value);
    }
    _flushHookNotifications() {
        this._flushScheduled = false;
        const keys = Array.from(this._pendingNotifications);
        this._pendingNotifications.clear();
        for (const k of keys) {
            const [componentId] = k.split(':');
            const component = this._components.get(componentId) ?? this._root;
            const hook = component.hooks.get(k);
            if (!hook || !hook.bindings || hook.bindings.size === 0) {
                // ─── SECURED FALLBACK CHECK ───────────────────────────────────────────
                this._subscribers.get(k)?.forEach(cb => {
                    if (typeof cb === 'function') {
                        cb();
                    }
                });
                // ──────────────────────────────────────────────────────────────────────
                continue;
            }
            for (const binding of hook.bindings) {
                binding.update(binding.node, hook.value);
            }
        }
    }
    _root = {
        id: '__sauron_root__',
        hooks: new Map(),
        unmount: new Set()
    };
    mountComponent(id, renderFn) {
        const instance = {
            id,
            hooks: new Map(),
            unmount: new Set(),
            render: renderFn
        };
        this._components.set(id, instance);
        return instance;
    }
    setCurrentComponent(instance) {
        this._currentComponent = instance;
    }
    unmountComponent(id) {
        const instance = this._components.get(id);
        if (!instance)
            return;
        instance.unmount.forEach(fn => fn());
        instance.hooks.forEach(hook => hook.cleanup?.());
        this._components.delete(id);
    }
    getCurrentComponent() {
        if (this._currentComponent)
            return this._currentComponent;
        return this._root;
    }
    hmrPreserve() {
        const snapshot = new Map();
        this._components.forEach((instance, id) => {
            const hooks = new Map();
            instance.hooks.forEach((state, key) => { hooks.set(key, state.value); });
            snapshot.set(id, hooks);
        });
        return snapshot;
    }
    hmrRestore(snapshot) {
        snapshot.forEach((hooks, id) => {
            const instance = this._components.get(id);
            if (!instance)
                return;
            hooks.forEach((value, key) => {
                const state = instance.hooks.get(key);
                if (state)
                    state.value = value;
            });
        });
    }
    subscribeToHook(key, cb) {
        if (!this._subscribers.has(key))
            this._subscribers.set(key, new Set());
        this._subscribers.get(key).add(cb);
        return () => {
            this._subscribers.get(key)?.delete(cb);
            if (this._subscribers.get(key)?.size === 0)
                this._subscribers.delete(key);
        };
    }
    notifyHook(key) {
        this._pendingNotifications.add(key);
        if (!this._flushScheduled) {
            this._flushScheduled = true;
            queueMicrotask(this._flushHookNotifications);
        }
    }
    beginHookDependencyCapture(hook) {
        this._currentHookState = hook;
    }
    endHookDependencyCapture() {
        this._currentHookState = null;
    }
    registerDOMBinding(node, update) {
        if (!this._currentHookState)
            return;
        if (!this._currentHookState.bindings)
            this._currentHookState.bindings = new Set();
        this._currentHookState.bindings.add({ node, update });
        const anyNode = node;
        if (!anyNode.__sauron_bindings__)
            anyNode.__sauron_bindings__ = new Set();
        anyNode.__sauron_bindings__.add(this._currentHookState);
    }
    registerDOMRef(name, node) {
        if (!this._currentHookState)
            return;
        if (!this._currentHookState.domRefs)
            this._currentHookState.domRefs = new Map();
        this._currentHookState.domRefs.set(name, node);
    }
    getDOMRef(name) {
        if (!this._currentHookState || !this._currentHookState.domRefs)
            return undefined;
        return this._currentHookState.domRefs.get(name);
    }
    registerAdapter(adapter) {
        this._adapter = adapter;
    }
    createHook(hookName, sauronId, initializer, updater) {
        const isReact = this._isReactRenderContext;
        const { instance, forceUpdate } = isReact && this._adapter ? this._adapter.getComponentInstance() : { instance: this.getCurrentComponent(), forceUpdate: undefined };
        const component = instance;
        // ─── THE TARGETED FIX ───────────────────────────────────────────────────────
        // Use sequential indexing when in React so it matches React's rendering slots.
        // Otherwise, use Sauron's default compilation ID string.
        const stableSlotId = isReact ? `seq-${this._reactHookCursor++}` : sauronId;
        const key = `${component.id}:${hookName}:${stableSlotId}`;
        // ────────────────────────────────────────────────────────────────────────────
        if (!this._components.has(component.id)) {
            this._components.set(component.id, component);
        }
        if (!component.hooks.has(key)) {
            const state = initializer();
            component.hooks.set(key, state);
            if (component.render) {
                const unsub = this.subscribeToHook(key, () => component.render?.());
                component.unmount.add(unsub);
            }
        }
        if (this._adapter) {
            this._adapter.onHookSubscribe(key, forceUpdate);
        }
        const notify = (k) => {
            if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
                const state = component.hooks.get(k);
                this.devRecord(component.id, hookName, stableSlotId, k, state?.value);
            }
            this.notifyHook(k);
        };
        const hookState = component.hooks.get(key);
        this.beginHookDependencyCapture(hookState);
        try {
            return updater(hookState, key, notify);
        }
        finally {
            this.endHookDependencyCapture();
        }
    }
    registerDevRecorder(fn) {
        this._devRecord = fn;
    }
    // #endregion
    // #region ███ PRIVATE █████████████████████████████████████████████████████
    memory = new Map();
    mem = new Map();
    ser(value) {
        if (value instanceof Map) {
            return JSON.stringify({ __type: 'Map', value: Array.from(value.entries()).map(([key, val]) => [this.ser(key), this.ser(val)]) });
        }
        if (value instanceof Set) {
            return JSON.stringify({ __type: 'Set', value: Array.from(value.values()).map(value => this.ser(value)) });
        }
        if (typeof value === 'string')
            return value;
        return JSON.stringify(value);
    }
    deser(raw) {
        if (raw === null)
            return null;
        try {
            const parsed = JSON.parse(raw);
            if (parsed?.__type === 'Map') {
                return new Map(parsed.value.map(([key, value]) => [this.deser(key), this.deser(value)]));
            }
            if (parsed?.__type === 'Set') {
                return new Set(parsed.value.map((value) => this.deser(value)));
            }
            return parsed;
        }
        catch {
            return raw;
        }
    }
    _broadcast(key, value, storageType, fn, path, domain, options) {
        this._localChange = true;
        this._channel?.postMessage({ key, value, storageType, fn, path, domain, options });
    }
    // #endregion
    // #region ███ MEMORY ██████████████████████████████████████████████████████
    getMemory(key) {
        const v = this.mem.get(key);
        return v === undefined ? null : this.deser(v);
    }
    async getManyMemory(keys) {
        const out = {};
        for (const k of keys) {
            const v = await this.getMemory(k);
            if (v !== null && v !== undefined)
                out[k] = v;
        }
        return out;
    }
    setMemory(key, value) {
        this.mem.set(key, this.ser(value));
        this._broadcast(key, this.ser(value), 'mem', 'set');
    }
    async setManyMemory(entries) { for (const [k, v] of Object.entries(entries)) {
        await this.setMemory(k, v);
    } }
    async deleteMemory(key) {
        this.mem.delete(key);
        this._broadcast(key, '', 'mem', 'delete');
    }
    async deleteManyMemory(keys) {
        for (const k of keys) {
            await this.deleteMemory(k);
        }
    }
    // #endregion
    // #region ███ SESSION STORAGE ████████████████████████████████████████████
    getSessionStorage(key) {
        if (this.memory.has(key)) {
            return this.deser(this.memory.get(key));
        }
        const raw = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(key) : null;
        const v = this.deser(raw);
        if (raw !== null)
            this.memory.set(key, raw);
        return v;
    }
    async getManySessionStorage(keys) {
        const result = {};
        for (const key of keys) {
            result[key] = await this.getSessionStorage(key);
        }
        return result;
    }
    setSessionStorage(key, value) {
        const serialized = this.ser(value);
        if (typeof sessionStorage !== 'undefined') {
            sessionStorage.setItem(key, serialized);
        }
        this.memory.set(key, serialized);
        this._broadcast(key, serialized, 'ss', 'set');
    }
    async setManySessionStorage(entries) {
        for (const [key, value] of Object.entries(entries)) {
            await this.setSessionStorage(key, value);
        }
    }
    deleteSessionStorage(key) {
        if (typeof sessionStorage !== 'undefined') {
            sessionStorage.removeItem(key);
        }
        this.memory.delete(key);
        this._broadcast(key, '', 'ss', 'delete');
    }
    async deleteManySessionStorage(keys) {
        for (const k of keys) {
            await this.deleteSessionStorage(k);
        }
    }
    // #endregion
    // #region ███ LOCAL STORAGE ███████████████████████████████████████████████
    getLocalStorage(key) {
        if (this.memory.has(key)) {
            return this.deser(this.memory.get(key));
        }
        const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
        const v = this.deser(raw);
        if (raw !== null)
            this.memory.set(key, raw);
        return v;
    }
    async getManyLocalStorage(keys) {
        const result = {};
        for (const key of keys) {
            result[key] = await this.getLocalStorage(key);
        }
        return result;
    }
    setLocalStorage(key, value) {
        const serialized = this.ser(value);
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem(key, serialized);
        }
        this.memory.set(key, serialized);
        this._broadcast(key, serialized, 'ls', 'set');
    }
    async setManyLocalStorage(entries) {
        for (const [key, value] of Object.entries(entries)) {
            await this.setLocalStorage(key, value);
        }
    }
    deleteLocalStorage(key) {
        if (typeof localStorage !== 'undefined') {
            localStorage.removeItem(key);
        }
        this.memory.delete(key);
        this._broadcast(key, '', 'ls', 'delete');
    }
    async deleteManyLocalStorage(keys) {
        for (const k of keys) {
            await this.deleteLocalStorage(k);
        }
    }
    // #endregion
    // #region ███ COOKIES ██████████████████████████████████████████████████████
    getCookieRaw(key) {
        if (typeof document === 'undefined')
            return null;
        const cookies = document.cookie.split(';');
        for (const cookie of cookies) {
            const [name, value] = cookie.trim().split('=');
            if (name === key)
                return decodeURIComponent(value);
        }
        return null;
    }
    setCookieRaw(key, value, options) {
        if (typeof document === 'undefined')
            return;
        let cookie = `${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
        if (options?.maxAge !== undefined)
            cookie += `; Max-Age=${options.maxAge}`;
        if (options?.path)
            cookie += `; Path=${options.path}`;
        if (options?.domain)
            cookie += `; Domain=${options.domain}`;
        if (options?.secure)
            cookie += '; Secure';
        if (options?.httpOnly)
            cookie += '; HttpOnly';
        if (options?.sameSite)
            cookie += `; SameSite=${options.sameSite.charAt(0).toUpperCase() + options.sameSite.slice(1)}`;
        document.cookie = cookie;
    }
    getCookie(key) {
        if (this.memory.has(key)) {
            return this.deser(this.memory.get(key));
        }
        const raw = this.getCookieRaw(key);
        const v = this.deser(raw);
        if (raw !== null)
            this.memory.set(key, raw);
        return v;
    }
    async getManyCookie(keys) {
        const result = {};
        for (const key of keys) {
            result[key] = await this.getCookie(key);
        }
        return result;
    }
    setCookie(key, value, options) {
        const serialized = this.ser(value);
        this.setCookieRaw(key, serialized, options);
        this.memory.set(key, serialized);
        this._broadcast(key, serialized, 'cookie', 'set', undefined, undefined, options);
    }
    async setManyCookie(entries, options) {
        for (const [key, value] of Object.entries(entries)) {
            this.setCookie(key, value, options);
        }
    }
    deleteCookie(key, path, domain) {
        this.setCookieRaw(key, '', {
            maxAge: 0,
            path: path || '/',
            domain,
        });
        this.memory.delete(key);
        this._broadcast(key, '', 'cookie', 'delete', path, domain);
    }
    async deleteManyCookie(keys) {
        for (const k of keys) {
            this.deleteCookie(k);
        }
    }
    // #endregion
    // #region ███ GT ███████████████████████████████████████████████████████████
    setGT(label, value) {
        if (!label)
            return;
        globalThis[`${label}`] = value;
    }
    async setManyGT(entries) {
        for (const [k, v] of Object.entries(entries)) {
            this.setGT(k, v);
        }
    }
    async getGT(label) {
        if (!label)
            return undefined;
        const v = await globalThis[`${label}`];
        return v;
    }
    async getManyGT(keys) {
        const out = {};
        for (const k of keys) {
            const v = await this.getGT(k);
            if (v !== null && v !== undefined)
                out[k] = v;
        }
        return out;
    }
    deleteGT(label) {
        if (!label)
            return;
        delete globalThis[label];
    }
    async deleteManyGT(keys) {
        for (const k of keys)
            this.deleteGT(k);
    }
    // #endregion
    // #region ███ SAURON ███████████████████████████████████████████████████████
    getAllSauron(opts) { return this.state.getAll(opts); }
    setSauron(label, value, triggerRender = true, sl_reg, ms_reg, globalKey) {
        if (!label)
            return;
        this.state.set(label, value, { triggerRender, sl_reg, ms_reg, globalKey });
    }
    getSauron(label, sl_reg, ms_reg, globalKey) {
        if (!label)
            return undefined;
        return this.state.get(label, { sl_reg, ms_reg, globalKey });
    }
    subSauron(label, fn, sl_reg, ms_reg, globalKey) {
        if (!label || !fn)
            return () => { };
        return this.state.subscribe(label, fn, { sl_reg, ms_reg, globalKey });
    }
    deleteSauron(label, sl_reg, ms_reg, globalKey) {
        if (!label)
            return false;
        return this.state.delete(label, { sl_reg, ms_reg, globalKey });
    }
    subAllSauron(fn, sl_reg, ms_reg, globalKey) {
        if (!fn)
            return () => { };
        return this.state.subscribeAll(fn, { sl_reg, ms_reg, globalKey });
    }
    useSauron(label, __sauron_id__ = this._sid()) {
        let _key;
        return this.createHook('useSauron', __sauron_id__, () => {
            const hookState = { value: this.getSauron(label) };
            hookState.cleanup = this.state.subscribe(label, (v) => {
                hookState.value = v;
                this.notifyHook(_key);
            });
            return hookState;
        }, (hookState, key) => {
            _key = key;
            const setValue = (v) => this.setSauron(label, v);
            return [hookState.value, setValue];
        });
    }
    useSauronSelector(label, selector, __sauron_id__ = this._sid()) {
        let _key;
        return this.createHook('useSauronSelector', __sauron_id__, () => {
            const hookState = {
                value: selector(this.getSauron(label))
            };
            hookState.cleanup = this.state.subscribe(label, (v) => {
                const next = selector(v);
                if (next !== hookState.value) {
                    hookState.value = next;
                    this.notifyHook(_key);
                }
            });
            return hookState;
        }, (hookState, key) => {
            _key = key;
            return [hookState.value];
        });
    }
    useSauronOptimistic(label, __sauron_id__ = this._sid()) {
        let _key;
        return this.createHook('useSauronOptimistic', __sauron_id__, () => {
            const s = {
                value: this.getSauron(label),
                previousValue: undefined,
                isPending: false
            };
            s.cleanup = this.state.subscribe(label, (v) => {
                s.value = v;
                s.isPending = false;
                this.notifyHook(_key);
            });
            return s;
        }, (hookState, key) => {
            _key = key;
            const s = hookState;
            const setOptimistic = (v) => {
                s.previousValue = s.value;
                s.value = v;
                s.isPending = true;
                this.setSauron(label, v);
            };
            const revert = () => {
                if (s.previousValue !== undefined) {
                    s.value = s.previousValue;
                    s.isPending = false;
                    this.setSauron(label, s.previousValue);
                }
            };
            return [s.value, setOptimistic, revert, () => s.isPending];
        });
    }
    useSauronMulti(labels, __sauron_id__ = this._sid()) {
        let _key;
        return this.createHook('useSauronMulti', __sauron_id__, () => {
            const hookState = {
                value: labels.reduce((acc, label) => {
                    acc[label] = this.getSauron(label);
                    return acc;
                }, {})
            };
            const unsubs = labels.map(label => this.state.subscribe(label, (v) => {
                hookState.value = { ...hookState.value, [label]: v };
                this.notifyHook(_key);
            }));
            hookState.cleanup = () => unsubs.forEach(u => u());
            return hookState;
        }, (hookState, key) => {
            _key = key;
            return [hookState.value, (label, value) => this.setSauron(label, value)];
        });
    }
    createSauronContext(defaultValue, name = `sauron_ctx_${Math.random().toString(36).substring(2, 9)}`, component_scope = this.SAURON_SLAVE_REG, group_scope = this.SAURON_MASTER_REG, umbrella_scope = this.THE_WIZARD_ROOT_REG) {
        return {
            id: name, // key, now globally accessible without props drilling or importing or exporting if a user defined name is provided 
            DefaultValue: defaultValue, // value
            sl_reg: component_scope, // 'component' or 'instance' defined scope
            ms_reg: group_scope, // 'group' or 'category' defined scope
            globalKey: umbrella_scope, // 'app'  or 'umbrella' defined scope
        };
    }
    useSauronContext(context) {
        return this.createHook("useSauronContext", context.id, () => {
            const value = this.state.get(context.id, { sl_reg: context.sl_reg, ms_reg: context.ms_reg, globalKey: context.globalKey, });
            return {
                value: value === undefined ? context.DefaultValue : value,
                ref: context,
            };
        }, (hookState, key, notify) => {
            if (!hookState.cleanup) {
                hookState.cleanup = this.state.subscribe(context.id, value => {
                    hookState.value = value;
                    notify(key);
                }, { sl_reg: context.sl_reg, ms_reg: context.ms_reg, globalKey: context.globalKey, });
            }
            const value = this.state.get(context.id, { sl_reg: context.sl_reg, ms_reg: context.ms_reg, globalKey: context.globalKey, });
            if (value !== undefined) {
                hookState.value = value;
            }
            return hookState.value === undefined ? context.DefaultValue : hookState.value;
        });
    }
    // #endregion
    // #region ███ SS CONTEXT ███████████████████████████████████████████████████
    createSSContext(defaultValue, name = `sstorage_ctx_${this._sid}`, component_scope = 'SSTORAGE_STATE', group_scope = 'SSTORAGE_CONTEXTS', umbrella_scope = 'THE_WIZARD') {
        return {
            id: name,
            DefaultValue: defaultValue,
            sl_reg: component_scope,
            ms_reg: group_scope,
            globalKey: umbrella_scope,
        };
    }
    useSSContext(context) {
        return this.createHook("useSauronContext", context.id, () => {
            const value = this.session_state.get(context.id, {
                sl_reg: context.sl_reg,
                ms_reg: context.ms_reg,
                globalKey: context.globalKey,
            });
            return {
                value: value === undefined ? context.DefaultValue : value,
                ref: context,
            };
        }, (hookState, key, notify) => {
            if (!hookState.cleanup) {
                hookState.cleanup = this.session_state.subscribe(context.id, value => {
                    hookState.value = value;
                    notify(key);
                }, {
                    sl_reg: context.sl_reg,
                    ms_reg: context.ms_reg,
                    globalKey: context.globalKey,
                });
            }
            const value = this.session_state.get(context.id, {
                sl_reg: context.sl_reg,
                ms_reg: context.ms_reg,
                globalKey: context.globalKey,
            });
            if (value !== undefined) {
                hookState.value = value;
            }
            return hookState.value === undefined
                ? context.DefaultValue
                : hookState.value;
        });
    }
    // #endregion
    // #region ███ SESSION STORE ████████████████████████████████████████████████
    getNestedSSStoreMap(sl_reg = this.SAURON_SLAVE_REG, ms_reg = this.SAURON_MASTER_REG, globalKey = this.THE_WIZARD_ROOT_REG) {
        let root = this.get(globalKey, 'ss');
        if (!root) {
            root = new Map();
            this.set(globalKey, root);
        }
        let masterMap = root.get(ms_reg);
        if (!masterMap) {
            masterMap = new Map();
            root.set(ms_reg, masterMap);
        }
        let slaveMap = masterMap.get(sl_reg);
        if (!slaveMap) {
            slaveMap = new Map();
            masterMap.set(sl_reg, slaveMap);
        }
        return slaveMap;
    }
    session_store = {
        get: (key, opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const _state = this.getNestedSSStoreMap(sl_reg, ms_reg, globalKey);
            const _persistent = this.getNestedSSStoreMap(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey);
            const _persistKeys = this.getNestedSSStoreMap(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey);
            if (_state.has(key))
                return _state.get(key);
            if (_persistKeys.has(key) && _persistent.has(key)) {
                const v = _persistent.get(key);
                _state.set(key, v);
                return v;
            }
            return undefined;
        },
        set: (key, value, opts = { triggerRender: true }) => {
            const { triggerRender = true, sl_reg, ms_reg, globalKey } = opts;
            const _state = this.getNestedSSStoreMap(sl_reg, ms_reg, globalKey);
            const _persistent = this.getNestedSSStoreMap(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey);
            const _persistKeys = this.getNestedSSStoreMap(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey);
            const _listeners = this.getNestedSSStoreMap(sl_reg ? `${sl_reg}_LISTENERS` : undefined, ms_reg, globalKey);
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
        subscribe: (key, listener, opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const _listeners = this.getNestedSSStoreMap(sl_reg ? `${sl_reg}_LISTENERS` : undefined, ms_reg, globalKey);
            if (!_listeners.has(key))
                _listeners.set(key, new Set());
            _listeners.get(key).add(listener);
            return () => {
                _listeners.get(key)?.delete(listener);
                if (_listeners.get(key)?.size === 0)
                    _listeners.delete(key);
            };
        },
        delete: (key, opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const _state = this.getNestedSSStoreMap(sl_reg, ms_reg, globalKey);
            const _persistent = this.getNestedSSStoreMap(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey);
            const _persistKeys = this.getNestedSSStoreMap(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey);
            const _listeners = this.getNestedSSStoreMap(sl_reg ? `${sl_reg}_LISTENERS` : undefined, ms_reg, globalKey);
            const existed = _state.delete(key);
            if (_persistKeys.has(key)) {
                _persistKeys.delete(key);
                _persistent.delete(key);
            }
            _listeners.get(key)?.forEach(l => l(undefined));
            _listeners.delete(key);
            return existed;
        },
        entries: (opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const _state = this.getNestedSSStoreMap(sl_reg, ms_reg, globalKey);
            return Array.from(_state.entries());
        },
        persist: (key, opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const _persistKeys = this.getNestedSSStoreMap(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey);
            _persistKeys.add(key);
        },
        unpersist: (key, opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const _persistent = this.getNestedSSStoreMap(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey);
            const _persistKeys = this.getNestedSSStoreMap(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey);
            _persistKeys.delete(key);
            _persistent.delete(key);
        },
        has: (key, opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const _state = this.getNestedSSStoreMap(sl_reg, ms_reg, globalKey);
            const _persistent = this.getNestedSSStoreMap(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey);
            const _persistKeys = this.getNestedSSStoreMap(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey);
            return _state.has(key) || (_persistKeys.has(key) && _persistent.has(key));
        },
        clear: (opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const _state = this.getNestedSSStoreMap(sl_reg, ms_reg, globalKey);
            const _listeners = this.getNestedSSStoreMap(sl_reg ? `${sl_reg}_LISTENERS` : undefined, ms_reg, globalKey);
            _state.clear();
            _listeners.clear();
        },
        clearPersistent: (opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const _persistent = this.getNestedSSStoreMap(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey);
            const _persistKeys = this.getNestedSSStoreMap(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey);
            _persistent.clear();
            _persistKeys.clear();
        }
    };
    // #endregion
    // #region ███ SESSION STATE ████████████████████████████████████████████████
    getScopedSSStateMetadata(sl_reg = this.SAURON_SLAVE_REG, ms_reg = this.SAURON_MASTER_REG, globalKey = this.THE_WIZARD_ROOT_REG) {
        let root = this.get(globalKey);
        if (!root) {
            root = new Map();
            this.set(globalKey, root);
        }
        let masterMap = root.get(ms_reg);
        if (!masterMap) {
            masterMap = new Map();
            root.set(ms_reg, masterMap);
            this.set(globalKey, root);
        }
        let metaMap = masterMap.get(`${sl_reg}_META`);
        if (!metaMap) {
            metaMap = {
                _batches: new Set(),
                _batchQueue: new Map(),
                _batchOpts: new Map(),
                _globalListeners: new Set(),
                _waiters: new Map()
            };
            masterMap.set(`${sl_reg}_META`, metaMap);
            this.set(globalKey, root);
        }
        return metaMap;
    }
    session_state = {
        get: (key, opts = {}) => { return this.session_store.get(key, opts); },
        set: (key, value, opts = {}) => {
            const { sl_reg, ms_reg, globalKey, triggerRender = true } = opts;
            const meta = this.getScopedSSStateMetadata(sl_reg, ms_reg, globalKey);
            if (meta._batches.has(key)) {
                const prev = this.session_store.get(key, opts);
                const next = typeof value === 'function' ? value(prev) : value;
                meta._batchQueue.set(key, next);
                meta._batchOpts.set(key, { triggerRender });
                return;
            }
            this.session_store.set(key, value, { triggerRender, sl_reg, ms_reg, globalKey });
            // Broadcast to scoped global subscribers
            const finalVal = this.session_store.get(key, opts);
            for (const listener of meta._globalListeners) {
                try {
                    listener(key, finalVal);
                }
                catch (err) {
                    console.error(`[Sauron Global Listener Error]:`, err);
                }
            }
        },
        delete: (key, opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const meta = this.getScopedSSStateMetadata(sl_reg, ms_reg, globalKey);
            meta._batchQueue.delete(key);
            meta._batchOpts.delete(key);
            const deleted = this.session_store.delete(key, opts);
            if (deleted) {
                for (const listener of meta._globalListeners) {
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
        getByPrefix: (prefix, opts = {}) => {
            return this.session_store.entries(opts)
                .filter(([key]) => typeof key === 'string' && key.startsWith(prefix))
                .map(([key, value]) => ({ key: key, value }));
        },
        getAll: (opts = {}) => {
            const result = {};
            for (const [key, value] of this.session_store.entries(opts)) {
                result[key] = value;
            }
            return result;
        },
        subscribe: (key, listener, opts = {}) => {
            return this.session_store.subscribe(key, listener, opts);
        },
        subscribeAll: (listener, opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const meta = this.getScopedSSStateMetadata(sl_reg, ms_reg, globalKey);
            meta._globalListeners.add(listener);
            return () => {
                meta._globalListeners.delete(listener);
            };
        },
        batch: (key, fn, opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const meta = this.getScopedSSStateMetadata(sl_reg, ms_reg, globalKey);
            meta._batches.add(key);
            try {
                fn();
                if (meta._batchQueue.has(key)) {
                    const value = meta._batchQueue.get(key);
                    const batchOpts = meta._batchOpts.get(key) ?? {};
                    meta._batchQueue.delete(key);
                    meta._batchOpts.delete(key);
                    this.session_store.set(key, value, { ...batchOpts, sl_reg, ms_reg, globalKey });
                }
            }
            finally {
                meta._batches.delete(key);
            }
        },
        clear: (opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const meta = this.getScopedSSStateMetadata(sl_reg, ms_reg, globalKey);
            this.session_store.clear(opts);
            meta._batches.clear();
            meta._batchQueue.clear();
            meta._batchOpts.clear();
            meta._globalListeners.clear();
        }
    };
    publishSSC(key, value, opts) { this.session_state.set(key, value, opts); }
    subscribeSSC(key, listener, opts) { return this.session_state.subscribe(key, listener, opts); }
    getAllSSC(opts) { return this.session_state.getAll(opts); }
    setSSC(label, value, triggerRender = true, sl_reg, ms_reg, globalKey) {
        if (!label)
            return;
        this.session_state.set(label, value, { triggerRender, sl_reg, ms_reg, globalKey });
    }
    getSSC(label, sl_reg, ms_reg, globalKey) {
        if (!label)
            return undefined;
        return this.session_state.get(label, { sl_reg, ms_reg, globalKey });
    }
    subSSC(label, fn, sl_reg, ms_reg, globalKey) {
        if (!label || !fn)
            return () => { };
        return this.session_state.subscribe(label, fn, { sl_reg, ms_reg, globalKey });
    }
    deleteSSC(label, sl_reg, ms_reg, globalKey) {
        if (!label)
            return false;
        return this.session_state.delete(label, { sl_reg, ms_reg, globalKey });
    }
    subAllSSC(fn, sl_reg, ms_reg, globalKey) {
        if (!fn)
            return () => { };
        return this.session_state.subscribeAll(fn, { sl_reg, ms_reg, globalKey });
    }
    // #endregion
    // #region ███ STORE ████████████████████████████████████████████████████████
    getNestedStoreMap(sl_reg = this.SAURON_SLAVE_REG, ms_reg = this.SAURON_MASTER_REG, globalKey = this.THE_WIZARD_ROOT_REG) {
        let root = globalThis[globalKey];
        if (!root) {
            root = new Map();
            ;
            globalThis[globalKey] = root;
        }
        let masterMap = root.get(ms_reg);
        if (!masterMap) {
            masterMap = new Map();
            root.set(ms_reg, masterMap);
        }
        let slaveMap = masterMap.get(sl_reg);
        if (!slaveMap) {
            slaveMap = new Map();
            masterMap.set(sl_reg, slaveMap);
        }
        return slaveMap;
    }
    store = {
        get: (key, opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const _state = this.getNestedStoreMap(sl_reg, ms_reg, globalKey);
            const _persistent = this.getNestedStoreMap(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey);
            const _persistKeys = this.getNestedStoreMap(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey);
            if (_state.has(key))
                return _state.get(key);
            if (_persistKeys.has(key) && _persistent.has(key)) {
                const v = _persistent.get(key);
                _state.set(key, v);
                return v;
            }
            return undefined;
        },
        set: (key, value, opts = { triggerRender: true }) => {
            const { triggerRender = true, sl_reg, ms_reg, globalKey } = opts;
            const _state = this.getNestedStoreMap(sl_reg, ms_reg, globalKey);
            const _persistent = this.getNestedStoreMap(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey);
            const _persistKeys = this.getNestedStoreMap(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey);
            const _listeners = this.getNestedStoreMap(sl_reg ? `${sl_reg}_LISTENERS` : undefined, ms_reg, globalKey);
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
        subscribe: (key, listener, opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const _listeners = this.getNestedStoreMap(sl_reg ? `${sl_reg}_LISTENERS` : undefined, ms_reg, globalKey);
            if (!_listeners.has(key))
                _listeners.set(key, new Set());
            _listeners.get(key).add(listener);
            return () => {
                _listeners.get(key)?.delete(listener);
                if (_listeners.get(key)?.size === 0)
                    _listeners.delete(key);
            };
        },
        delete: (key, opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const _state = this.getNestedStoreMap(sl_reg, ms_reg, globalKey);
            const _persistent = this.getNestedStoreMap(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey);
            const _persistKeys = this.getNestedStoreMap(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey);
            const _listeners = this.getNestedStoreMap(sl_reg ? `${sl_reg}_LISTENERS` : undefined, ms_reg, globalKey);
            const existed = _state.delete(key);
            if (_persistKeys.has(key)) {
                _persistKeys.delete(key);
                _persistent.delete(key);
            }
            _listeners.get(key)?.forEach(l => l(undefined));
            _listeners.delete(key);
            return existed;
        },
        entries: (opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const _state = this.getNestedStoreMap(sl_reg, ms_reg, globalKey);
            return Array.from(_state.entries());
        },
        persist: (key, opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const _persistKeys = this.getNestedStoreMap(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey);
            _persistKeys.add(key);
        },
        unpersist: (key, opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const _persistent = this.getNestedStoreMap(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey);
            const _persistKeys = this.getNestedStoreMap(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey);
            _persistKeys.delete(key);
            _persistent.delete(key);
        },
        has: (key, opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const _state = this.getNestedStoreMap(sl_reg, ms_reg, globalKey);
            const _persistent = this.getNestedStoreMap(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey);
            const _persistKeys = this.getNestedStoreMap(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey);
            return _state.has(key) || (_persistKeys.has(key) && _persistent.has(key));
        },
        clear: (opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const _state = this.getNestedStoreMap(sl_reg, ms_reg, globalKey);
            const _listeners = this.getNestedStoreMap(sl_reg ? `${sl_reg}_LISTENERS` : undefined, ms_reg, globalKey);
            _state.clear();
            _listeners.clear();
        },
        clearPersistent: (opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const _persistent = this.getNestedStoreMap(sl_reg ? `${sl_reg}_PERSISTENT` : undefined, ms_reg, globalKey);
            const _persistKeys = this.getNestedStoreMap(sl_reg ? `${sl_reg}_PERSIST_KEYS` : undefined, ms_reg, globalKey);
            _persistent.clear();
            _persistKeys.clear();
        }
    };
    // #endregion
    // #region ███ STATE ████████████████████████████████████████████████████████
    getScopedStateMetadata(sl_reg = this.SAURON_SLAVE_REG, ms_reg = this.SAURON_MASTER_REG, globalKey = this.THE_WIZARD_ROOT_REG) {
        let root = globalThis[globalKey];
        if (!root) {
            root = new Map();
            globalThis[globalKey] = root;
        }
        let masterMap = root.get(ms_reg);
        if (!masterMap) {
            masterMap = new Map();
            root.set(ms_reg, masterMap);
        }
        let metaMap = masterMap.get(`${sl_reg}_META`);
        if (!metaMap) {
            metaMap = {
                _batches: new Set(),
                _batchQueue: new Map(),
                _batchOpts: new Map(),
                _globalListeners: new Set()
            };
            masterMap.set(`${sl_reg}_META`, metaMap);
        }
        return metaMap;
    }
    state = {
        get: (key, opts = {}) => { return this.store.get(key, opts); },
        set: (key, value, opts = {}) => {
            const { sl_reg, ms_reg, globalKey, triggerRender = true } = opts;
            const meta = this.getScopedStateMetadata(sl_reg, ms_reg, globalKey);
            if (meta._batches.has(key)) {
                const prev = this.store.get(key, opts);
                const next = typeof value === 'function' ? value(prev) : value;
                meta._batchQueue.set(key, next);
                meta._batchOpts.set(key, { triggerRender });
                return;
            }
            ;
            this.store.set(key, value, { triggerRender, sl_reg, ms_reg, globalKey });
            const finalVal = this.store.get(key, opts);
            const waiters = meta._waiters?.get(key);
            if (waiters) {
                for (const resolveFn of waiters) {
                    try {
                        resolveFn(finalVal);
                    }
                    catch (err) {
                        console.error(`[Sauron Waiter Error]:`, err);
                    }
                }
                ;
                meta._waiters.delete(key);
            }
            ;
            for (const listener of meta._globalListeners) { // Broadcast to scoped global subscribers
                try {
                    listener(key, finalVal);
                }
                catch (err) {
                    console.error(`[Sauron Global Listener Error]:`, err);
                }
            }
        },
        delete: (key, opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const meta = this.getScopedStateMetadata(sl_reg, ms_reg, globalKey);
            meta._batchQueue.delete(key);
            meta._batchOpts.delete(key);
            const deleted = this.store.delete(key, opts);
            if (deleted) {
                for (const listener of meta._globalListeners) {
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
        getByPrefix: (prefix, opts = {}) => {
            return this.store.entries(opts)
                .filter(([key]) => typeof key === 'string' && key.startsWith(prefix))
                .map(([key, value]) => ({ key: key, value }));
        },
        getAll: (opts = {}) => {
            const result = {};
            for (const [key, value] of this.store.entries(opts)) {
                result[key] = value;
            }
            return result;
        },
        subscribe: (key, listener, opts = {}) => {
            return this.store.subscribe(key, listener, opts);
        },
        subscribeAll: (listener, opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const meta = this.getScopedStateMetadata(sl_reg, ms_reg, globalKey);
            meta._globalListeners.add(listener);
            return () => {
                meta._globalListeners.delete(listener);
            };
        },
        batch: (key, fn, opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const meta = this.getScopedStateMetadata(sl_reg, ms_reg, globalKey);
            meta._batches.add(key);
            try {
                fn();
                if (meta._batchQueue.has(key)) {
                    const value = meta._batchQueue.get(key);
                    const batchOpts = meta._batchOpts.get(key) ?? {};
                    meta._batchQueue.delete(key);
                    meta._batchOpts.delete(key);
                    this.store.set(key, value, { ...batchOpts, sl_reg, ms_reg, globalKey });
                }
            }
            finally {
                meta._batches.delete(key);
            }
        },
        clear: (opts = {}) => {
            const { sl_reg, ms_reg, globalKey } = opts;
            const meta = this.getScopedStateMetadata(sl_reg, ms_reg, globalKey);
            this.store.clear(opts);
            meta._batches.clear();
            meta._batchQueue.clear();
            meta._batchOpts.clear();
            meta._globalListeners.clear();
        }
    };
    publish(key, value, opts) { this.state.set(key, value, opts); }
    subscribe(key, listener, opts) { return this.state.subscribe(key, listener, opts); }
    // #endregion
    // #region ███ HYPER FOCUSED GLOBAL REGISTRIES ███████████████████████████
    createScopedReg(name = this._sid()) {
        // Completely isolated store + infra
        const _state = new Map();
        const _listeners = new Map();
        const _batches = new Set();
        const _batchQueue = new Map();
        const _batchOpts = new Map();
        const _globalListeners = new Set();
        const registry = {
            name,
            get(key) { return _state.get(key); },
            set(key, value, opts = {}) {
                if (_batches.has(key)) {
                    const prev = _state.get(key);
                    const next = typeof value === 'function' ? value(prev) : value;
                    _batchQueue.set(key, next);
                    _batchOpts.set(key, opts);
                    return;
                }
                const prev = _state.get(key);
                const next = typeof value === 'function' ? value(prev) : value;
                if (Object.is(prev, next))
                    return;
                _state.set(key, next);
                // Notify key listeners
                const ls = _listeners.get(key);
                if (ls) {
                    for (const fn of ls) {
                        try {
                            fn(next);
                        }
                        catch (err) {
                            console.error(`[Registry ${name} Listener Error]:`, err);
                        }
                    }
                }
                // Notify global listeners
                for (const fn of _globalListeners) {
                    try {
                        fn(key, next);
                    }
                    catch (err) {
                        console.error(`[Registry ${name} Global Listener Error]:`, err);
                    }
                }
            },
            delete(key) {
                _batchQueue.delete(key);
                _batchOpts.delete(key);
                const existed = _state.delete(key);
                if (existed) {
                    for (const fn of _globalListeners) {
                        try {
                            fn(key, undefined);
                        }
                        catch (err) {
                            console.error(`[Registry ${name} Global Listener Error]:`, err);
                        }
                    }
                }
                return existed;
            },
            getByPrefix(prefix) {
                const out = [];
                for (const [k, v] of _state.entries()) {
                    if (typeof k === 'string' && k.startsWith(prefix)) {
                        out.push({ key: k, value: v });
                    }
                }
                return out;
            },
            getAll() {
                const out = {};
                for (const [k, v] of _state.entries())
                    out[k] = v;
                return out;
            },
            subscribe(key, listener) {
                if (!_listeners.has(key))
                    _listeners.set(key, new Set());
                _listeners.get(key).add(listener);
                return () => {
                    const set = _listeners.get(key);
                    if (!set)
                        return;
                    set.delete(listener);
                    if (set.size === 0)
                        _listeners.delete(key);
                };
            },
            subscribeAll(listener) {
                _globalListeners.add(listener);
                return () => _globalListeners.delete(listener);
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
                        registry.set(key, value, opts);
                    }
                }
                finally {
                    _batches.delete(key);
                }
            },
            clear() {
                _state.clear();
                _listeners.clear();
                _batches.clear();
                _batchQueue.clear();
                _batchOpts.clear();
                _globalListeners.clear();
            },
            destroy() { registry.clear(); }
        };
        return registry;
    }
    // #endregion
    // #region ███ SCOPED GLOBAL REGISTRIES ███████████████████████████████████
    createRegistry(name = this._sid()) {
        if (this.REGISTRIES[name])
            return this.REGISTRIES[name];
        const registries = this.REGISTRIES;
        // Completely isolated store + infra
        const _state = new Map();
        const _listeners = new Map();
        const _globalListeners = new Set();
        const _batches = new Set();
        const _batchQueue = new Map();
        const _batchOpts = new Map();
        const api = {
            name,
            get(key) {
                return _state.get(key);
            },
            set(key, value, opts = {}) {
                if (_batches.has(key)) {
                    const prev = _state.get(key);
                    const next = typeof value === 'function' ? value(prev) : value;
                    _batchQueue.set(key, next);
                    _batchOpts.set(key, opts);
                    return;
                }
                const prev = _state.get(key);
                const next = typeof value === 'function' ? value(prev) : value;
                if (Object.is(prev, next))
                    return;
                _state.set(key, next);
                // key listeners
                const ls = _listeners.get(key);
                if (ls)
                    for (const fn of ls)
                        fn(next);
                // global listeners
                for (const fn of _globalListeners)
                    fn(key, next);
            },
            delete(key) {
                _batchQueue.delete(key);
                _batchOpts.delete(key);
                const existed = _state.delete(key);
                if (!existed)
                    return false;
                for (const fn of _globalListeners)
                    fn(key, undefined);
                return true;
            },
            getByPrefix(prefix) {
                const out = [];
                for (const [k, v] of _state.entries()) {
                    if (typeof k === 'string' && k.startsWith(prefix)) {
                        out.push({ key: k, value: v });
                    }
                }
                return out;
            },
            getAll() {
                const out = {};
                for (const [k, v] of _state.entries())
                    out[k] = v;
                return out;
            },
            subscribe(key, listener) {
                if (!_listeners.has(key))
                    _listeners.set(key, new Set());
                _listeners.get(key).add(listener);
                return () => _listeners.get(key).delete(listener);
            },
            subscribeAll(listener) {
                _globalListeners.add(listener);
                return () => _globalListeners.delete(listener);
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
                        api.set(key, value, opts);
                    }
                }
                finally {
                    _batches.delete(key);
                }
            },
            clear() {
                _state.clear();
                _listeners.clear();
                _globalListeners.clear();
                _batches.clear();
                _batchQueue.clear();
                _batchOpts.clear();
            },
            destroy() {
                api.clear();
                delete registries[name];
            }
        };
        this.REGISTRIES[name] = api;
        return api;
    }
    getRegistry(name) { return this.REGISTRIES[name]; }
    getAllRegistries() { return this.REGISTRIES; }
    getGR(label, registry) {
        if (!label)
            return undefined;
        return this.state.get(label);
    }
    // #endregion
    // #region ███ API ██████████████████████████████████████████████████████████
    // #region ███ API █████████████████████████████████████ GET ███████████████
    get(key, db_type) {
        switch (db_type) {
            case 'cookie': return this.getCookie(key);
            case 'ls': return this.getLocalStorage(key);
            case 'mem': return this.getMemory(key);
            case 'gt': return this.getGT(key);
            case 'ss': return this.getSessionStorage(key);
            default: return this.getSessionStorage(key);
        }
    }
    // #endregion
    // #region ███ API █████████████████████████████████████ GET MANY ██████████
    async getMany(keys, db_type) {
        switch (db_type) {
            case 'cookie': return await this.getManyCookie(keys);
            case 'ls': return await this.getManyLocalStorage(keys);
            case 'mem': return await this.getManyMemory(keys);
            case 'gt': return await this.getManyGT(keys);
            case 'ss': return await this.getManySessionStorage(keys);
            default: return await this.getManySessionStorage(keys);
        }
    }
    // #endregion
    // #region ███ API █████████████████████████████████████ SET ████████████████
    set(key, value, db_type, options) {
        switch (db_type) {
            case 'cookie': return this.setCookie(key, value, options);
            case 'ls': return this.setLocalStorage(key, value);
            case 'mem': return this.setMemory(key, value);
            case 'gt': return this.setGT(key, value);
            case 'ss': return this.setSessionStorage(key, value);
            default: return this.setSessionStorage(key, value);
        }
    }
    // #endregion
    // #region ███ API █████████████████████████████████████ SET MANY ██████████
    async setMany(entries, db_type, options) {
        switch (db_type) {
            case 'cookie': return this.setManyCookie(entries, options);
            case 'ls': return this.setManyLocalStorage(entries);
            case 'mem': return this.setManyMemory(entries);
            case 'gt': return this.setManyGT(entries);
            case 'ss': return this.setManySessionStorage(entries);
            default: return this.setManySessionStorage(entries);
        }
    }
    // #endregion
    // #region ███ API █████████████████████████████████████ DELETE ████████████
    delete(key, db_type, path, domain) {
        switch (db_type) {
            case 'cookie': return this.deleteCookie(key, path, domain);
            case 'ls': return this.deleteLocalStorage(key);
            case 'mem': return this.deleteMemory(key);
            case 'gt': return this.deleteGT(key);
            case 'ss': return this.deleteSessionStorage(key);
            default: return this.deleteSessionStorage(key);
        }
    }
    // #endregion
    // #region ███ API █████████████████████████████████████ DELETE MANY ███████
    deleteMany(keys, db_type) {
        switch (db_type) {
            case 'cookie': return this.deleteManyCookie(keys);
            case 'ls': return this.deleteManyLocalStorage(keys);
            case 'mem': return this.deleteManyMemory(keys);
            case 'gt': return this.deleteManyGT(keys);
            case 'ss': return this.deleteManySessionStorage(keys);
            default: return this.deleteManySessionStorage(keys);
        }
    }
    // #endregion
    // #endregion // #region ███ ASYNC ████████████████████████████████████████████████████████
    getCacheKey(key, sl_reg = this.SAURON_SLAVE_REG, ms_reg = this.SAURON_MASTER_REG, globalKey = this.THE_WIZARD_ROOT_REG) {
        if (!sl_reg && !ms_reg && !globalKey)
            return String(key);
        return JSON.stringify({ key, sl_reg, ms_reg, globalKey });
    }
    _resourceCache = new Map();
    getResourceEntry(cacheKey) {
        return this._resourceCache.get(cacheKey);
    }
    setResourceEntry(cacheKey, entry) {
        this._resourceCache.set(cacheKey, entry);
    }
    // #endregion
    // #region ███ ASYNC ███████████████████████████████████ USE ASYNC █████████
    useAsync(sauronId, run, deps = []) {
        return this.createHook("useAsync", sauronId, () => ({ value: { value: undefined, pending: false, error: null, version: 0 } }), (hookState, key, notify) => {
            const s = hookState.value;
            const prev = hookState.deps;
            const changed = !prev || prev.length !== deps.length || prev.some((d, i) => d !== deps[i]);
            hookState.deps = deps;
            if (changed) {
                s.abort?.abort();
                const abort = new AbortController();
                s.abort = abort;
                s.pending = true;
                s.error = null;
                s.version++;
                notify(key);
                run(abort.signal)
                    .then(result => {
                    if (abort.signal.aborted)
                        return;
                    s.value = result;
                    s.pending = false;
                    s.error = null;
                    s.version++;
                    notify(key);
                })
                    .catch(err => {
                    if (abort.signal.aborted)
                        return;
                    s.error = err;
                    s.pending = false;
                    s.version++;
                    notify(key);
                });
            }
            return { value: s.value, pending: s.pending, error: s.error, version: s.version };
        });
    }
    // #endregion
    // #region ███ ASYNC ███████████████████████████████████ USE RESOURCE ██████
    useResource(sauronId, key, fetcher, options = {}) {
        const { staleTime = 0, cacheTime = 5 * 60_000, initialData, sl_reg, ms_reg, globalKey } = options;
        const cacheKey = this.getCacheKey(key, sl_reg, ms_reg, globalKey);
        if (!this._resourceCache.has(cacheKey)) {
            this.setResourceEntry(cacheKey, {
                state: { value: initialData, pending: false, error: null, version: 0 },
                updatedAt: 0
            });
        }
        const entry = this.getResourceEntry(cacheKey);
        const now = Date.now();
        const isStale = now - entry.updatedAt > staleTime;
        return this.createHook("useResource", sauronId, () => ({ value: { ...entry.state } }), (hookState, hookKey, notify) => {
            const s = hookState.value;
            const es = entry.state;
            s.value = es.value;
            s.pending = es.pending;
            s.error = es.error;
            s.version = es.version;
            if (!es.pending && (isStale || es.value === undefined)) {
                es.abort?.abort();
                const abort = new AbortController();
                es.abort = abort;
                es.pending = true;
                es.error = null;
                es.version++;
                entry.updatedAt = now;
                s.pending = es.pending;
                s.error = es.error;
                s.version = es.version;
                notify(hookKey);
                fetcher(abort.signal)
                    .then(result => {
                    if (abort.signal.aborted)
                        return;
                    es.value = result;
                    es.pending = false;
                    es.error = null;
                    es.version++;
                    entry.updatedAt = Date.now();
                    s.value = es.value;
                    s.pending = es.pending;
                    s.error = es.error;
                    s.version = es.version;
                    notify(hookKey);
                })
                    .catch(err => {
                    if (abort.signal.aborted)
                        return;
                    es.error = err;
                    es.pending = false;
                    es.version++;
                    entry.updatedAt = Date.now();
                    s.error = es.error;
                    s.pending = es.pending;
                    s.version = es.version;
                    notify(hookKey);
                });
                if (cacheTime > 0) {
                    if (entry.timeoutId)
                        clearTimeout(entry.timeoutId);
                    entry.timeoutId = setTimeout(() => { this._resourceCache.delete(cacheKey); }, cacheTime);
                }
            }
            return { value: s.value, pending: s.pending, error: s.error, version: s.version };
        });
    }
    // #region ███ ASYNC ███████████████████████████████████ USE GLOBAL RESOURCE ██████
    useGlobalResource(sauronId, key, fetcher, options) {
        const { sl_reg, ms_reg, globalKey, ...resourceOpts } = options || {};
        return this.useResource(sauronId, key, async (signal) => {
            const existing = this.state.get(key, { sl_reg, ms_reg, globalKey });
            if (existing !== undefined)
                return existing;
            const result = await fetcher(signal);
            this.state.set(key, result, { triggerRender: true, sl_reg, ms_reg, globalKey });
            return result;
        }, { sl_reg, ms_reg, globalKey, ...resourceOpts });
    }
}
export const ss_react = new RXCDB_REACT();
// #endregion
