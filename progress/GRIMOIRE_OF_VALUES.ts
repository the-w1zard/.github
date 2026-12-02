const _gs = <T = A,>(s: A, m?: A, r?: A, k?: A): T | undefined => {
	const g = globalThis as A;
	if (m === undefined && r === undefined && k === undefined) return g[s] as T | undefined;
	return g[r]?.get(m)?.get(s)?.get(k) as T | undefined;
};

export class GRIMOIRE_OF_VALUES<T = A> {
	constructor(root: A = null) {}

	public RTRN_TO_SDR = _gs("RETURN_TO_SENDER_") ?? "RETURN_TO_SENDER_";
	public hc_disptacher = _gs("DISPATCH_ENGINE_") ?? "__DISPATCH_ENGINE__";
	public hc_s_reg = _gs("THE_PArICLE_SMASHER_") ?? "__THE_PArICLE_SMASHER__";

	public MODULE_CACHE = new Map<any, Map<any, Map<any, any>>>();
	public readonly QUEUE_KEY = "staff:sends:offline:queue";
	public pending = new Map<string, {resolve: (v: unknown) => void; reject: (e: Error) => void; timer: ReturnType<typeof setTimeout>}>();

	public _auth_initialized: B = false;
	public messageCount = new Map<string, number>();
	public seen = new Set<S>();

	public wno_s = _gs("wno_s_");
	public wno_k = _gs("wno_k_");
	public STATE_CONTEXT = _gs("STATE_CONTEXT_");
	public r: A = _gs("r_");
	public m: A = _gs("m_");
	public s: A = _gs("s_");
	public k: A = _gs("k_");
	public u = undefined;
	public uuuu = [this.u, this.u, this.u, this.u];
	public UUUU = [this.s, this.m, this.r];
	public uuu = [this.u, this.u, this.u];
	public UUU = [this.s, this.m, this.r];
	public uu = [this.u, this.u];
	public UU = [this.m, this.r];
	public batchDepth = 0;
	public openScopes = new Set<BatchScope>();
	public diry = new Set<FlushCallback>();
	public _flushScheduled = false;
	public _adapter: RuntimeAdapter | null = null;
	public _currentHookState: HookState | null = null;
	public _currentComponent: ComponentInstance | null = null;
	public PRIORITY_ORDER: Priority[] = ["immediate", "user-blocking", "normal", "background", "idle"];
	public GLOBAL_SCOPE = Symbol("global-scope");
	public scopeCursors: Record<Priority, number> = {immediate: 0, "user-blocking": 0, normal: 0, background: 0, idle: 0};
	public currentScope: symbol | string = this.GLOBAL_SCOPE;
	public loopScheduled = false;
	public _subscribers = new Map<string, Set<() => void>>();
	public __subscribers = new Map<string, Map<string, Map<string, Map<SignalKey, Set<(value: A) => void>>>>>();
	public _externalSubscribers = new Map<string, Map<string, Map<string, Map<SignalKey, Set<(value: A) => void>>>>>();

	public _components = new Map<string, ComponentInstance>();
	public _pendingNotifications = new Set<string>();
	public externalSubscribers = new Set<() => void>();

	public IS_WIN = process.platform === "win32";
	public PIPE_PATH = this.IS_WIN ? "\\\\.\\pipe\\sig-bus-perf" : "/tmp/sig-bus-perf.sock";
}
