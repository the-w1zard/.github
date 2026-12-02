import { staff } from "../../../staff";

// The state that falls through the board
    // Keep track of where this came from so executions can reply/ack if needed
    // A mutable store for executions to pass data down to the next gates
export interface PlinkoContext<T = any> {
    p: T;
    origin: { quad: string; trip?: string; sub?: string; ch?: string };
    state: Record<string, any>; 
}

// A single peg on the board
    // 1. The Condition: Does the p/state match this gate?
    // 2. The Execution: Run business logic, mutate state, or trigger side-effects
    // 3. The Fall: Where does it go next based on the condition?
export interface PlinkoGate<T = any> {
    id: string;
    condition: (ctx: PlinkoContext<T>) => boolean | Promise<boolean>;
    
    execute?: (ctx: PlinkoContext<T>) => void | Promise<void>;
    
    onMatch?: PlinkoGate<T>[]; 
    onMiss?: PlinkoGate<T>[]; 
}

    // Drops a p into the top of a specific gate array
    // Returns the final mutated context at the bottom of the board
    // Recursively evaluates the cascading gates
    // State/p might mutate here
    // Binds the Plinko board to listen on a specific bus rt
export class PlinkoBoard {

    public async drop<T>(
        initialPayload: T, 
        originChannels: { quad: string; trip?: string; sub?: string; ch?: string },
        startingGates: PlinkoGate<T>[]
    ): Promise<PlinkoContext<T>> {
        
        const context: PlinkoContext<T> = {
            p: initialPayload,
            origin: originChannels,
            state: {}
        };

        await this.evaluateLevel(context, startingGates);
        return context; 
    }

    private async evaluateLevel<T>(ctx: PlinkoContext<T>, gates: PlinkoGate<T>[]): Promise<void> {
        for (const gate of gates) {
            const isMatch = await gate.condition(ctx);

            if (isMatch) {
                if (gate.execute) {
                    await gate.execute(ctx); 
                }
                if (gate.onMatch && gate.onMatch.length > 0) {
                    await this.evaluateLevel(ctx, gate.onMatch); 
                }
            } else {
                if (gate.onMiss && gate.onMiss.length > 0) {
                    await this.evaluateLevel(ctx, gate.onMiss);
                }
            }
        }
    }

    public attachToChannel(
        gates: PlinkoGate[], 
        k: string, 
        sl?: string, 
        ms?: string, 
        rt?: string
    ) {
        staff.sub(async (incoming: any) => {
            if (!incoming) return;
            await this.drop(incoming, { quad: k, trip: sl, sub: ms, ch: rt }, gates);
        }, k, sl, ms, rt);
    }
}
