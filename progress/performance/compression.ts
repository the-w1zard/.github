// #region ███████████████ COMPRESSION █ ❗ FIX NEEDED ❗  █████████████████████████████
/**
.compress(input: string | ArrayBuffer | Uint8Array | Blob, opts?: { format?: CompressFormat; threshold?: number }): Promise<Uint8Array | null>  // null = skipped, below threshold
.decompress(input: Uint8Array | ArrayBuffer | Blob, format: CompressFormat): Promise<Uint8Array>

.compressText(str: string, opts?): Promise<Uint8Array | null>
.decompressToText(bytes: Uint8Array, format: CompressFormat): Promise<string>

.compressStream(input: ReadableStream, format: CompressFormat): ReadableStream
.decompressStream(input: ReadableStream, format: CompressFormat): ReadableStream

.bestFormat(): Promise<CompressFormat>       // probed once, cached
.isAlreadyCompressed(bytes: Uint8Array): boolean

.toBase64(bytes: Uint8Array): string
.fromBase64(str: string): Uint8Array

const compression = new COMPRESSION({ threshold: 256 });

// generic
const compressed = await compression.compressText(JSON.stringify(bigPayload));
if (compressed) {
  const format = await compression.bestFormat();
  ws.send(compressed, { format }); // WS decides how to frame it
}

// wired into HttpClient as an interceptor
api.interceptors.request.use(async (config) => {
  if (typeof config.body === 'string' && config.body.length > 256) {
    const format = await compression.bestFormat();
    const compressed = await compression.compress(config.body, { format });
    if (compressed) {
      config.body = compressed;
      const headers = new Headers(config.headers);
      headers.set('Content-Encoding', format);
      config.headers = headers;
    }
  }
  return config;
});
 * 
 */
// ============================================================================
// NEED TO DO CORPUS SAMPLER BEFORE THIS IS USABLE
// COMPRESSION — native Compression Streams API wrapper with runtime format
// detection, skip-threshold, and already-compressed detection.
//
// KNOWN GAP (real, not fixable without a real dependency): no custom
// dictionary support. The native API has no dictionary parameter at all —
// closing that properly needs a WASM codec like zstd-wasm as an actual
// dependency. Not solved here; flagged, not faked.

import { CompressFormat, COMPRESSIONCompressionConfig, CorpusSample, SamplerConfig } from "../../types/index.js";

// ============================================================================
const MAGIC_BYTES: Array<{ bytes: number[]; label: string }> = [
    { bytes: [0x1f, 0x8b], label: 'gzip' },
    { bytes: [0x50, 0x4b, 0x03, 0x04], label: 'zip' },
    { bytes: [0xff, 0xd8, 0xff], label: 'jpeg' },
    { bytes: [0x89, 0x50, 0x4e, 0x47], label: 'png' },
    { bytes: [0x28, 0xb5, 0x2f, 0xfd], label: 'zstd' },
];
export class COMPRESSION {
    private opts: Required<COMPRESSIONCompressionConfig>;
    private formatSupportCache = new Map<CompressFormat, boolean>();
    private bestFormatCache: CompressFormat | null = null;
    private sampler?: CorpusSampler;
    constructor(config: COMPRESSIONCompressionConfig = {}) {
        this.opts = {
            threshold: 256,
            formatPriority: ['zstd', 'brotli', 'gzip', 'deflate', 'deflate-raw'],
            ...config,
        };
        if (typeof CompressionStream === 'undefined') {
            throw new Error('COMPRESSION requires native CompressionStream support (Node 18+, modern browsers)');
        }
    }
    // -- format detection -------------------------------------------------
    async isFormatSupported(format: CompressFormat): Promise<boolean> {
        if (this.formatSupportCache.has(format)) return this.formatSupportCache.get(format)!;
        let supported: boolean;
        try {
            // constructing is enough to probe — invalid formats throw synchronously
            // eslint-disable-next-line no-new
            new CompressionStream(format as any);
            supported = true;
        } catch {
            supported = false;
        }
        this.formatSupportCache.set(format, supported);
        return supported;
    }
    async bestFormat(): Promise<CompressFormat> {
        if (this.bestFormatCache) return this.bestFormatCache;
        for (const format of this.opts.formatPriority) {
            if (await this.isFormatSupported(format)) {
                this.bestFormatCache = format;
                return format;
            }
        }
        // gzip is part of the original spec and effectively universal —
        // safe floor if somehow nothing else probed true
        this.bestFormatCache = 'gzip';
        return 'gzip';
    }
    isAlreadyCompressed(bytes: Uint8Array): boolean {
        return MAGIC_BYTES.some(({ bytes: sig }) =>
            sig.every((byte, i) => bytes[i] === byte),
        );
    }
    // -- byte-level API -----------------------------------------------------
    async compress(input: string | ArrayBuffer | Uint8Array | Blob, opts: { format?: CompressFormat; threshold?: number } = {},): Promise<Uint8Array | null> {
        const bytes = await this.toBytes(input);
        this.sampler?.capture(bytes);

        const threshold = opts.threshold ?? this.opts.threshold;

        if (bytes.byteLength < threshold) return null;         // not worth compressing
        if (this.isAlreadyCompressed(bytes)) return null;       // already compressed upstream

        const format = opts.format ?? (await this.bestFormat());
        const cs = new CompressionStream(format as any);
        const compressedStream = new Blob([bytes as Uint8Array<ArrayBuffer>]).stream().pipeThrough(cs);
        // const compressedStream = new Blob([bytes]).stream().pipeThrough(cs);
        const result = await this.streamToBytes(compressedStream);

        // guard: if compression didn't actually help (small/incompressible data,
        // or format overhead exceeds the win), return null and let the caller
        // send the original bytes uncompressed instead
        return result.byteLength < bytes.byteLength ? result : null;
    }
    async decompress(input: Uint8Array | ArrayBuffer | Blob, format: CompressFormat): Promise<Uint8Array> {
        const bytes = await this.toBytes(input);
        const ds = new DecompressionStream(format as any);
        const decompressedStream = new Blob([bytes as Uint8Array<ArrayBuffer>]).stream().pipeThrough(ds);
        return this.streamToBytes(decompressedStream);
    }
    async compressText(str: string, opts?: { format?: CompressFormat; threshold?: number }): Promise<Uint8Array | null> {
        return this.compress(new TextEncoder().encode(str), opts);
    }
    async decompressToText(bytes: Uint8Array, format: CompressFormat): Promise<string> {
        const decompressed = await this.decompress(bytes, format);
        return new TextDecoder().decode(decompressed);
    }
    // -- stream-level API (for large payloads, upload streaming, etc.) --------
    compressStream(input: ReadableStream, format: CompressFormat): ReadableStream {
        return input.pipeThrough(new CompressionStream(format as any));
    }
    decompressStream(input: ReadableStream, format: CompressFormat): ReadableStream {
        return input.pipeThrough(new DecompressionStream(format as any));
    }
    // -- encoding helpers -------------------------------------------------
    toBase64(bytes: Uint8Array): string {
        let binary = '';
        for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
        return typeof btoa !== 'undefined' ? btoa(binary) : Buffer.from(bytes).toString('base64');
    }
    fromBase64(str: string): Uint8Array {
        if (typeof atob !== 'undefined') {
            const binary = atob(str);
            const bytes = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
            return bytes;
        }
        return new Uint8Array(Buffer.from(str, 'base64'));
    }
    // -- internals ----------------------------------------------------------
    private async toBytes(input: string | ArrayBuffer | Uint8Array | Blob): Promise<Uint8Array> {
        if (typeof input === 'string') return new TextEncoder().encode(input);
        if (input instanceof Uint8Array) return input;
        if (input instanceof ArrayBuffer) return new Uint8Array(input);
        if (input instanceof Blob) return new Uint8Array(await input.arrayBuffer());
        throw new Error('Unsupported input type for compression');
    }
    private async streamToBytes(stream: ReadableStream<Uint8Array>): Promise<Uint8Array> {
        const reader = stream.getReader();
        const chunks: Uint8Array[] = [];
        let total = 0;
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            chunks.push(value);
            total += value.length;
        }
        const out = new Uint8Array(total);
        let offset = 0;
        for (const chunk of chunks) { out.set(chunk, offset); offset += chunk.length; }
        return out;
    }
}
/** 

 */
// #endregion
// #region ███████████████ CORPUS SAMPLER █ ❗ NEEDS ATTN ❗ ███████████████████████████
// ============================================================================
// CorpusSampler — captures real traffic for offline zstd dictionary training.
// Hooks into COMPRESSION.compress() at the raw-bytes stage, before the
// size-threshold check, so small/repetitive messages aren't excluded.
// ============================================================================
/**
const sampler = new CorpusSampler({
  sampleRate: 0.02,           // 2% of all traffic — plenty at bus volume, keeps overhead negligible
  maxPerBucket: 300,
  redact: (parsed) => {
    // your actual redaction — knows your real CQRS/WS/DIFFPATCH shapes,
    // the default above is deliberately too conservative to use as-is
    if (parsed.p?.token || parsed.p?.password) return null;
    return parsed;
  },
  flush: async (batch) => {
    await this.axios.post('/internal/corpus-samples', batch); // wherever you want it landing
  },
});

const compression = new COMPRESSION({ threshold: 256, sampler: { enabled: true, ...samplerOpts } });
 * 
 */
function defaultBucketOf(bytes: Uint8Array): string {
    try {
        const text = new TextDecoder().decode(bytes);
        const parsed = JSON.parse(text);
        if (parsed && typeof parsed === 'object') {
            // shape signature: type + sorted top-level keys, not values
            const type = parsed.type ?? parsed._t ?? 'unknown';
            const keys = Object.keys(parsed).sort().join(',');
            return `${type}:${keys}`;
        }
    } catch {
        /* not JSON — bucket by rough size instead */
    }
    return `binary:${Math.floor(bytes.length / 100) * 100}`;
}
function defaultRedact(parsed: any): any {
    // fail-closed by default: only known-safe top-level keys pass through.
    // callers should override this with something that actually understands
    // their p shapes — this default is intentionally conservative.
    const SAFE_KEYS = new Set(['type', '_t', 'entityKey', 'topic', 'method', 'status']);
    if (!parsed || typeof parsed !== 'object') return null;
    const out: any = {};
    for (const key of Object.keys(parsed)) {
        if (SAFE_KEYS.has(key)) out[key] = parsed[key];
    }
    return Object.keys(out).length ? out : null;
}
export class CorpusSampler {
    private opts: Required<Omit<SamplerConfig, 'redact'>> & { redact: SamplerConfig['redact'] };
    private buckets = new Map<string, number>();
    private queue: CorpusSample[] = [];
    private flushTimer: any = null;

    constructor(config: SamplerConfig) {
        this.opts = {
            enabled: true,
            sampleRate: 0.05,
            maxPerBucket: 200,
            bucketBy: defaultBucketOf,
            redact: defaultRedact,
            flushIntervalMs: 30_000,
            maxBatchSize: 500,
            ...config,
        };
        if (this.opts.enabled) this.armFlushTimer();
    }

    /** Call this with raw pre-compression bytes. Safe to call unconditionally — it self-throttles. */
    capture(bytes: Uint8Array): void {
        if (!this.opts.enabled) return;
        if (Math.random() > this.opts.sampleRate) return;

        const bucket = this.opts.bucketBy(bytes);
        const bucketCount = this.buckets.get(bucket) ?? 0;
        if (bucketCount >= this.opts.maxPerBucket) return; // bucket full, skip — keeps corpus balanced

        let toStore: Uint8Array = bytes;

        if (this.opts.redact) {
            try {
                const text = new TextDecoder().decode(bytes);
                const parsed = JSON.parse(text);
                const redacted = this.opts.redact(parsed);
                if (redacted === null) return; // fail-closed: caller said don't keep this one
                toStore = new TextEncoder().encode(JSON.stringify(redacted));
            } catch {
                return; // not JSON and a redactor is configured — can't safely verify it's clean, so drop it
            }
        }

        this.buckets.set(bucket, bucketCount + 1);
        this.queue.push({
            bucket,
            bytes: this.toBase64(toStore),
            capturedAt: Date.now(),
        });

        if (this.queue.length >= this.opts.maxBatchSize) this.flushNow();
    }

    async flushNow(): Promise<void> {
        if (!this.queue.length) return;
        const batch = this.queue;
        this.queue = [];
        try {
            await this.opts.flush(batch);
        } catch {
            // put it back on failure, but don't grow unbounded — drop oldest if still over cap
            this.queue = [...batch, ...this.queue].slice(-this.opts.maxBatchSize);
        }
    }

    stats(): { totalQueued: number; buckets: number; perBucket: Record<string, number> } {
        return {
            totalQueued: this.queue.length,
            buckets: this.buckets.size,
            perBucket: Object.fromEntries(this.buckets),
        };
    }

    destroy(): void {
        if (this.flushTimer) clearInterval(this.flushTimer);
        this.flushNow();
    }

    private armFlushTimer(): void {
        this.flushTimer = setInterval(() => this.flushNow(), this.opts.flushIntervalMs);
    }

    private toBase64(bytes: Uint8Array): string {
        let binary = '';
        for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
        return typeof btoa !== 'undefined' ? btoa(binary) : Buffer.from(bytes).toString('base64');
    }
}
// #endregion
