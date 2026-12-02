/* ── StreamLab types — place ABOVE the streamLab method ──────────────── */
/**
 * StreamLab — programmable stream-processing assembly.
 *   syncStream × streamRelay × pipeline × mesh × plinko × switchboard
 *
 * ONE public class method. Paste `streamLab` inside your bus class,
 * next to your existing sync/syncSub, relay, pipeline, mesh, switchboard,
 * and plinko methods. It wires the six primitives over ONE shared
 * rt space and returns a handle you can process() payloads through:
 *
 *   deterministic routing → switchboard (by key)
 *   deep-match routing    → plinko (tree fallback when the key misses)
 *   mesh pipelines        → pipeline stages, fanned out over mesh peers
 *   ordering guarantees   → sync/syncSub on the same rt space
 *
 * Usage (inside your bus class):
 *   const lab = this.streamLab({
 *     routes: { BUY: async (p, { reply }) => { ...; await reply({ ok: true }) } },
 *     selectKey: (p) => p.op,
 *     tree: { trade: { matcher: ..., branches: {...} } },
 *     pipelineStages: [{ name: 'enrich', handler: (d) => ({ ...d, ts: Date.now() }) }],
 *   }, '[ORDERS]');
 *
 *   await lab.process({ op: 'BUY', qty: 3 });  // switchboard → pipeline → mesh/relay
 *   lab.sync(chunks);                          // ordered transfer, same channels
 *   lab.destroy();                             // tears down every subscription
 */
export class SS_Lab {
    streamLab(definition, k, sl, ms, rt) {
        const { routes, switchboardOptions, selectKey, initialState, tree, plinkoOptions, pipelineStages, meshOptions, relayOptions, broadcastOutput = true, broadcastStageOutput = false, } = definition;
        const trip = sl ?? this.staff.CH_1;
        const sub = ms ?? this.staff.CH_1;
        const ch = rt ?? this.staff.CH_1;
        const reply = (data, targetSc) => this.staff.send(data, k, targetSc ?? trip, sub, ch);
        // 1) deterministic routing — switchboard
        const board = routes
            ? this.switchboard(routes, {
                selectKey: selectKey ?? ((p) => p?.key ?? p?.op ?? ''),
                ...(switchboardOptions ?? {}),
            }, k, trip, sub, ch)
            : null;
        // 2) deep-match routing — plinko (fallback when the key misses)
        const deep = tree
            ? this.plinko(initialState ?? {}, tree, plinkoOptions ?? {}, k, trip, sub, ch)
            : null;
        // 3) pipeline + mesh pipelines (fan stage exits to peers)
        const pipe = this.pipeline(k, trip, sub, ch);
        if (pipelineStages)
            for (const s of pipelineStages)
                pipe.stage(s.name, s.handler);
        const net = this.mesh(meshOptions ?? {}, k, trip, sub, ch);
        const offObserve = pipelineStages
            ? pipe.observe((ev) => {
                if (broadcastStageOutput && ev?.type === 'stage:exit' && net.getPeerCount() > 0)
                    void net.gossip(ev);
            })
            : null;
        // 4) relay — subscriber fan-out on the same rt space
        const relay = this.relay(k, trip, sub, ch, relayOptions ?? {});
        // 5) ordering guarantees — syncStream bound to the lab's channels
        const sync = (chunks, onAck, windowSize = 32, binary = false) => this.sync(chunks, k, trip, sub, ch, onAck, windowSize, binary);
        const syncSub = (handler) => this.syncSub(handler, k, trip, sub, ch);
        // the programmable entry: deterministic → deep-match → pipeline → fan-out
        const process = async (p) => {
            let result = p;
            let routed = false;
            if (board) {
                const rawKey = selectKey ? String(selectKey(p)) : String(p?.key ?? p?.op ?? '');
                const table = board.getRoutes();
                const route = table[rawKey] ?? table[rawKey.trim().toLowerCase()] ?? table['default'];
                if (route) {
                    result = await route(p, {
                        p,
                        reply,
                        store: new Map(),
                        bus: this,
                    });
                    routed = true;
                }
            }
            if (!routed && deep) {
                const ev = await deep.session.evaluate(p, reply);
                result = ev?.result ?? result;
            }
            const through = (result === undefined ? p : result);
            const out = await pipe.execute(through);
            if (broadcastOutput) {
                if (net.getPeerCount() > 0)
                    void net.gossip(out);
                void relay.publish(out);
            }
            return out;
        };
        return {
            process,
            board,
            plinko: deep ? deep.session : null,
            pipeline: pipe,
            mesh: net,
            relay,
            sync,
            syncSub,
            broadcast: (data) => {
                if (net.getPeerCount() > 0)
                    void net.gossip(data);
                void relay.publish(data);
            },
            destroy: () => {
                board?.unregister?.();
                deep?.unregister?.();
                offObserve?.();
                net.destroy();
                void relay.end();
            },
        };
    }
}
