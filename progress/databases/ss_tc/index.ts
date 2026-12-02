
export const _SS_MEMORY = new Map<string, A>()
export let memoryTimer: ReturnType<typeof setTimeout> | undefined
export let ttl_active = false
export let ttl_minutes = 30

export function touchMemory() {
    if (memoryTimer) clearTimeout(memoryTimer)
    memoryTimer = setTimeout(() => {
        _SS_MEMORY.clear()
        memoryTimer = undefined
    }, ttl_minutes * 60 * 1000)
}
export async function _withLock<T>(key: string, fn: () => T | Promise<T>): Promise<T> {
    if (typeof navigator !== 'undefined' && navigator.locks) {
        return navigator.locks.request('gt_write_' + key, fn) as Promise<T>
    }
    return fn()
}


export function generateId(): string {
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
        const arr = new Uint32Array(1);
        crypto.getRandomValues(arr);
        return arr[0].toString();
    }
    try {
        const { randomBytes } = require('crypto');
        return randomBytes(4).readUInt32BE(0).toString();
    } catch {
        return (Math.floor(Math.random() * 0xFFFFFFFF)).toString();
    }
}
export async function setSS(key: string, value: A) {
    if (typeof window === 'undefined') return;
    const serialized = ser(value);
    await _withLock(key, () => {
        sessionStorage.setItem(key, serialized)
        _SS_MEMORY.set(key, serialized)
    }); return value
}
export function getSS(key: string) {
    if (typeof window === 'undefined') return;
    const raw = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(key) : null
    const v = deser(raw)
    return v
}
