export type StreamChunk<T = any> = T;
export type OperatorFunction<T, R> = (inputSource: (handler: (val: T) => void) => UnsubscribeFn) => (handler: (val: R) => void) => UnsubscribeFn;
type UnsubscribeFn = () => void;


export function pipeStream<T>(
    source: (handler: (val: T) => void) => UnsubscribeFn,
    ...operators: OperatorFunction<any, any>[]
): (handler: (val: any) => void) => UnsubscribeFn {
    return operators.reduce((acc, operator) => operator(acc), source);
}


export function mapStream<T, R>(transform: (chunk: T, index: number) => R | Promise<R>): OperatorFunction<T, R> {
    return (source) => {
        return (handler) => {
            let index = 0;
            return source(async (chunk) => {
                try {
                    const result = await transform(chunk, index++);
                    handler(result);
                } catch (err) {
                    console.error('[Mesh:Map] Transformation failed:', err);
                }
            });
        };
    };
}

export function filterStream<T>(predicate: (chunk: T, index: number) => boolean | Promise<boolean>): OperatorFunction<T, T> {
    return (source) => {
        return (handler) => {
            let index = 0;
            return source(async (chunk) => {
                try {
                    const passes = await predicate(chunk, index++);
                    if (passes) {
                        handler(chunk);
                    }
                } catch (err) {
                    console.error('[Mesh:Filter] Predicate evaluation failed:', err);
                }
            });
        };
    };
}

export function bufferCountStream<T>(size: number): OperatorFunction<T, T[]> {
    return (source) => {
        return (handler) => {
            let buffer: T[] = [];
            return source((chunk) => {
                buffer.push(chunk);
                if (buffer.length >= size) {
                    handler([...buffer]);
                    buffer = [];
                }
            });
        };
    };
}
