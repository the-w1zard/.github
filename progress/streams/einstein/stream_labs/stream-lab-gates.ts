import { staff } from "../../../staff";
// stream-lab-gates.ts
import { PlinkoGate } from './plinko';
// The class instance containing your `sync` method
export const createSyncGate = (
    gateId: string,
    targetChannels?: { quad: string; trip?: string; sub?: string; ch?: string }
): PlinkoGate => {
    return {
        id: gateId,

        // Condition: Only trigger if previous gates successfully prepared chunks
        condition: (ctx) => {
            return Array.isArray(ctx.state.chunks) && ctx.state.chunks.length > 0;
        },

        // Execution: Pipe the prepared chunks into the sliding-window sync primitive
        execute: async (ctx) => {
            // Default to sending back to the origin if no target channels are provided
            const quad = targetChannels?.quad || ctx.origin.quad;
            const trip = targetChannels?.trip || ctx.origin.trip;
            const sub = targetChannels?.sub || ctx.origin.sub;
            const ch = targetChannels?.ch || ctx.origin.ch;

            try {
                await staff.stream.sync(
                    ctx.state.chunks,
                    quad,
                    trip,
                    sub,
                    ch,
                    (seq: any) => {
                        // Optional: You can attach telemetry here to track progress
                    },
                    32,    // windowSize
                    false  // binary
                );
                
                // Mutate state so downstream/fallback gates know it succeeded
                ctx.state.syncComplete = true;
            } catch (error) {
                // If the sliding window fails or rejects, capture the error
                ctx.state.syncError = error;
            }
        },

        // The Fall: Route to an error handler gate if the sync threw an exception
        onMatch: [
            {
                id: `${gateId}-error-handler`,
                condition: (ctx) => !!ctx.state.syncError,
                execute: (ctx) => {
                    console.error(`[Gate:${gateId}] Sync failed:`, ctx.state.syncError);
                    // You could pipe this to a dead-letter queue via this.staff.send()
                }
            }
        ]
    };
};
