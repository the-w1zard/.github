
type QueueOptions = {
    concurrent?: number;
    retry?: number;
    timeout?: number;
    priority?: boolean;
    onError?: (error: Error, task: any) => void;
    onComplete?: (result: any) => void;
    onChange?: () => void;
};

type QueueTask<T> = {
    fn: () => Promise<T>;
    priority?: number;
    resolve: (value: T) => void;
    reject: (error: Error) => void;
    label?: string;
};

class Queue {
    private options: Required<QueueOptions>;
    private tasks: QueueTask<any>[] = [];
    private running: QueueTask<any>[] = [];
    private isPaused = false;

    constructor(optionsOrConcurrent: number | QueueOptions = 1) {
        const opts = typeof optionsOrConcurrent === 'number'
            ? { concurrent: optionsOrConcurrent }
            : optionsOrConcurrent;

        this.options = {
            concurrent: opts.concurrent ?? 1,
            retry: opts.retry ?? 0,
            timeout: opts.timeout ?? 0,
            priority: opts.priority ?? false,
            onError: opts.onError ?? (() => {}),
            onComplete: opts.onComplete ?? (() => {}),
            onChange: opts.onChange ?? (() => {})
        };
    }

    async run<T>(taskOrTasks: (() => Promise<T>) | (() => Promise<T>)[], taskOptions?: { priority?: number; label?: string }): Promise<T | T[]> {
        if (Array.isArray(taskOrTasks)) {
            return Promise.all(taskOrTasks.map(fn => this.add(fn, taskOptions)));
        }
        return this.add(taskOrTasks, taskOptions);
    }

    private add<T>(fn: () => Promise<T>, taskOptions?: { priority?: number; label?: string }): Promise<T> {
        return new Promise((resolve, reject) => {
            const task: QueueTask<T> = {
                fn,
                priority: taskOptions?.priority ?? 0,
                label: taskOptions?.label,
                resolve,
                reject
            };

            if (this.options.priority) {
                const insertIndex = this.tasks.findIndex(t => (t.priority ?? 0) < task.priority);
                if (insertIndex === -1) {
                    this.tasks.push(task);
                } else {
                    this.tasks.splice(insertIndex, 0, task);
                }
            } else {
                this.tasks.push(task);
            }

            this.options.onChange();
            this.process();
        });
    }

    private async process() {
        if (this.isPaused) return;
        if (this.running.length >= this.options.concurrent) return;
        if (this.tasks.length === 0) return;

        const task = this.tasks.shift()!;
        this.running.push(task);
        this.options.onChange();

        try {
            const result = await this.executeWithRetry(task.fn);
            task.resolve(result);
            this.options.onComplete(result);
        } catch (error) {
            task.reject(error as Error);
            this.options.onError(error as Error, task);
        } finally {
            this.running = this.running.filter(t => t !== task);
            this.options.onChange();
            this.process();
        }
    }

    private async executeWithRetry<T>(fn: () => Promise<T>, attempt = 0): Promise<T> {
        try {
            if (this.options.timeout > 0) {
                return await this.withTimeout(fn(), this.options.timeout);
            }
            return await fn();
        } catch (error) {
            if (attempt < this.options.retry) {
                return this.executeWithRetry(fn, attempt + 1);
            }
            throw error;
        }
    }

    private withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
        return Promise.race([
            promise,
            new Promise<T>((_, reject) =>
                setTimeout(() => reject(new Error('Timeout')), ms)
            )
        ]);
    }

    removeAt(index: number) {
        if (index < 0 || index >= this.tasks.length) return;
        const [task] = this.tasks.splice(index, 1);
        task.reject(new Error('Removed from queue'));
        this.options.onChange();
    }

    moveUp(index: number) {
        if (index <= 0 || index >= this.tasks.length) return;
        [this.tasks[index - 1], this.tasks[index]] = [this.tasks[index], this.tasks[index - 1]];
        this.options.onChange();
    }

    moveDown(index: number) {
        if (index < 0 || index >= this.tasks.length - 1) return;
        [this.tasks[index], this.tasks[index + 1]] = [this.tasks[index + 1], this.tasks[index]];
        this.options.onChange();
    }

    moveToNext(index: number) {
        if (index <= 0 || index >= this.tasks.length) return;
        const [task] = this.tasks.splice(index, 1);
        this.tasks.unshift(task);
        this.options.onChange();
    }

    moveToLast(index: number) {
        if (index < 0 || index >= this.tasks.length - 1) return;
        const [task] = this.tasks.splice(index, 1);
        this.tasks.push(task);
        this.options.onChange();
    }

    start() {
        this.isPaused = false;
        this.process();
    }

    stop() {
        this.isPaused = true;
    }

    clear() {
        this.tasks = [];
        this.options.onChange();
    }

    flush() {
        const pending = [...this.tasks];
        this.tasks = [];
        pending.forEach(task => task.reject(new Error('Queue flushed')));
        this.options.onChange();
    }

    peek() { return this.tasks[0]; }
    peekAll() { return [...this.tasks]; }
    getRunning() { return [...this.running]; }

    get size() { return this.tasks.length; }
    get isEmpty() { return this.tasks.length === 0; }
    get isRunning() { return this.running.length > 0; }
    get isPausedState() { return this.isPaused; }
    get pending() { return this.tasks.length; }
    get active() { return this.running.length; }

    setOptions(newOptions: Partial<QueueOptions>) {
        this.options = { ...this.options, ...newOptions };
    }
}

type QueueFunction = {
    <T>(taskOrTasks: (() => Promise<T>) | (() => Promise<T>)[], taskOptions?: { priority?: number; label?: string }): Promise<T | T[]>;
    start: () => void;
    stop: () => void;
    clear: () => void;
    flush: () => void;
    peek: () => QueueTask<any> | undefined;
    peekAll: () => QueueTask<any>[];
    getRunning: () => QueueTask<any>[];
    removeAt: (index: number) => void;
    moveUp: (index: number) => void;
    moveDown: (index: number) => void;
    moveToNext: (index: number) => void;
    moveToLast: (index: number) => void;
    setOptions: (opts: Partial<QueueOptions>) => void;
    readonly size: number;
    readonly isEmpty: boolean;
    readonly isRunning: boolean;
    readonly isPausedState: boolean;
    readonly pending: number;
    readonly active: number;
};

export function queue(options?: number | QueueOptions): QueueFunction {
    const q = new Queue(options);

    const runFn = <T>(taskOrTasks: (() => Promise<T>) | (() => Promise<T>)[], taskOptions?: { priority?: number; label?: string }) => {
        return q.run(taskOrTasks, taskOptions);
    };

    runFn.start = () => q.start();
    runFn.stop = () => q.stop();
    runFn.clear = () => q.clear();
    runFn.flush = () => q.flush();
    runFn.peek = () => q.peek();
    runFn.peekAll = () => q.peekAll();
    runFn.getRunning = () => q.getRunning();
    runFn.removeAt = (i: number) => q.removeAt(i);
    runFn.moveUp = (i: number) => q.moveUp(i);
    runFn.moveDown = (i: number) => q.moveDown(i);
    runFn.moveToNext = (i: number) => q.moveToNext(i);
    runFn.moveToLast = (i: number) => q.moveToLast(i);
    runFn.setOptions = (opts: Partial<QueueOptions>) => q.setOptions(opts);

    Object.defineProperty(runFn, 'size', { get: () => q.size });
    Object.defineProperty(runFn, 'isEmpty', { get: () => q.isEmpty });
    Object.defineProperty(runFn, 'isRunning', { get: () => q.isRunning });
    Object.defineProperty(runFn, 'isPausedState', { get: () => q.isPausedState });
    Object.defineProperty(runFn, 'pending', { get: () => q.pending });
    Object.defineProperty(runFn, 'active', { get: () => q.active });

    return runFn as QueueFunction;
}



/**type QueueOptions = {
    concurrent?: number;
    retry?: number;
    timeout?: number;
    priority?: boolean;
    onError?: (error: Error, task: any) => void;
    onComplete?: (result: any) => void;
};

type QueueTask<T> = {
    fn: () => Promise<T>;
    priority?: number;
    resolve: (value: T) => void;
    reject: (error: Error) => void;
};

class Queue {
    private options: Required<QueueOptions>;
    private tasks: QueueTask<any>[] = [];
    private running: QueueTask<any>[] = [];
    private isPaused = false;

    constructor(optionsOrConcurrent: number | QueueOptions = 1) {
        const opts = typeof optionsOrConcurrent === 'number'
            ? { concurrent: optionsOrConcurrent }
            : optionsOrConcurrent;

        this.options = {
            concurrent: opts.concurrent ?? 1,
            retry: opts.retry ?? 0,
            timeout: opts.timeout ?? 0,
            priority: opts.priority ?? false,
            onError: opts.onError ?? (() => { }),
            onComplete: opts.onComplete ?? (() => { })
        };
    }

    async run<T>(taskOrTasks: (() => Promise<T>) | (() => Promise<T>)[], taskOptions?: { priority?: number }): Promise<T | T[]> {
        if (Array.isArray(taskOrTasks)) {
            return Promise.all(taskOrTasks.map(fn => this.add(fn, taskOptions)));
        }
        return this.add(taskOrTasks, taskOptions);
    }

    private add<T>(fn: () => Promise<T>, taskOptions?: { priority?: number }): Promise<T> {
        return new Promise((resolve, reject) => {
            const task: QueueTask<T> = {
                fn,
                priority: taskOptions?.priority ?? 0,
                resolve,
                reject
            };

            if (this.options.priority) {
                const insertIndex = this.tasks.findIndex(t => (t.priority ?? 0) < task.priority);
                if (insertIndex === -1) {
                    this.tasks.push(task);
                } else {
                    this.tasks.splice(insertIndex, 0, task);
                }
            } else {
                this.tasks.push(task);
            }

            this.process();
        });
    }

    private async process() {
        if (this.isPaused) return;
        if (this.running.length >= this.options.concurrent) return;
        if (this.tasks.length === 0) return;

        const task = this.tasks.shift()!;
        this.running.push(task);

        try {
            const result = await this.executeWithRetry(task.fn);
            task.resolve(result);
            this.options.onComplete(result);
        } catch (error) {
            task.reject(error as Error);
            this.options.onError(error as Error, task);
        } finally {
            this.running = this.running.filter(t => t !== task);
            this.process();
        }
    }

    private async executeWithRetry<T>(fn: () => Promise<T>, attempt = 0): Promise<T> {
        try {
            if (this.options.timeout > 0) {
                return await this.withTimeout(fn(), this.options.timeout);
            }
            return await fn();
        } catch (error) {
            if (attempt < this.options.retry) {
                return this.executeWithRetry(fn, attempt + 1);
            }
            throw error;
        }
    }

    private withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
        return Promise.race([
            promise,
            new Promise<T>((_, reject) =>
                setTimeout(() => reject(new Error('Timeout')), ms)
            )
        ]);
    }

    start() {
        this.isPaused = false;
        this.process();
    }

    stop() {
        this.isPaused = true;
    }

    clear() {
        this.tasks = [];
    }

    flush() {
        const pending = [...this.tasks];
        this.tasks = [];
        pending.forEach(task => task.reject(new Error('Queue flushed')));
    }

    peek() {
        return this.tasks[0];
    }

    peekAll() {
        return [...this.tasks];
    }

    get size() {
        return this.tasks.length;
    }

    get isEmpty() {
        return this.tasks.length === 0;
    }

    get isRunning() {
        return this.running.length > 0;
    }

    get pending() {
        return this.tasks.length;
    }

    get active() {
        return this.running.length;
    }

    setOptions(newOptions: Partial<QueueOptions>) {
        this.options = { ...this.options, ...newOptions };
    }
}

type QueueFunction = {
    <T>(taskOrTasks: (() => Promise<T>) | (() => Promise<T>)[], taskOptions?: { priority?: number }): Promise<T | T[]>;
    start: () => void;
    stop: () => void;
    clear: () => void;
    flush: () => void;
    peek: () => QueueTask<any> | undefined;
    peekAll: () => QueueTask<any>[];
    setOptions: (opts: Partial<QueueOptions>) => void;
    readonly size: number;
    readonly isEmpty: boolean;
    readonly isRunning: boolean;
    readonly pending: number;
    readonly active: number;
};

export function queue(options?: number | QueueOptions): QueueFunction {
    const q = new Queue(options);

    const runFn = <T>(taskOrTasks: (() => Promise<T>) | (() => Promise<T>)[], taskOptions?: { priority?: number }) => {
        return q.run(taskOrTasks, taskOptions);
    };

    runFn.start = () => q.start();
    runFn.stop = () => q.stop();
    runFn.clear = () => q.clear();
    runFn.flush = () => q.flush();
    runFn.peek = () => q.peek();
    runFn.peekAll = () => q.peekAll();
    runFn.setOptions = (opts: Partial<QueueOptions>) => q.setOptions(opts);

    Object.defineProperty(runFn, 'size', { get: () => q.size });
    Object.defineProperty(runFn, 'isEmpty', { get: () => q.isEmpty });
    Object.defineProperty(runFn, 'isRunning', { get: () => q.isRunning });
    Object.defineProperty(runFn, 'pending', { get: () => q.pending });
    Object.defineProperty(runFn, 'active', { get: () => q.active });

    return runFn as QueueFunction;
}
 */
