import { staff } from "../../../staff";
// Drops a p into the top of a specific gate array
// Returns the final mutated context at the bottom of the board
// Recursively evaluates the cascading gates
// State/p might mutate here
// Binds the Plinko board to listen on a specific bus rt
export class PlinkoBoard {
    async drop(initialPayload, originChannels, startingGates) {
        const context = {
            p: initialPayload,
            origin: originChannels,
            state: {}
        };
        await this.evaluateLevel(context, startingGates);
        return context;
    }
    async evaluateLevel(ctx, gates) {
        for (const gate of gates) {
            const isMatch = await gate.condition(ctx);
            if (isMatch) {
                if (gate.execute) {
                    await gate.execute(ctx);
                }
                if (gate.onMatch && gate.onMatch.length > 0) {
                    await this.evaluateLevel(ctx, gate.onMatch);
                }
            }
            else {
                if (gate.onMiss && gate.onMiss.length > 0) {
                    await this.evaluateLevel(ctx, gate.onMiss);
                }
            }
        }
    }
    attachToChannel(gates, k, sl, ms, rt) {
        staff.sub(async (incoming) => {
            if (!incoming)
                return;
            await this.drop(incoming, { quad: k, trip: sl, sub: ms, ch: rt }, gates);
        }, k, sl, ms, rt);
    }
}
