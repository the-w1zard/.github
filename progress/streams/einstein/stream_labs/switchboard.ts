import { staff } from "../../../staff";
// Define a strict contract for handlers to ensure type safety
export type SwitchboardHandler<T = any> = (p: T, context: SwitchboardContext) => void | Promise<void>;

export interface SwitchboardContext {
    quad: string;
    trip?: string;
    sub?: string;
    ch?: string;
    timestamp: number;
}

export class Switchboard {
    private registry: Map<string, SwitchboardHandler> = new Map();
    
    public register<T>(routingKey: string, handler: SwitchboardHandler<T>): void {
        if (this.registry.has(routingKey)) {
            console.warn(`[Switchboard] Overwriting existing handler for key: ${routingKey}`);
        }
        this.registry.set(routingKey, handler);
    }
    public plugIn(
        k: string, 
        sl?: string, 
        ms?: string, 
        rt?: string,
        keyExtractor: (p: any) => string = (p) => p?.type 
    ) {
        staff.sub(async (incoming: any) => {
            if (!incoming) return;

            const routingKey = keyExtractor(incoming);
            if (!routingKey) {
                return; 
            }

            const handler = this.registry.get(routingKey);
            
            if (handler) {
                const context: SwitchboardContext = {
                    quad: k,
                    trip: sl,
                    sub: ms,
                    ch: rt,
                    timestamp: Date.now()
                };
                
                try {
                    await handler(incoming, context);
                } catch (err) {
                    console.error(`[Switchboard] Handler failed for key: ${routingKey}`, err);
                }
            }
        }, k, sl, ms, rt);
    }
}
