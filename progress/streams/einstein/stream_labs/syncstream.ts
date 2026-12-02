export type StreamHandler<T = any, R = any> =
    (value: T, context: StreamContext<T>) => R | Promise<R>;

export interface StreamContext<T = any> {
    sequence?: number;
    streamId?: string;
    route?: string;
    source?: string;
    metadata?: Record<string, any>;
    value: T;
}

export interface SwitchCase<T = any> {
    route: string;
    when: (value: T, context: StreamContext<T>) => boolean | Promise<boolean>;
}

export interface SwitchboardOptions {
    defaultRoute?: string;
    fanOut?: boolean;
}

export interface PlinkoNode<T = any> {
    match: any;
    route: string;
    handler?: StreamHandler<T>;
}

export interface PlinkoOptions {
    defaultRoute?: string;
    fanOut?: boolean;
}

export interface MeshStage<T = any, R = any> {
    id: string;
    process: StreamHandler<T, R>;
}

export interface MeshOptions {
    ordered?: boolean;
    concurrency?: number;
    stopOnError?: boolean;
}

export interface MeshResult {
    stage: string;
    value: any;
}

export interface StreamSubscription {
    unsubscribe(): void;
}

export interface StreamRoute<T = any> {
    route: string;
    subscribe(handler: StreamHandler<T>): StreamSubscription;
}

export interface StreamLabBus {
    sendsub(
        data: any,
        k: string,
        sl?: string,
        ms?: string,
        rt?: string
    ): Promise<any>;

    multisub(
        handler: (data: any) => void | Promise<void>,
        k: string,
        sl?: string,
        ms?: string,
        rt?: string
    ): Promise<() => void>;

    sync(
        chunks: any[],
        k: string,
        sl?: string,
        ms?: string,
        rt?: string,
        onAck?: (seq: number) => void,
        windowSize?: number,
        binary?: boolean
    ): Promise<void>;

    syncSub(
        handler: (chunk: any, seq: number) => Promise<void> | void,
        k: string,
        sl?: string,
        ms?: string,
        rt?: string,
        binary?: boolean
    ): void;
}

export class StreamLab_Einstein {
    public constructor(
        private readonly staff: StreamLabBus
    ) {}

    public switchboard<T = any>(
        cases: SwitchCase<T>[],
        options: SwitchboardOptions = {}
    ) {
        const routes = new Map<string, Set<StreamHandler<T>>>();
        const defaultRoute = options.defaultRoute;

        const route = async (
            value: T,
            context: Partial<StreamContext<T>> = {}
        ): Promise<string[]> => {
            const ctx: StreamContext<T> = {
                ...context,
                value
            };

            const matched: string[] = [];

            for (const rule of cases) {
                if (await rule.when(value, ctx)) {
                    matched.push(rule.route);

                    if (!options.fanOut) {
                        break;
                    }
                }
            }

            if (!matched.length && defaultRoute !== undefined) {
                matched.push(defaultRoute);
            }

            for (const target of matched) {
                const handlers = routes.get(target);

                if (!handlers?.size) {
                    continue;
                }

                for (const handler of handlers) {
                    await handler(value, {
                        ...ctx,
                        route: target
                    });
                }
            }

            return matched;
        };

        const subscribe = (
            target: string,
            handler: StreamHandler<T>
        ): StreamSubscription => {
            let handlers = routes.get(target);

            if (!handlers) {
                handlers = new Set();
                routes.set(target, handlers);
            }

            handlers.add(handler);

            return {
                unsubscribe: () => {
                    handlers?.delete(handler);

                    if (!handlers?.size) {
                        routes.delete(target);
                    }
                }
            };
        };

        return {
            route,
            subscribe,
            routes: () => [...routes.keys()]
        };
    }

    public plinko<T = any>(
        nodes: PlinkoNode<T>[],
        options: PlinkoOptions = {}
    ) {
        const routes = new Map<string, Set<StreamHandler<T>>>();
        const defaultRoute = options.defaultRoute;

        const route = async (
            value: T,
            context: Partial<StreamContext<T>> = {}
        ): Promise<string[]> => {
            const ctx: StreamContext<T> = {
                ...context,
                value
            };

            const matched: string[] = [];

            for (const node of nodes) {
                if (this.deepMatch(value, node.match)) {
                    matched.push(node.route);

                    const handlers = routes.get(node.route);

                    if (handlers?.size) {
                        for (const handler of handlers) {
                            await handler(value, {
                                ...ctx,
                                route: node.route
                            });
                        }
                    }

                    if (node.handler) {
                        await node.handler(value, {
                            ...ctx,
                            route: node.route
                        });
                    }

                    if (!options.fanOut) {
                        break;
                    }
                }
            }

            if (!matched.length && defaultRoute !== undefined) {
                matched.push(defaultRoute);

                const handlers = routes.get(defaultRoute);

                if (handlers?.size) {
                    for (const handler of handlers) {
                        await handler(value, {
                            ...ctx,
                            route: defaultRoute
                        });
                    }
                }
            }

            return matched;
        };

        const subscribe = (
            target: string,
            handler: StreamHandler<T>
        ): StreamSubscription => {
            let handlers = routes.get(target);

            if (!handlers) {
                handlers = new Set();
                routes.set(target, handlers);
            }

            handlers.add(handler);

            return {
                unsubscribe: () => {
                    handlers?.delete(handler);

                    if (!handlers?.size) {
                        routes.delete(target);
                    }
                }
            };
        };

        return {
            route,
            subscribe,
            routes: () => [...routes.keys()]
        };
    }

    public mesh<T = any>(
        stages: MeshStage[],
        options: MeshOptions = {}
    ) {
        const ordered = options.ordered ?? true;
        const concurrency = Math.max(1, options.concurrency ?? 1);
        const stopOnError = options.stopOnError ?? true;

        const processOrdered = async (
            value: T,
            context: StreamContext<T>
        ): Promise<MeshResult[]> => {
            let current: any = value;
            const results: MeshResult[] = [];

            for (const stage of stages) {
                try {
                    current = await stage.process(current, {
                        ...context,
                        value: current
                    });

                    results.push({
                        stage: stage.id,
                        value: current
                    });
                } catch (error) {
                    if (stopOnError) {
                        throw error;
                    }

                    results.push({
                        stage: stage.id,
                        value: error
                    });
                }
            }

            return results;
        };

        const processConcurrent = async (
            value: T,
            context: StreamContext<T>
        ): Promise<MeshResult[]> => {
            const results: MeshResult[] = [];

            for (
                let offset = 0;
                offset < stages.length;
                offset += concurrency
            ) {
                const batch = stages.slice(offset, offset + concurrency);

                const batchResults = await Promise.all(
                    batch.map(async stage => {
                        try {
                            return {
                                stage: stage.id,
                                value: await stage.process(value, {
                                    ...context,
                                    value
                                })
                            };
                        } catch (error) {
                            if (stopOnError) {
                                throw error;
                            }

                            return {
                                stage: stage.id,
                                value: error
                            };
                        }
                    })
                );

                results.push(...batchResults);
            }

            return results;
        };

        const process = async (
            value: T,
            context: Partial<StreamContext<T>> = {}
        ): Promise<MeshResult[]> => {
            const ctx: StreamContext<T> = {
                ...context,
                value
            };

            if (ordered) {
                return processOrdered(value, ctx);
            }

            return processConcurrent(value, ctx);
        };

        return {
            process,
            stages: () => stages.map(stage => stage.id)
        };
    }

    public async syncStream<T = any>(
        chunks: T[],
        k: string,
        sl = '',
        ms = '',
        rt = '',
        options: {
            onAck?: (seq: number) => void;
            windowSize?: number;
            binary?: boolean;
        } = {}
    ): Promise<void> {
        await this.staff.sync(
            chunks,
            k,
            sl,
            ms,
            rt,
            options.onAck,
            options.windowSize ?? 32,
            options.binary ?? false
        );
    }

    public syncStreamHandler<T = any>(
        handler: (chunk: T, seq: number) => Promise<void> | void,
        k: string,
        sl = '',
        ms = '',
        rt = '',
        binary = false
    ): void {
        this.staff.syncSub(
            async (chunk, seq) => {
                await handler(chunk as T, seq);
            },
            k,
            sl,
            ms,
            rt,
            binary
        );
    }

    private deepMatch(
        value: any,
        pattern: any
    ): boolean {
        if (pattern === value) {
            return true;
        }

        if (
            pattern === null ||
            value === null ||
            pattern === undefined ||
            value === undefined
        ) {
            return false;
        }

        if (typeof pattern === 'function') {
            return Boolean(pattern(value));
        }

        if (pattern instanceof RegExp) {
            return typeof value === 'string' && pattern.test(value);
        }

        if (Array.isArray(pattern)) {
            if (!Array.isArray(value)) {
                return false;
            }

            if (pattern.length !== value.length) {
                return false;
            }

            for (let i = 0; i < pattern.length; i++) {
                if (!this.deepMatch(value[i], pattern[i])) {
                    return false;
                }
            }

            return true;
        }

        if (
            typeof pattern === 'object' &&
            typeof value === 'object'
        ) {
            for (const key of Object.keys(pattern)) {
                if (!(key in value)) {
                    return false;
                }

                if (!this.deepMatch(value[key], pattern[key])) {
                    return false;
                }
            }

            return true;
        }

        return false;
    }
}
