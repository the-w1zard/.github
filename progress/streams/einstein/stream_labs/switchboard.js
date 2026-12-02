import { staff } from "../../../staff";
export class Switchboard {
    registry = new Map();
    register(routingKey, handler) {
        if (this.registry.has(routingKey)) {
            console.warn(`[Switchboard] Overwriting existing handler for key: ${routingKey}`);
        }
        this.registry.set(routingKey, handler);
    }
    plugIn(k, sl, ms, rt, keyExtractor = (p) => p?.type) {
        staff.sub(async (incoming) => {
            if (!incoming)
                return;
            const routingKey = keyExtractor(incoming);
            if (!routingKey) {
                return;
            }
            const handler = this.registry.get(routingKey);
            if (handler) {
                const context = {
                    quad: k,
                    trip: sl,
                    sub: ms,
                    ch: rt,
                    timestamp: Date.now()
                };
                try {
                    await handler(incoming, context);
                }
                catch (err) {
                    console.error(`[Switchboard] Handler failed for key: ${routingKey}`, err);
                }
            }
        }, k, sl, ms, rt);
    }
}
