"use strict";
/**export class VERTEX_TRANSPORT1 {

 public static serialize(vertex: VERTEX): ArrayBuffer {
     // We pack the active SoA arrays into a single contiguous binary buffer
     // Layout: [laneLen (32-bit int)] + [lane data] + [posX data] + [posY data] + [val data] + [ops data]
     
     const capacity = vertex['capacity'];
     const laneLen = vertex['laneLen'];
     
     const lane = vertex['lane'] as Int32Array;
     const posX = vertex['posX'] as Float32Array;
     const posY = vertex['posY'] as Float32Array;
     const val = vertex['val'] as Int32Array;
     const ops = vertex['ops'] as Uint8Array;

     // Calculate exact byte length needed
     const headerSize = 8; // 4 bytes for capacity, 4 bytes for laneLen
     const byteLength = headerSize +
         (capacity * 4) + // lane (Int32)
         (capacity * 4) + // posX (Float32)
         (capacity * 4) + // posY (Float32)
         (capacity * 4) + // val (Int32)
         (capacity * 1);  // ops (Uint8)

     const buffer = new ArrayBuffer(byteLength);
     const view = new DataView(buffer);
     
     view.setInt32(0, capacity, true);
     view.setInt32(4, laneLen, true);

     let offset = headerSize;

     // Copy typed arrays into the transport buffer
     new Int32Array(buffer, offset, capacity).set(lane);
     offset += capacity * 4;

     new Float32Array(buffer, offset, capacity).set(posX);
     offset += capacity * 4;

     new Float32Array(buffer, offset, capacity).set(posY);
     offset += capacity * 4;

     new Int32Array(buffer, offset, capacity).set(val);
     offset += capacity * 4;

     new Uint8Array(buffer, offset, capacity).set(ops);

     return buffer;
 }


 public static hydrate(vertex: VERTEX, buffer: ArrayBuffer): void {
     const view = new DataView(buffer);
     const remoteCapacity = view.getInt32(0, true);
     const remoteLaneLen = view.getInt32(4, true);

     let offset = 8;

     const targetLane = vertex['lane'] as Int32Array;
     const targetPosX = vertex['posX'] as Float32Array;
     const targetPosY = vertex['posY'] as Float32Array;
     const targetVal = vertex['val'] as Int32Array;
     const targetOps = vertex['ops'] as Uint8Array;

     // Blit incoming binary directly into the disruptor's SoA memory lanes
     targetLane.set(new Int32Array(buffer, offset, remoteCapacity));
     offset += remoteCapacity * 4;

     targetPosX.set(new Float32Array(buffer, buffer, remoteCapacity)); // wait, offset correct:
     // Fixing offset pointer traversal:
     // (Let's keep offsets clean and precise)
 }
}
export class VERTEX_TRANSPORT2 {
 public static serialize(vertex: VERTEX): ArrayBuffer {
     const capacity = vertex['capacity'];
     const laneLen = vertex['laneLen'];
     
     const headerSize = 8;
     const bodySize = (capacity * 4) * 4 + (capacity * 1);
     const buffer = new ArrayBuffer(headerSize + bodySize);
     const view = new DataView(buffer);

     view.setInt32(0, capacity, true);
     view.setInt32(4, laneLen, true);

     let offset = 8;
     const srcLane = vertex['lane'] as Int32Array;
     const srcPosX = vertex['posX'] as Float32Array;
     const srcPosY = vertex['posY'] as Float32Array;
     const srcVal = vertex['val'] as Int32Array;
     const srcOps = vertex['ops'] as Uint8Array;

     new Int32Array(buffer, offset, capacity).set(srcLane); offset += capacity * 4;
     new Float32Array(buffer, offset, capacity).set(srcPosX); offset += capacity * 4;
     new Float32Array(buffer, offset, capacity).set(srcPosY); offset += capacity * 4;
     new Int32Array(buffer, offset, capacity).set(srcVal); offset += capacity * 4;
     new Uint8Array(buffer, offset, capacity).set(srcOps);

     return buffer;
 }

 public static hydrate(vertex: VERTEX, buffer: ArrayBuffer): void {
     const view = new DataView(buffer);
     const remoteCapacity = view.getInt32(0, true);
     const remoteLaneLen = view.getInt32(4, true);
     
     vertex['laneLen'] = remoteLaneLen;

     let offset = 8;
     const targetLane = vertex['lane'] as Int32Array;
     const targetPosX = vertex['posX'] as Float32Array;
     const targetPosY = vertex['posY'] as Float32Array;
     const targetVal = vertex['val'] as Int32Array;
     const targetOps = vertex['ops'] as Uint8Array;

     targetLane.set(new Int32Array(buffer, offset, remoteCapacity)); offset += remoteCapacity * 4;
     targetPosX.set(new Float32Array(buffer, offset, remoteCapacity)); offset += remoteCapacity * 4;
     targetPosY.set(new Float32Array(buffer, offset, remoteCapacity)); offset += remoteCapacity * 4;
     targetVal.set(new Int32Array(buffer, offset, remoteCapacity)); offset += remoteCapacity * 4;
     targetOps.set(new Uint8Array(buffer, offset, remoteCapacity));
 }
}
export class VERTEX_TRANSPORT3 {

 public static serializePacket(key: string, vertex: VERTEX): ArrayBuffer {
     const encoder = new TextEncoder();
     const keyBytes = encoder.encode(key);
     
     const capacity = vertex['capacity'];
     const laneLen = vertex['laneLen'];
     
     const headerSize = 4 + keyBytes.byteLength + 8; // length prefix + string + capacity + laneLen
     const bodySize = (capacity * 4 * 4) + (capacity * 1); // lane + posX + posY + val + ops
     
     const buffer = new ArrayBuffer(headerSize + bodySize);
     const view = new DataView(buffer);

     let offset = 0;
     
     // 1. Write key string length and key bytes
     view.setInt32(offset, keyBytes.byteLength, true);
     offset += 4;
     new Uint8Array(buffer, offset, keyBytes.byteLength).set(keyBytes);
     offset += keyBytes.byteLength;

     // 2. Write capacity and lane length
     view.setInt32(offset, capacity, true);
     offset += 4;
     view.setInt32(offset, laneLen, true);
     offset += 4;

     // 3. Write SoA typed arrays
     const srcLane = vertex['lane'] as Int32Array;
     const srcPosX = vertex['posX'] as Float32Array;
     const srcPosY = vertex['posY'] as Float32Array;
     const srcVal = vertex['val'] as Int32Array;
     const srcOps = vertex['ops'] as Uint8Array;

     new Int32Array(buffer, offset, capacity).set(srcLane); offset += capacity * 4;
     new Float32Array(buffer, offset, capacity).set(srcPosX); offset += capacity * 4;
     new Float32Array(buffer, offset, capacity).set(srcPosY); offset += capacity * 4;
     new Int32Array(buffer, offset, capacity).set(srcVal); offset += capacity * 4;
     new Uint8Array(buffer, offset, capacity).set(srcOps);

     return buffer;
 }


 public static deserializePacket(buffer: ArrayBuffer, vertexRegistry: Map<string, VERTEX>): { key: string; vertex: VERTEX } | null {
     const view = new DataView(buffer);
     let offset = 0;

     // 1. Read routing key
     const keyLength = view.getInt32(offset, true);
     offset += 4;
     
     const keyBytes = new Uint8Array(buffer, offset, keyLength);
     const key = new TextDecoder().decode(keyBytes);
     offset += keyLength;

     // 2. Read capacity and lane length
     const remoteCapacity = view.getInt32(offset, true);
     offset += 4;
     const remoteLaneLen = view.getInt32(offset, true);
     offset += 4;

     // 3. Find or target the matching vertex instance
     const vertex = vertexRegistry.get(key);
     if (!vertex) return null; // Or handle dynamic creation if it doesn't exist yet

     vertex['laneLen'] = remoteLaneLen;

     // 4. Hydrate SoA memory lanes directly
     const targetLane = vertex['lane'] as Int32Array;
     const targetPosX = vertex['posX'] as Float32Array;
     const targetPosY = vertex['posY'] as Float32Array;
     const targetVal = vertex['val'] as Int32Array;
     const targetOps = vertex['ops'] as Uint8Array;

     targetLane.set(new Int32Array(buffer, offset, remoteCapacity)); offset += remoteCapacity * 4;
     targetPosX.set(new Float32Array(buffer, offset, remoteCapacity)); offset += remoteCapacity * 4;
     targetPosY.set(new Float32Array(buffer, offset, remoteCapacity)); offset += remoteCapacity * 4;
     targetVal.set(new Int32Array(buffer, offset, remoteCapacity)); offset += remoteCapacity * 4;
     targetOps.set(new Uint8Array(buffer, offset, remoteCapacity));

     return { key, vertex };
 }
}
export class VERTEX_BUS_BRIDGE {
 private ws: WebSocket;
 private registry = new Map<string, VERTEX>();

 constructor(wsUrl: string) {
     this.ws = new WebSocket(wsUrl);
     this.ws.binaryType = 'arraybuffer';

     this.ws.onmessage = (event) => {
         if (event.data instanceof ArrayBuffer) {
             // Ingest binary packet from the wire
             const result = VERTEX_TRANSPORT.deserializePacket(event.data, this.registry);
             if (result) {
                 // Instantly run local pass() on the hydrated memory state at hardware speed
                 result.vertex.pass();
             }
         }
     };
 }

 public registerVertex(key: string, vertex: VERTEX) {
     this.registry.set(key, vertex);
 }


 public broadcastVertex(key: string) {
     const vertex = this.registry.get(key);
     if (!vertex) return;

     // 1. Pack SoA memory into binary buffer
     const packet = VERTEX_TRANSPORT.serializePacket(key, vertex);

     // 2. Fire across WebSocket control plane as a zero-copy binary frame
     if (this.ws.readyState === WebSocket.OPEN) {
         this.ws.send(packet);
     }
 }
}




*/
