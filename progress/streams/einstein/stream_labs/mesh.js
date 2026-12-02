export function pipeStream(source, ...operators) {
    return operators.reduce((acc, operator) => operator(acc), source);
}
export function mapStream(transform) {
    return (source) => {
        return (handler) => {
            let index = 0;
            return source(async (chunk) => {
                try {
                    const result = await transform(chunk, index++);
                    handler(result);
                }
                catch (err) {
                    console.error('[Mesh:Map] Transformation failed:', err);
                }
            });
        };
    };
}
export function filterStream(predicate) {
    return (source) => {
        return (handler) => {
            let index = 0;
            return source(async (chunk) => {
                try {
                    const passes = await predicate(chunk, index++);
                    if (passes) {
                        handler(chunk);
                    }
                }
                catch (err) {
                    console.error('[Mesh:Filter] Predicate evaluation failed:', err);
                }
            });
        };
    };
}
export function bufferCountStream(size) {
    return (source) => {
        return (handler) => {
            let buffer = [];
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
