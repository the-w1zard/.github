export class StreamLab_Einstein {
    staff;
    constructor(staff) {
        this.staff = staff;
    }
    switchboard(cases, options = {}) {
        const routes = new Map();
        const defaultRoute = options.defaultRoute;
        const route = async (value, context = {}) => {
            const ctx = {
                ...context,
                value
            };
            const matched = [];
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
        const subscribe = (target, handler) => {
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
    plinko(nodes, options = {}) {
        const routes = new Map();
        const defaultRoute = options.defaultRoute;
        const route = async (value, context = {}) => {
            const ctx = {
                ...context,
                value
            };
            const matched = [];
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
        const subscribe = (target, handler) => {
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
    mesh(stages, options = {}) {
        const ordered = options.ordered ?? true;
        const concurrency = Math.max(1, options.concurrency ?? 1);
        const stopOnError = options.stopOnError ?? true;
        const processOrdered = async (value, context) => {
            let current = value;
            const results = [];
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
                }
                catch (error) {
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
        const processConcurrent = async (value, context) => {
            const results = [];
            for (let offset = 0; offset < stages.length; offset += concurrency) {
                const batch = stages.slice(offset, offset + concurrency);
                const batchResults = await Promise.all(batch.map(async (stage) => {
                    try {
                        return {
                            stage: stage.id,
                            value: await stage.process(value, {
                                ...context,
                                value
                            })
                        };
                    }
                    catch (error) {
                        if (stopOnError) {
                            throw error;
                        }
                        return {
                            stage: stage.id,
                            value: error
                        };
                    }
                }));
                results.push(...batchResults);
            }
            return results;
        };
        const process = async (value, context = {}) => {
            const ctx = {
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
    async syncStream(chunks, k, sl = '', ms = '', rt = '', options = {}) {
        await this.staff.sync(chunks, k, sl, ms, rt, options.onAck, options.windowSize ?? 32, options.binary ?? false);
    }
    syncStreamHandler(handler, k, sl = '', ms = '', rt = '', binary = false) {
        this.staff.syncSub(async (chunk, seq) => {
            await handler(chunk, seq);
        }, k, sl, ms, rt, binary);
    }
    deepMatch(value, pattern) {
        if (pattern === value) {
            return true;
        }
        if (pattern === null ||
            value === null ||
            pattern === undefined ||
            value === undefined) {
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
        if (typeof pattern === 'object' &&
            typeof value === 'object') {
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
