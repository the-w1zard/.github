export class EMITTER {
    private MODULE_CACHE = new Map<A, Map<A, Map<A, A>>>();
    public CH_1 = '__THE_WIZARD_EMITTER__'
    public CH_2 = '__SAURON__'
    public CH_3 = '__STATE__'
    public _operators: ((data: A) => A)[] = [];
    constructor() {
    }
    public getNestedStoreMap<K, V>(sl_reg: A = this.CH_3, ms_reg: A = this.CH_2, globalKey: A = this.CH_1): Map<K, V> {
        // 1. Root Lookup via Module Cache (Fast path)
        let root = this.MODULE_CACHE.get(globalKey);
        if (!root) {
            root = new Map<A, Map<A, Map<A, A>>>();
            this.MODULE_CACHE.set(globalKey, root);
        }

        // 2. Master Map Lookup
        let masterMap = root.get(ms_reg);
        if (!masterMap) {
            masterMap = new Map<A, Map<A, A>>();
            root.set(ms_reg, masterMap);
        }

        // 3. Slave Map Lookup
        let slaveMap = masterMap.get(sl_reg);
        if (!slaveMap) {
            slaveMap = new Map<K, V>();
            masterMap.set(sl_reg, slaveMap);
        }

        return slaveMap;
    }

    public duplexStream(
        readConfig: { k: string; sl?: string; ms?: string; rt?: string },
        writeConfig: { k?: string; sl?: string; ms?: string; rt?: string }
    ): { readable: ReadableStream; writable: WritableStream } {
        return {
            readable: this.readableStream(readConfig.k, readConfig.sl, readConfig.ms, readConfig.rt),
            writable: this.writableStream(String(writeConfig.k), writeConfig.sl, writeConfig.ms, writeConfig.rt)
        };
    }
    /**const { readable, writable } = emitters.duplexStream(
    { quad: 'inbound_messages' },
        { quad: 'outbound_messages' }
    ); */
    public transformStream(
        readConfig: { k: string; sl?: string; ms?: string; rt?: string },
        writeConfig: { k?: string; sl?: string; ms?: string; rt?: string },
        transformer?: (chunk: A) => A | Promise<A>
    ): TransformStream {
        return new TransformStream({
            transform: async (chunk, controller) => {
                const transformed = transformer ? await Promise.resolve(transformer(chunk)) : chunk;
                if (transformed !== null && transformed !== undefined) {
                    this.send(transformed, String(writeConfig.k), writeConfig.sl, writeConfig.ms, writeConfig.rt)
                    controller.enqueue(transformed);
                }
            }
        });
    }
    public readableStream(k: string, sl = this.CH_3, ms = this.CH_2, rt = this.CH_1): ReadableStream {
        let unsubscribe: (() => void) | null = null;

        return new ReadableStream({
            start: (controller) => {
                unsubscribe = this.sub(
                    (data) => {
                        try {
                            controller.enqueue(data);
                        } catch {
                            // Stream was closed or canceled downstream
                        }
                    },
                    k,
                    sl,
                    ms,
                    rt
                );
            },
            cancel: () => {
                if (unsubscribe) {
                    unsubscribe();
                    unsubscribe = null;
                }
            }
        });
    }
    /**const readable = emitters.readableStream('telemetry_events');

    // Native Web Stream consumption anywhere
    readable.pipeTo(new WritableStream({
        write(chunk) {
            console.log('Stream received:', chunk);
        }
    })); */
    public writableStream(k: string, sl = this.CH_3, ms = this.CH_2, rt = this.CH_1): WritableStream {
        return new WritableStream({
            write: (chunk) => {
                this.send(chunk, k, sl, ms, rt);
            }
        });
    }
    /**const writable = emitters.writableStream('incoming_logs');

    // Pipe browser fetch response body straight into your SIGNALS instance
    const response = await fetch('/api/stream');
    response.body?.pipeTo(writable); */
    public channels = new Map<string, Set<CSEHandler>>()
    public sub_channels = new Map<string, Map<string, Set<CSEHandler>>>();
    public trip_channels = new Map<string, Map<string, Set<CSEHandler>>>();
    public quad_channels = new Map<string, Map<string, Set<CSEHandler>>>();

    public async send(p: unknown, k: string, s = this.CH_3, m = this.CH_2, r = this.CH_1, ttl?: number, binary = false, adapter?: string): Promise<unknown> {
        const msgId = `[${r}][${m}][${s}][${k}][${_sid()}]`.replace(/[.\[\]]/g, match => match === '.' ? '_' : '');
        const msg: CSE_Multiplexed_Msg = {
            id: msgId,
            r,
            m: m,
            s: s,
            k: k,
            p: { p },
            ttl,
            ts: Date.now(),
            _ack: false,
            binary
        }
        console.log(msg, 'emitter.send.msg')
        const result = await this.dispatch(msg, adapter)
        console.log(result, 'emitter.send.result')
        return result
    }
    public sub(handler: CSEHandler, k: string, sl = this.CH_3, ms = this.CH_2, rt = this.CH_1): () => void {
        // CHANNEL level - deepest
        if (!this.channels.has(rt)) { this.channels.set(rt, new Set()); }
        this.channels.get(rt)!.add(handler);

        // SUB_CHANNEL level
        if (!this.sub_channels.has(ms)) { this.sub_channels.set(ms, new Map()); }
        const subMap = this.sub_channels.get(ms)!;
        if (!subMap.has(rt)) { subMap.set(rt, new Set()); }
        subMap.get(rt)!.add(handler);

        // TRIP_CHANNEL level
        if (!this.trip_channels.has(sl)) { this.trip_channels.set(sl, new Map()); }
        const tripMap = this.trip_channels.get(sl)!;
        if (!tripMap.has(ms)) { tripMap.set(ms, new Set()); }
        tripMap.get(ms)!.add(handler);

        // QUAD_CHANNEL level - first or lowest
        if (!this.quad_channels.has(k)) { this.quad_channels.set(k, new Map()); }
        const quadMap = this.quad_channels.get(k)!;
        if (!quadMap.has(sl)) { quadMap.set(sl, new Set()); }
        quadMap.get(sl)!.add(handler);


        return () => {
            // Clean up CHANNEL level
            const channelSet = this.channels.get(rt);
            if (channelSet) {
                channelSet.delete(handler);
                if (channelSet.size === 0) {
                    this.channels.delete(rt);
                }
            }

            // Clean up SUB_CHANNEL level
            const currentSubMap = this.sub_channels.get(ms);
            if (currentSubMap) {
                const currentSubSet = currentSubMap.get(rt);
                if (currentSubSet) {
                    currentSubSet.delete(handler);
                    if (currentSubSet.size === 0) {
                        currentSubMap.delete(rt);
                    }
                }
                if (currentSubMap.size === 0) {
                    this.sub_channels.delete(ms);
                }
            }

            // Clean up TRIP_CHANNEL level
            const currentTripMap = this.trip_channels.get(sl);
            if (currentTripMap) {
                const currentTripSet = currentTripMap.get(ms);
                if (currentTripSet) {
                    currentTripSet.delete(handler);
                    if (currentTripSet.size === 0) {
                        currentTripMap.delete(ms);
                    }
                }
                if (currentTripMap.size === 0) {
                    this.trip_channels.delete(sl);
                }
            }

            // Clean up QUAD_CHANNEL level
            const currentQuadMap = this.quad_channels.get(k);
            if (currentQuadMap) {
                const currentQuadSet = currentQuadMap.get(sl);
                if (currentQuadSet) {
                    currentQuadSet.delete(handler);
                    if (currentQuadSet.size === 0) {
                        currentQuadMap.delete(sl);
                    }
                }
                if (currentQuadMap.size === 0) {
                    this.quad_channels.delete(k);
                }
            }
        };
    }
    public subAny(handler: (k: string, data: A) => void, sl = this.CH_3, ms = this.CH_2, rt = this.CH_1): () => void {
        return this.sub(handler as A, '*', sl, ms, rt);
    }
    public subAll(fn: (k: string | symbol, value: A) => void, sl = this.CH_3, ms = this.CH_2, rt = this.CH_1): () => void {
        return this.sub(fn as A, '*', sl, ms, rt);
    }
    public unsub(k: string, handler: (data: A) => void, sl = this.CH_3, ms = this.CH_2, rt = this.CH_1): void {
        const _listeners = this.getNestedStoreMap<string, Set<(data: A) => void>>(sl, ms, rt);
        const set = _listeners.get(k);
        if (!set) return;
        set.delete(handler);
        if (set.size === 0) _listeners.delete(k);
    }
    public emit(event: string, p: A, sl = this.CH_3, ms = this.CH_2, rt = this.CH_1): void {
        const _listeners = this.getNestedStoreMap<string, Set<(data: A) => void>>(sl, ms, rt);
        const set = _listeners.get(event);
        if (!set) return;
        for (const fn of set) {
            fn(p);
        }
    }
    public once(event: string, fn: Function, sl = this.CH_3, ms = this.CH_2, rt = this.CH_1): () => void {
        const wrapper = (data: A) => {
            fn(data);
            this.unsub(event, wrapper, sl, ms, rt);
        };
        return this.sub(wrapper as A, event, sl, ms, rt);
    }
    public removeAllListeners(event?: string, sl = this.CH_3, ms = this.CH_2, rt = this.CH_1): void {
        const _listeners = this.getNestedStoreMap<string, Set<(data: A) => void>>(sl, ms, rt);
        if (event) {
            _listeners.delete(event);
        } else {
            _listeners.clear();
        }
    }
    public listenerCount(event: string, sl = this.CH_3, ms = this.CH_2, rt = this.CH_1): number {
        const _listeners = this.getNestedStoreMap<string, Set<(data: A) => void>>(sl, ms, rt);
        const set = _listeners.get(event);
        return set ? set.size : 0;
    }
    public eventNames(sl = this.CH_3, ms = this.CH_2, rt = this.CH_1): string[] {
        const _listeners = this.getNestedStoreMap<string, Set<(data: A) => void>>(sl, ms, rt);
        return Array.from(_listeners.keys());
    }
    public pending = new Map<string, { resolve: (v: unknown) => void; reject: (e: Error) => void; timer: ReturnType<typeof setTimeout> }>()

    public async dispatch(raw: A, adapter?: string) {
        let msg: A = raw;

        msg.rt = msg.rt ?? this.CH_1;
        msg.ms = msg.ms ?? this.CH_2;
        msg.sl = msg.sl ?? this.CH_3;
        msg.k = msg.k;
        console.log(msg, 'emitter.dispatch.msg')

        if (msg.rt && msg.rt.startsWith(':reply:')) {
            const originalMsgId = msg.rt.replace(':reply:', '')
            const pendingTx = this.pending.get(originalMsgId)
            if (pendingTx) {
                clearTimeout(pendingTx.timer)
                this.pending.delete(originalMsgId)
                pendingTx.resolve(msg.p)
                return { success: true, isReply: true }
            }
        }

        Promise.resolve().then(() => {
            const a = root.DISRUPTOR._adapters().metaMap
            switch (adapter) {
                case 'reliableSocket':
                    this.sendMessage(msg, a.reliableSocket);
                    break;
                case 'workerThreadAdapter':
                    this.sendMessage(msg, a.workerThreadAdapter);
                    break;
                case 'webTransportDatagramsAdapter':
                    this.sendMessage(msg, a.webTransportDatagramsAdapter);
                    break;
                case 'webTransportClientAdapter':
                    this.sendMessage(msg, a.webTransportClientAdapter);
                    break;
                case 'webRtcDataChannelHostAdapter':
                    this.sendMessage(msg, a.webRtcDataChannelHostAdapter);
                    break;
                case 'webRtcDataChannelClientAdapter':
                    this.sendMessage(msg, a.webRtcDataChannelClientAdapter);
                    break;
                case 'dataChannelAdapter':
                    this.sendMessage(msg, a.dataChannelAdapter);
                    break;
                case 'startWebTransportServer':
                    this.sendMessage(msg, a.startWebTransportServer);
                    break;
                case 'webTransportAdapter':
                    this.sendMessage(msg, a.webTransportAdapter);
                    break;
                case 'webRTCAdapter':
                    this.sendMessage(msg, a.webRTCAdapter);
                    break;
                case 'sseAdapter':
                    this.sendMessage(msg, a.sseAdapter);
                    break;
                case 'sharedArrayBufferAdapter':
                    this.sendMessage(msg, a.sharedArrayBufferAdapter);
                    break;
                case 'sharedWorkerAdapter':
                    this.sendMessage(msg, a.sharedWorkerAdapter);
                    break;
                case 'serviceWorkerAdapter':
                    this.sendMessage(msg, a.serviceWorkerAdapter);
                    break;
                case 'postMessageAdapter':
                    this.sendMessage(msg, a.postMessageAdapter);
                    break;
                case 'startNamedPipeBroker':
                    this.sendMessage(msg, a.startNamedPipeBroker);
                    break;
                case 'startMQTTBroker':
                    this.sendMessage(msg, a.startMQTTBroker);
                    break;
                case 'mqttAdapter':
                    this.sendMessage(msg, a.mqttAdapter);
                    break;
                case 'messageChannelAdapter':
                    this.sendMessage(msg, a.messageChannelAdapter);
                    break;
                case 'messageChannel':
                    this.sendMessage(msg, a.messageChannel);
                    break;
                case 'http2ClientAdapter':
                    this.sendMessage(msg, a.http2ClientAdapter);
                    break;
                case 'http2ServerAdapter':
                    this.sendMessage(msg, a.http2ServerAdapter);
                    break;
                case 'httpAdapter':
                    this.sendMessage(msg, a.httpAdapter);
                    break;
                case 'electronIPCMainAdapter':
                    this.sendMessage(msg, a.electronIPCMainAdapter);
                    break;
                case 'electronIPCRendererAdapter':
                    this.sendMessage(msg, a.electronIPCRendererAdapter);
                    break;
                case 'nativeMessagingHostAdapter':
                    this.sendMessage(msg, a.nativeMessagingHostAdapter);
                    break;
                case 'nativeMessagingBrowserAdapter':
                    this.sendMessage(msg, a.nativeMessagingBrowserAdapter);
                    break;
                case 'childProcessAdapter':
                    this.sendMessage(msg, a.childProcessAdapter);
                    break;
                case 'broadcastChannelAdapter2':
                    this.sendMessage(msg, a.broadcastChannelAdapter2);
                    break;
                case 'broadcastChannelAdapter':
                    this.sendMessage(msg, a.broadcastChannelAdapter);
                    break;
                case 'http':
                    this.sendMessage(msg, a.http);
                    break;
                case 'cross_boundary':
                    this.sendMessage(msg, a.cross_boundary);
                    break;
                case 'same_boundary':
                default:
                    console.log('http adapter')
                    this.sendMessage(msg, a.broadcastChannelAdapter);
                // this.sendMessage(msg, a.http);
                // this.sendMessage(msg, a.same_boundary);
            }
        });

        const result = await this.invokeHandlers(msg)

        console.log(result, 'emitter.dispatch.result')


        return result

    }
    private sendMessage(msg: SIG_BUS_Message, adapter: CSEAdapter) {
        // Prepare p - JSON serialize, strip functions
        let finalizedPayload = { ...msg };
        if (finalizedPayload.p && typeof finalizedPayload.p === 'object') {
            finalizedPayload.p = JSON.parse(
                JSON.stringify(finalizedPayload.p, (key, value) => {
                    if (typeof value === 'function') return undefined;
                    return value;
                })
            );
        }
        console.log(finalizedPayload, 'emitter.sendMessage.finalizedPayload')

        adapter.send(finalizedPayload);

        /**
         *  // Send through adapter
         if (this._auth_vized) {
             const secured = this.secureWrap(finalizedPayload);
             adapter.send(secured as A);
         } else {
             adapter.send(finalizedPayload);
         }
         */
    }
    public async invokeHandlers(msg: SIG_BUS_Message): Promise<unknown> {
        const handlers = this.matchingHandlers(msg.k ? msg.k : '[NO_ADP_FOUND]', msg.s, msg.m, msg.r)
        if (handlers.length === 0) return { success: false }
        console.log(handlers, 'emitter.invokeHandlers.handlers')

        // transforms (incoming)
        //  msg = await this.applyTransforms(msg, 'incoming')

        const results = await Promise.all(handlers.map((h: A) => Promise.resolve(h(msg.p)).catch(() => ({ success: false }))))
        console.log(results, 'emitter.invokeHandlers.results')

        if (results.length === 1) return results[0]

        const merged: Record<string, unknown> = {}
        const collisions: { key: string; rt: string }[] = []

        for (const result of results) {
            if (result === undefined || result === null) continue

            if (typeof result !== 'object') { merged['value'] = result; continue; }

            const r = result as Record<string, unknown>
            for (const [key, value] of Object.entries(r)) {
                if (key in merged) collisions.push({ key, rt: msg.r })
                merged[key] = value
            }
        }

        if (collisions.length > 0) {
            (merged as A)._cse_collisions = collisions
        }
        console.log(merged, 'emitter.invokeHandlers.merged')

        return Object.keys(merged).length === 0 ? { success: true } : merged
    }
    private matchesPattern(pattern: string, rt: string): boolean {
        if (pattern === '*') return true
        if (pattern === rt) return true
        const regex = new RegExp('^' + pattern.replace(/\*/g, '[^:]+(?::[^:]+)*') + '$')
        return regex.test(rt)
    }
    private matchingHandlers(k: string, sl = this.CH_3, ms = this.CH_2, rt = this.CH_1): CSEHandler[] {
        // 1. handlers whose CHANNEL matches
        const byChannel = new Set<CSEHandler>();
        for (const [ch, set] of this.channels) {
            if (this.matchesPattern(ch, rt)) for (const h of set) byChannel.add(h);
        }

        // 2. handlers whose CHANNEL and SUB match
        const bySub = new Set<CSEHandler>();
        for (const [sub, chMap] of this.sub_channels) {
            if (!this.matchesPattern(sub, ms)) continue;
            for (const [ch, set] of chMap) {
                if (!this.matchesPattern(ch, rt)) continue;
                for (const h of set) bySub.add(h);
            }
        }

        // 3. handlers whose SUB and TRIP match
        const byTrip = new Set<CSEHandler>();
        for (const [trip, subMap] of this.trip_channels) {
            if (!this.matchesPattern(trip, sl)) continue;
            for (const [sub, set] of subMap) {
                if (!this.matchesPattern(sub, ms)) continue;
                for (const h of set) byTrip.add(h);
            }
        }

        // 4. handlers whose TRIP and QUAD match
        const byQuad = new Set<CSEHandler>();
        for (const [quad, tripMap] of this.quad_channels) {
            if (!this.matchesPattern(quad, k)) continue;
            for (const [trip, set] of tripMap) {
                if (!this.matchesPattern(trip, sl)) continue;
                for (const h of set) byQuad.add(h);
            }
        }

        // A handler matches only if it is in ALL four candidate sets.
        const out: CSEHandler[] = [];
        for (const h of byChannel) {
            if (bySub.has(h) && byTrip.has(h) && byQuad.has(h)) out.push(h);
        }
        return out;
    }
}
// #endregion
