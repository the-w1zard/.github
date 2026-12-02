import { Switchboard } from "./switchboard";

const myStreamLab = new StreamLab();
const switchboard = new Switchboard(myStreamLab.staff);

// 1. Register handlers statically (O(1) mapping)
switchboard.register("USER_CREATED", async (p, ctx) => {
    // Strictly handle user creation
    await db.users.insert(p.user);
});

switchboard.register("USER_UPDATED", async (p, ctx) => {
    // Strictly handle user updates
    await db.users.update(p.user.id, p.changes);
});

switchboard.register("SYNC_REQUEST", async (p, ctx) => {
    // Bridge to your syncStream primitive directly
    await myStreamLab.sync([p.data], ctx.quad, ctx.trip, ctx.sub, ctx.ch);
});

// 2. Plug the board into a master rt. 
// It will inspect 'p.action' to find the routing key.
switchboard.plugIn("USER_EVENTS_MASTER", undefined, undefined, undefined, (p) => p.action);



/**Wiring a Mesh Pipeline to the Relay Primitive
This example demonstrates how to attach these composable operators directly to the subscriber side of your relay primitive:
const myStreamLab = new StreamLab();

// 1. Initialize a relay stream
const telemetryRelay = myStreamLab.relay("TELEMETRY_QUAD", "CH_3", "CH_2", "CH_1", {
    bufferSize: 2000,
    backpressureStrategy: 'pause'
});

// 2. Create a composable pipeline using the relay's subscribe method as the source
const customPipeline = pipeStream(
    (handler) => telemetryRelay.subscribe(handler).unsubscribe,
    filterStream((chunk: any) => chunk.status === 'ACTIVE'),
    mapStream((chunk: any) => ({ ...chunk, processedAt: Date.now() })),
    bufferCountStream(10) // Batch into groups of 10
);

// 3. Execute the pipeline and handle the final transformed batches
const cleanupSubscription = customPipeline((batchedChunks) => {
    console.log(`[Mesh Pipeline] Received batch of 10 items:`, batchedChunks);
    // Send batch to database or pipe directly into a sliding-window sync stream
});

By keeping these operators as pure functional wrappers, you can chain any combination of transformation, filtering, or batching steps together dynamically without altering the underlying transport mechanisms of sync, relay, or Plinko.
 */
