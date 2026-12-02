 

# APPARATIONS

Apparations is exactly what you would need if you were to code offensively, in place of the norm of coding defensivly by constanty checking if things exist. If they don't do blah blah. 

I prefer this type of coding, obviously not everyone does since I seem to be apart of a very small poor of devs in that regard.

What this does is, whenever a fn or a const calls on something, it expects a certain shape, in typescript atleast.

If you were building a solution that you wanted to be agnostic, obviously... every module is not going to be there, every single time. Whenever something does not exist, basically it gives the function EXACTLY what it asked for. Sooo... it THINKS it got the correct thing, then it goes to run it... nothing fucking happens, and more importantly it does not throw or error out. It just... continues to execute as if nothing weird had happened. From the viewpoint of the code itself, it got what it asked for, and it ran... what it was supposed to. It doesn't care what actually happens as long as it doesn't blow up in its face, lol.


<details><summary><strong><span style="font-size: 16px; font-family: monospace">[APPARATION]</span> </strong></summary>

```tsx
// 🔹 ANY type (interfaces, classes, objects, primitives)
Apparation.any<T>()                    // → satisfies ANY type T

// 🔹 Promise of any type
Apparation.promise<T>()                // → satisfies Promise<T>

// 🔹 Promise<boolean> (common use case)
Apparation.booleanPromise()            // → satisfies Promise<boolean>

// 🔹 void (no return value)
Apparation.void()                      // → satisfies void

// 🔹 Function that returns T
Apparation.func<T>()                   // → satisfies () => T

// 🔹 Function that returns void
Apparation.funcVoid()                  // → satisfies () => void

// 🔹 ANY type with method chaining support
Apparation.universal<T>()              // → satisfies ANY type T (supports chaining)

// 🔹 ANY type (simpler version)
Apparation.simpleNoop<T>()             // → satisfies ANY type T

// 🔹 Promise of any type
Apparation.noopPromise<T>()            // → satisfies Promise<T>

// 🔹 Promise<boolean>
Apparation.noopBooleanPromise()        // → satisfies Promise<boolean>

// 🔹 void
Apparation.noopVoid()                  // → satisfies void

// 🔹 Function that returns T
Apparation.noopFunction<T>()           // → satisfies () => T 

// For complicated types
 else {
      const msg = '[ENABLE_WS_DEV_SERVER is not set to true]'; console.log(msg);
      const universal = Apparation.universal<CSEAdapter>();
      type AdapterSendPayload = any;
      universal.send({ type: 'message', data: 'hello' } as AdapterSendPayload);
      universal.onMessage(() => { });
      universal.onConnect?.(() => { });
      universal.onDisconnect?.(() => { });
      return universal
    }

    else {
      const msg = '[ENABLE_WS_DEV_SERVER is not set to true]'; console.log(msg);
    }
```


</details>
<br>


The second purpose of this file is to house all the type alias... I am so happy I did this. This is one of the many features that is more tuned to... more experienced devs who write a lot type script and want to put th etime in memorizing this because it saves you an incredible amount of time, and not just over multiple apps... but even a single one.

For example, I had just pruned a bunch of characters and replaced them with alias I had come up with. All in all, I globally search and replaced about... 13 words, and in just those 13 words I had removed 200,000 characters. Not including what is on the alias table that is bolow. Trust me when I say this, it does not matter what skill level you are now, taking the time to memorize this... omg, it says time, typing... not to mention your code is much more compact coding this way.

<!--   < 
&lt;
-->
<!--   >
&gt;
-->
<!--   =>
=&gt;
-->
<!--   =>
=&gt;
-->


<!--
</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>
<br>&nbsp;&nbsp;&nbsp;&nbsp;
&nbsp;&nbsp;&nbsp;&nbsp;
<br>
-->
### [MAYBE PROMISE]


```tsx
export type MaybePromise<R = any> = R;
export function MaybePromise<R = any>(v: R): MaybePromise {
    return v !== undefined ? v as R : Promise.resolve(v) as Promise<R> 
}
```

<details><summary><strong><span style="font-size: 16px; font-family: monospace">[EXPLOITING JAVASCRIPTS SMALL RUNTIME WINDOW...]</span> </strong></summary>

 
> [!NOTE]
>
> No... it is actually written correctly, and intentionally. 
>
> No... don't think about rearranging the logic gate so that the promise lands first... by doing jsut that, you will break it.
>
> When javascript walks over code... await does not actually trigger the promise function process. In order for it to start... it actually needs to be triggered by the promise fn call itself in order for it to start the god awful async process and slaming your performance with it. Luckily, javascript is ENTIRELY blind to the word await and with that we can take advantage of the fact that requirement. 
>
> By placing the PROMISE... BEHIND... a logic gate, not a async / await combo... this ensures that there is no chance of javascript actually seeing or getting triggered by the promise that is actually inside the fn body.
>
> The reason for a promise helps with the remainder of the problem at solving this issue. If the promise is behind a logic gate AND the function can actually be resolved or satisified entirely before hand... this gives us something truly great. We now have the ability to use a single fn as BOTH an async AND sync fn at the same time. In the simpliest of forms, if you NEED a value, simply await it. Unless you know that you are acquiring the value from a sync function... then you literally do not need to await it all. Both cases work flawlessly with the maybe promise fn, and have yet to hit a single error despite running 100,000's of test and simply put, it now wraps virtually every single fn in the platform that returns a value.
>
> If I hadn't just told you, you would probably never have even noticed, other than the odd time where you receive a value... even when you thought it would not work.
>
> NOW... we have removed the need for half our fns, great! BUTTTT... I'm not someone who would just leave it at that and NOT take advantage of the hole / gap in the platforms functions. 
>
> I had been dealing and palying with reactive streams for a bit... and honestly... what a fucking terrible... everything really. An observer, a consumer... that literelly does nothing in relation as to what it is described to actually be doing as it is in fact a PRODUCER... of data, lol. Not to mention the fact that, each solution... honestly, aren't solutions, but more or less curated tool boxes of horreendously put together api's. During the dev of xxsr and the other portion of the reactive streaming part of the bus, as soon as I had gotten the idea that I did at the time... It was... not even in the same universe in terms of just it being THAT MUCH BETTER... I literally stopped typing the second I thought of it... why continue? If it TRULY sucks that hard and at that level of just... being terrible. 
>
> Buttt... I had an idea for a similar... but MUCH fucking easier idea / solution. 
>
>  
> <details><summary><strong><span style="font-size: 16px; font-family: monospace">[CHAIN...]</span> </strong></summary> 
> 
> ```tsx
> export class Chain<T = A> {
>     public initial_value: T
>     public id: A
>     constructor(value?: A, id?: A) { this.initial_value = value; this.id = id ? id : _sid() }
> 
>     private _use() {
>         return root.DISRUPTOR.useCell(`re_chain_${this.id}`, this.initial_value,)
>     }
> 
>     /* ---------- branch logic ---------- */
>     when(p: boolean | ((v: T) => boolean)) {
>         const [v] = this._use()
>         const ok = typeof p === 'function' ? (p as (v: T) => boolean)(v) : p
>         return {
>             then: (fn: (v: T) => T | Promise<T>) => (ok ? fn(v) : undefined),
>             otherwise: (fn: (v: T) => T | Promise<T>) => (ok ? v : fn(v)),
>         }
>     }
>     if(p: boolean | ((v: T) => boolean)) { return this.when(p) }
> 
>     switch() {
>         const self = this
>         const [v0, setV] = this._use()
>         let matched = false
>         let current: A = v0
>         const view: {
>             case: <V = A>(m: V, fn: (v: T) => T | Promise<T>) => A
>             default: (fn: (v: T) => T | Promise<T>) => Chain<T>
>             done: () => T
>         } = {
>             case: (m, fn) => {
>                 if (!matched && current === m) {
>                     matched = true
>                     current = fn(current) as T
>                     setV(current)
>                     self.initial_value = current
>                 }
>                 return view
>             },
>             default: (fn) => {
>                 if (!matched) {
>                     current = fn(current) as T
>                     setV(current)
>                     self.initial_value = current
>                 }
>                 return self
>             },
>             done: () => current,
>         }
>         return view
>     }
> 
>     guard(p: (v: T) => boolean, e: A = new Error('guard failed')) {
>         const [v] = this._use()
>         if (!p(v)) throw e
>         return this
>     }
> 
>     /* ---------- mutation steps ---------- */
>     set(v: T | ((c: T) => T)) {
>         const [current, setV] = this._use()
>         const next = (typeof v === 'function' ? (v as A)(current) : v) as T
>         setV(next)
>         this.initial_value = next
>         return this
>     }
>     patch(p: Partial<T>) {
>         const [current, setV] = this._use()
>         const next = { ...(current as A), ...(p as A) } as T
>         setV(next)
>         this.initial_value = next
>         return this
>     }
>     merge(o: A) {
>         const [current, setV] = this._use()
>         const next = { ...(current as A), ...(o as A) } as T
>         setV(next)
>         this.initial_value = next
>         return this
>     }
>     tap(fn: (v: T) => A) {
>         const [v] = this._use()
>         fn(v)
>         return this
>     }
>     get<K extends keyof T>(k: K): Chain<T[K]> {
>         const [v] = this._use()
>         return new Chain(v?.[k] as T[K])
>     }
> 
>     /* ---------- async ---------- */
>     then(fn: (v: T) => T | Promise<T>) {
>         const [v] = this._use()
>         return Promise.resolve(v).then(fn).then((next: A) => new Chain(next) as A)
>     }
>     catch(fn: (e: A) => T) {
>         const [v] = this._use()
>         return Promise.resolve(v).catch(fn).then((next: A) => new Chain(next))
>     }
>     retry(fn: (v: T) => Promise<T>, opts: { attempts?: number; baseDelayMs?: number } = {}) {
>         const attempts = opts.attempts ?? 3, base = opts.baseDelayMs ?? 2000
>         const [v0] = this._use()
>         return (async () => {
>             let lastErr: A
>             for (let i = 0; i < attempts; i++) {
>                 try { return new Chain(await fn(v0)) }
>                 catch (e) { lastErr = e; if (i < attempts - 1) await new Promise(r => setTimeout(r, base * 2 ** i)) }
>             }
>             throw lastErr
>         })()
>     }
>     delay(ms: number) { return new Promise<Chain<T>>(r => setTimeout(() => r(this), ms)) }
>     throw(e: A): never { throw e }
> 
>     done(): T {
>         const [v] = this._use()
>         return (typeof v === 'function' ? (v as Function)() : v) as T
>     }
> }
>
> 
> ```
> </details>
>
> ### Core Concept
> 
> The `Chain<T>` class acts as a **fluent builder / monad pattern** for state manipulation. Instead of writing imperative updates or nested callbacks, it allows you to chain synchronous transformations, asynchronous steps, conditional branches, and error handling sequentially against a reactive cell (`root.DISRUPTOR.useCell`).
> 
> ---
> 
> ### Key Architectural Groups
> 
> #### 1. Initialization & Scoping
> 
> * **`constructor(value?: A, id?: A)`**: Initializes the chain with an optional starting value and ID (auto-generated via `_sid()` if omitted).
> * **`_use()`**: Internal helper that hooks into the underlying distributed reactive system to fetch the latest state tuple (`[value, setter]`) for `re_chain_${this.id}`.
> * **`get<K>(k: K)`**: Narrows the current chain context down to a specific nested property, returning a new `Chain<T[K]>`.
> 
> #### 2. Conditional Branching & Guarding
> 
> * **`when(p)` / `if(p)**`: Evaluates a boolean or a predicate function against the current state value. Returns a builder exposing `.then(fn)` and `.otherwise(fn)` for inline branching.
> * **`switch()`**: Provides a declarative pattern-matching syntax. Allows chaining `.case(m, fn)` blocks, a fallback `.default(fn)`, and a `.done()` terminator to compute and commit state transitions.
> * **`guard(p, e)`**: Acts as a defensive assertion. If the predicate `p(v)` fails, it throws an error (`e`, defaulting to `'guard failed'`); otherwise, it passes `this` through for continued chaining.
> 
> #### 3. State Mutations & Side Effects
> 
> * **`set(v)`**: Overwrites the current state or applies a functional updater `(c: T) => T`, committing it back to the underlying cell.
> * **`patch(p)` / `merge(o)**`: Shallow-merges partial object updates into the current state.
> * **`tap(fn)`**: Executes a side-effect (e.g., logging or triggering an external event) using the current value without altering the state itself.
> 
> #### 4. Asynchronous Flow & Resilience
> 
> * **`then(fn)`**: Handles asynchronous transformations by returning a Promise that resolves into a new `Chain` instance.
> * **`catch(fn)`**: Gracefully catches errors within an asynchronous chain and transforms them.
> * **`retry(fn, opts)`**: Implements built-in resilience for async operations, running up to a configurable number of `attempts` with **exponential backoff** (`baseDelayMs * 2 ** i`).
> * **`delay(ms)`**: Pauses the chain execution for a specified duration using a `setTimeout` promise before returning `this`.
> * **`done()`**: Terminates the chain and extracts the final underlying value.
>
> <br>
>
> <details><summary><strong><span style="font-size: 16px; font-family: monospace">[RE CHAIN...]</span> </strong></summary> 
> 
> ```tsx
> export class ReChain<T = A> {
>     public initial_value: A
>     public id: A
>     constructor(value?: A, id?: A) { this.initial_value = value; this.id = id ? id : _sid() }
> 
>     private _use() {
>         return root.DISRUPTOR.useCell(this.initial_value, `re_chain_${this.id}`)
>     }
>     // the ONLY place a value changes hands — a fresh chain, nothing mutated.
>     // write=true means this transformation broadcasts to the store + bus.
>     private step(next: A, write = false): ReChain<A> {
>         if (write) {
>             const [, setV] = this._use();
>             setV(next);
>         }
>         return next instanceof ReChain ? next : new ReChain(next, this.id);
>     }
>     // when/if/switch return a branch view: then and otherwise can BOTH be
>     // written (only one fires, like Chain), and each call returns a fresh
>     // ReChain — nothing mutated, order-independent. ✔ ✘
>     private branch(passed: boolean) {
>         const step = (next: A, write = false) => this.step(next, write);
>         return {
>             then: (fn: A) => (passed ? step(fn(this.done()), true) : this),
>             otherwise: (fn: A) => (passed ? this : step(fn(this.done()), true)),
>             else: (fn: A) => (passed ? this : step(fn(this.done()), true)),
>             done: () => this.done(),
>         };
>     }
>     public when(pred: (v: T) => boolean) {
>         const [v] = this._use()
>         log(`[RE_CHAIN][WHEN]`, { success: '✔', VALUE: v, PRED: pred, }, t.info)
>         return this.branch(!!pred(v));
>     }
>     public if(pred: (v: T) => boolean) {
>         const [v] = this._use()
>         log(`[RE_CHAIN][IF]`, { success: '✔', VALUE: v, PRED: pred, }, t.info)
>         return this.branch(!!pred(v));
>     }
>     public switch() {
>         const [v, setV] = this._use()
>         let matched = false;
>         let out: ReChain<A> = this;
>         log(`[RE_CHAIN][SWITCH]`, { success: '✔', VALUE: v, }, t.info)
>         const self = this
>         return {
>             case(val: A, fn: A) {
>                 if (!matched && (v === val || Object.is(v, val))) {
>                     matched = true;
>                     const next = fn(v);
>                     setV(next); // write-through ✔
>                     out = new ReChain(next, self.id);
>                 }
>                 return self;
>             },
>             default(fn: A) {
>                 if (!matched) {
>                     const next = fn(v);
>                     setV(next); // write-through ✔
>                     out = new ReChain(next, self.id);
>                 }
>                 return self;
>             },
>             done: () => out.done(),
>         };
>     }
>     public gate(pred: (v: T) => boolean): this {
>         const [v] = this._use()
>         if (!pred(v)) {
>             const err: A = new Error('[Chain.gate] predicate failed');
>             err.value = v;
>             log(`[RE_CHAIN][GATE]`, { success: '✘', VALUE: v, PRED: pred, ERROR: err }, t.error)
>             throw err;
>         }
>         log(`[RE_CHAIN][GATE]`, { success: '✔', VALUE: v, PRED: pred, }, t.info)
>         return this;
>     }
>     public guard(pred: (v: T) => boolean, onFail?: (v: T) => A) {
>         const [v, setV] = this._use()
>         if (pred(v)) return this;
>         const fallback = onFail ? onFail(v) : v;
>         setV(fallback); // write-through ✔
>         return this.step(fallback);
>     }
>     public tap(fn: (v: T) => A) {
>         const [v] = this._use()
>         fn(v);
>         return this;
>     }
>     public set(k: string, val: A) {
>         const [v, setV] = this._use()
>         const next = { ...v, [k]: val };
>         setV(next); // write-through ✔
>         return this.step(next);
>     }
>     public patch(obj: object) {
>         const [v, setV] = this._use()
>         const next = { ...v, ...obj };
>         setV(next); // write-through ✔
>         return this.step(next);
>     }
>     public get(k: string) {
>         const [v] = this._use()
>         return this.step(v?.[k]);
>     }
>     public merge(other: A) {
>         const [v, setV] = this._use()
>         const next = { ...v, ...(other?.initial_value ?? other) };
>         setV(next); // write-through ✔
>         return this.step(next);
>     }
>     public delay(ms: number): Promise<ReChain<T>> {
>         return new Promise((resolve) => setTimeout(() => resolve(this), ms));
>     }
>     public throw(err: A): never {
>         throw err instanceof Error ? err : new Error(String(err));
>     }
>     public retry(attempts: number, delayMs = 100): Promise<T> {
>         return new Promise<T>((resolve, reject) => {
>             let n = 0;
>             const attempt = () => {
>                 const [v] = this._use()
>                 const out = typeof v === 'function' ? (v as Function)() : v;
> 
>                 if (out !== undefined && out !== null) {
>                     Promise.resolve(out).then(resolve, reject);
>                     return;
>                 }
> 
>                 if (n++ >= attempts) {
>                     reject(new Error('[Chain.retry] exhausted'));
>                     return;
>                 }
> 
>                 setTimeout(attempt, delayMs);
>             };
>             attempt();
>         });
>     }
>     public catch<R = never>(onRejected: (e: A) => R | PromiseLike<R>): Promise<T | R> {
>         return this.then(null, onRejected);
>     }
>     public finally(fn: () => A): this {
>         fn();
>         return this;
>     }
>     public then<R = T>(onFulfilled?: ((v: T) => R | PromiseLike<R>) | null, onRejected?: ((e: A) => R | PromiseLike<R>) | null,): Promise<T | R> {
>         const [v] = this._use()
>         const raw = typeof v === 'function' ? (v as Function)() : v;
>         return Promise.resolve(raw).then(onFulfilled as A, onRejected);
>     }
>     public done(): T {
>         const [v] = this._use()
>         return (typeof v === 'function' ? (v as Function)() : v) as T;
>     }
> }
> ```
> </details> 
> 
> ### Core Enhancements & Architecture
> 
> Compared to the initial version, `ReChain` introduces three major structural upgrades:
> 
> * **Centralized State Progression (`step`)**: A single private `step(next, write)` method handles value propagation. It ensures that every transformation cleanly returns a fresh `ReChain` instance tied to the same underlying ID, keeping operations predictable and side-effect contained.
> * **Built-in Observability (`log`)**: Integrated telemetry tags (`[RE_CHAIN][WHEN]`, `[RE_CHAIN][SWITCH]`, `[RE_CHAIN][GATE]`, etc.) track success/failure states, predicates, and values for every major decision point.
> * **Flexible Branching & Fallbacks**: Expanded branch controls (`then`, `otherwise`, `else`) and a forgiving `guard` pattern that supports custom fallback values with write-through persistence.
> 
> ---
> 
> ### Key Functional Groups
> 
> #### 1. Core Mechanics & Flow Control
> 
> * **`constructor(value?, id?)`**: Initializes the chain with a starting value and an ID (auto-generated via `_sid()` if missing).
> * **`_use()`**: Connects to the distributed reactive store via `root.DISRUPTOR.useCell(...)` to fetch the current value and setter.
> * **`step(next, write)`**: The gatekeeper method. If `write` is true, it broadcasts the update to the underlying store; it then wraps the result in a fresh `ReChain` instance.
> 
> #### 2. Conditional Branching & Pattern Matching
> 
> * **`when(pred)` / `if(pred)**`: Evaluates a predicate against the current state value, logs the result, and returns a unified `branch` object.
> * **`branch(passed)`**: Powers inline conditional logic, exposing `.then(fn)`, `.otherwise(fn)`, and `.else(fn)` to execute mutually exclusive paths while preserving chain fluidity.
> * **`switch()`**: Provides a declarative pattern-matching utility. It evaluates `.case(val, fn)` blocks and a `.default(fn)` fallback, applying write-through updates upon a match.
> 
> #### 3. Validation & Safety (`gate` vs `guard`)
> 
> * **`gate(pred)`**: A strict assertion. If the predicate fails, it logs an error containing the offending value and throws an explicit `Error` with value context attached.
> * **`guard(pred, onFail)`**: A resilient alternative. If the predicate fails, it executes an optional `onFail` fallback, writes the fallback value through to the store, and continues the chain.
> 
> #### 4. Mutations & Property Extraction
> 
> * **`set(k, val)`**: Updates a specific key in an object state, writing the change through and returning a stepped chain.
> * **`patch(obj)` / `merge(other)**`: Shallow-merges partial objects or other chain initial values into the current state.
> * **`get(k)`**: Extracts a nested property by key and steps into a new chain context.
> * **`tap(fn)`**: Executes an external side-effect with the current value without altering the state.
> 
> #### 5. Asynchronous & Promise-Like Lifecycle
> 
> * **`then(onFulfilled, onRejected)`**: Bridges synchronous chain values directly into standard JavaScript `Promise` resolution flows.
> * **`catch(onRejected)`**: Handles promise rejections or errors cleanly within the chain sequence.
> * **`retry(attempts, delayMs)`**: Automatically retries resolving null or undefined/failing state outputs up to a specified attempt count with a fixed delay.
> * **`delay(ms)`**: Pauses chain execution for a specified duration using a timeout promise.
> * **`finally(fn)`**: Executes a cleanup or final callback function and passes the chain through.
> * **`done()`**: Terminates the chain pipeline and returns the raw final value.
> 
> ---
> 
> While both classes use a fluent builder pattern, **`ReChain` leans heavily into functional immutability**, whereas the original `Chain` relies on direct, in-place mutation.
> 
> Here is how that plays out in `ReChain`:
> 
> * **Fresh Instances on Every Step:** Every operation that changes or navigates state (`step`, `get`, `set`, `patch`, `merge`, `guard`) wraps the result in a **brand new `ReChain` instance** (`new ReChain(...)`).
> * **Controlled Side-Effects:** The original `Chain` mutates `this.initial_value` in place on almost every method call. `ReChain` isolates all writes strictly through `step(next, write)`, ensuring that intermediate references remain clean, predictable, and order-independent.
> * **Safer Branching:** In `ReChain`, branching methods (`when`, `if`, `switch`) evaluate against the current state snapshot and return distinct branches without polluting the root chain instance unless an explicit write-through occurs.
> 
> It’s a much safer, more composable design for a distributed reactive environment where multiple processes or UI bindings might be observing or branching off the same state tree!

</details>
<br>

### [ALIAS]


<details><summary><strong><span style="font-size: 16px; font-family: monospace">[COMMONLY USED PROP TYPES]</span> </strong></summary>

 
<table style="width:100%; table-layout:fixed; font-family:'Cascadia Code',Consolas,monospace;">
   <tr>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type SlottedResult&lt;S extends string = string&gt; = {<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[K in S]?: string;<br>&nbsp;&nbsp;&nbsp;&nbsp;} & {<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;className?: string;<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;class?: string;<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[key: string]: any;<br>&nbsp;&nbsp;&nbsp;&nbsp;};</code></pre></td>
   <td><pre style="margin:0;white-space:pre-wrap;"><code>interface ScopeOptions {
        k?: any;
        sl?: any;
        ms?: any;
        rt?: any;
    }</code></pre></td>
  </tr>
  <tr>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type CHAIN = "chain" | "rechain";</code></pre></td>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type CELL = "waitFor" | "sub" | "cell" | "none";</code></pre></td>
  </tr>
  <tr>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type STORE = "tc" | "rr" | "auto";</code></pre></td>
   <td><pre style="margin:0;white-space:pre-wrap;"><code>type NamespaceAugment = any;</code></pre></td>
  </tr>
  <tr>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type INI_QD&lt;T = any&gt; = [<br>&nbsp;&nbsp;&nbsp;&nbsp;v?: T, <br>&nbsp;&nbsp;&nbsp;&nbsp;k?: string, <br>&nbsp;&nbsp;&nbsp;&nbsp;sl?: string, <br>&nbsp;&nbsp;&nbsp;&nbsp;ms?: string, <br>&nbsp;&nbsp;&nbsp;&nbsp;rt?: string<br>];</code></pre></td>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>...args: [...INI_QD&lt;T&gt;]<br><br> mailbox&lt;T = any&gt;(...args: [...INI_QD&lt;T&gt;, ]): any</code></pre></td>
  </tr>
  <tr>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type QD_INI = [<br>&nbsp;&nbsp;&nbsp;&nbsp;k: string, <br>&nbsp;&nbsp;&nbsp;&nbsp;v?: any, <br>&nbsp;&nbsp;&nbsp;&nbsp;sl?: string,<br>&nbsp;&nbsp;&nbsp;&nbsp;ms?: string, <br>&nbsp;&nbsp;&nbsp;&nbsp;rt?: string<br>];</code></pre></td>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>...args: [...QD_INI,]<br><br>mailbox(...args: [...QD_INI, ]): any </code></pre></td>
  </tr>
  <tr>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type QD = [ <br>&nbsp;&nbsp;&nbsp;&nbsp;k: string,  <br>&nbsp;&nbsp;&nbsp;&nbsp;sl?: string,  <br>&nbsp;&nbsp;&nbsp;&nbsp;ms?: string,  <br>&nbsp;&nbsp;&nbsp;&nbsp;rt?: string<br>];</code></pre></td>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>...args: [...QD,]<br><br>mailbox(...args: [...QD, ]): any</code></pre></td>
  </tr> 
  <tr>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>public rt: A = THE_WIZARD_ROOT_REG<br>public ms: A = SAURON_MASTER_REG<br>public sl: A = '__SIGNALS__'<br>public k: A = '__SIGNALS__'</code></pre></td>
     <td><pre style="margin:0;white-space:pre-wrap;"><code>type CELL_TYPE = <br>&nbsp;&nbsp;&nbsp;&nbsp;"waitFor" | <br>&nbsp;&nbsp;&nbsp;&nbsp;"sub" |  <br>&nbsp;&nbsp;&nbsp;&nbsp;"cell" | <br>&nbsp;&nbsp;&nbsp;&nbsp;"none";</code></pre></td>
      </tr>
  <tr>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type Wildcard = "*";</code></pre></td>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type W = "*";</code></pre></td>
  </tr>  
</table>

</details>
<br>

<table style="width:100%; table-layout:fixed; font-family:'Cascadia Code',Consolas,monospace;">
 <tr>
    <th align="left">TAKING ADVANTAGE OF CHAIN / RECHAIN / MAYBE PROMISE...</th>
    <th align="left"></th>
  </tr>
 <tr >
    <td><pre style="margin:0;white-space:pre-wrap;"><code>u = undefined<br>uuuu = [this.u, this.u, this.u, this.u]<br>UUUU = [this.sl, this.ms, this.rt]<br>uuu = [this.u, this.u, this.u]<br>UUU = [this.sl, this.ms, this.rt]<br>uu = [this.u, this.u]<br>UU = [this.ms, this.rt]</code></pre></td>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>Setting or usiong objs within the props... when a dev does that, the user has to pay that tax... forever. While some of the props through the platform, I'll agree and admit... some of them are long but they aren't that common. What is common though is props found on the bus due to features like binary, chain, rechain...<br></code></pre></td>
  </tr>
</table>


<details><summary><strong><span style="font-size: 16px; font-family: monospace">[CONTINUE...]</span> </strong></summary>

<table style="width:100%;>
   <tr>
    <td><pre style="margin:0;white-space:pre-wrap;"><code> In addition to the fact that to improve the ergonomics for the 80-90% use case, key is placed first, then value, where applicable the odd time value is first for example atoms/signals due to replacing useRef perfectly. Then the three bus channels, that are always supplied with a default... and it these three defaulted channels is where the pain started to come from. For weeks I looked at obj's... and I just cannot bring myself to set in stone of... we NOW have to pay this tax starting today and every day moving forward.<br>In order to counter balance the two to three ugly/dumb props that, where if you are a user who WANTS to take advantage of chain, reChain and maybe promise, the last one being the biggest... The series of helpers that you see on the left of above labeled as such, uuu, uu, UUU, UU.<br><br>At first I did use actual names/labels... but the really is nothing that you could name these tiny helpers that would provide any value beyond a meaningless label. Instead opting for numbers / symbol format.<br><br>Lowercase for undefined while uppercase provides the default values, and making sure to provide them within an array for ease of use at the call site.<br>Need to cover 3 defaults, UUU, or four UUUU. When you need to just cover the slave, master and root channel keys in order to get to the chain props.<br><br>Using either or... will work as slave, master and root keys WILL NEVER... actually end up with a result of being undefined | null. If you do try to push those values through, the dispatch fn simply overwrite them right before being pushes through the msg queue engine in order to ensure multiplexing is available and enforced for every, single... message. </code></pre></td>
  </tr>
</table>

</details>
<br>



<table style="width:100%; table-layout:fixed; font-family:'Cascadia Code',Consolas,monospace;">
  <tr>
    <th align="left">ALIAS</th>
    <th align="left">ALIAS</th>
  </tr>
  <tr>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type S = string</code></pre></td>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type F = Function | (() =&gt; A);</code></pre></td>
  </tr>
  <tr>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type SY = symbol</code></pre></td>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type I = Iterable&lt;A&gt;;</code></pre></td>
  </tr>
  <tr>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type BU = Buffer</code></pre></td>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type M = Map&lt;A, A&gt;;</code></pre></td>
  </tr>
  <tr>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type A = any</code></pre></td>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type R = Record&lt;S, A&gt;;</code></pre></td>
  </tr>
  <tr>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type V = void</code></pre></td>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type ND = Node;</code></pre></td>
  </tr>
  <tr>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type B = boolean</code></pre></td>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type SET&lt;T = A&gt; = Set&lt;T&gt;;</code></pre></td>
  </tr>
  <tr>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type D = Date</code></pre></td>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type CHAIN = 'chain' | 'rechain';</code></pre></td>
  </tr>
  <tr>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type N = number</code></pre></td>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type O = Object;</code></pre></td>
  </tr>
  <tr>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type AR&lt;T&gt; = Array&lt;T&gt;</code></pre></td>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type SU = string | undefined</code></pre></td>
  </tr>
  <tr>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type P&lt;T = A&gt; = Promise&lt;T&gt;;</code></pre></td>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type XS = any</code></pre></td>
  </tr>
  <tr>
  <td><pre style="margin:0;white-space:pre-wrap;"><code>type UD = undefined</code></pre></td>
<tr><td><pre style="margin:0;white-space:pre-wrap;"><code>type UN = undefined</code></pre></td>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type U = undefined</code></pre></td>
  </tr>
    <tr>
  <td><pre style="margin:0;white-space:pre-wrap;"><code>type NU = null</code></pre></td>
  </tr>
  <tr>
<td><pre style="margin:0;white-space:pre-wrap;"><code>type L = never</code></pre></td>
  </tr>
  <tr>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type E = Error</code></pre></td>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type ERR = Error</code></pre></td>
  
  </tr>
</table>

### Common built-ins

<table style="width: 100%; table-layout: fixed;">   <tr><th>ALIAS</th><th>Common built-ins</th></tr>   <tr><td></td><td><code>type PROM = Promise&lt;A&gt;</code></td></tr>   <tr><td><code>type URI = URL</code></td><td><code>type MAP&lt;K = A, V = A&gt; = Map&lt;K, V&gt;</code></td></tr>   <tr><td><code>type JSONV = JSON</code></td><td><code>type SETOF&lt;T = A&gt; = Set&lt;T&gt;</code></td></tr>   <tr><td><code>type SYM = Symbol</code></td><td><code>type WEAKMAP&lt;K extends O = O, V = A&gt; = WeakMap&lt;K, V&gt;</code></td></tr>   <tr><td><code>type BIG = BigInt</code></td><td><code>type WEAKSET&lt;T extends O = O&gt; = WeakSet&lt;T&gt;</code></td></tr>   <tr><td><code>type REG = RegExp</code></td><td></td></tr> </table>



<!--
// SAURON
// HADRON_COLLIDER
rifts
// RiftRegistry
// RXScheduler
// rerender
// SIGNALS
// Atom
// DRSTimeTravel
// DRSTime
// EMITTER
// DISRUPTOR
TRANSPORT_HUB
// EMITTER_CHAIN
// RESOLUTIONS
Incantations_init
Incantations_Generics_init
Incantations_config_init
-->

### Primitives & common values

<table style="width: 100%; table-layout: fixed; ; font-family: monospace;">
<tr>
<th>ALIAS</th>
<th>Primitives &amp; common values</th>
</tr>
<tr>
<td><code>type NB = bigint</code></td>
<td><pre style="margin:0;white-space:pre-wrap;"><code>type PARAMS&lt;T extends (...args: A) =&gt; A&gt; =
    T extends (...args: infer P) =&gt; A
        ? P
        : never;</code></pre></td>
</tr>

</tr>
<tr>
<td><code>type TUP&lt;T extends A[] = A[]&gt; = [...T]</code></td>
<td><code>type K = keyof A</code></td>
</tr> 
<tr>
  <td><pre style="margin:0;white-space:pre-wrap;"><code>type RT&lt;T extends (...args: A) =&gt; A&gt; =
    T extends (...args: A) =&gt; infer R
        ? R
        : A;</code></pre></td>
    <td><pre style="margin:0;white-space:pre-wrap;"><code>type IT&lt;T extends abstract new (...args: A) =&gt; A&gt; =
    T extends abstract new (...args: A) =&gt; infer R
        ? R
        : A;</code></pre></td>
</tr>
</table>

### Collections

<table style="width: 100%; table-layout: fixed;">   <tr><th>ALIAS</th><th>Collections</th></tr>   <tr><td><code>type WM&lt;K extends O = O, V = A&gt; = WeakMap&lt;K, V&gt;</code></td><td><code>type PI&lt;T, K extends keyof T&gt; =</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>Pick&lt;T, K&gt;</code></td></tr>   <tr><td><code>type WS&lt;T extends O = O&gt; = WeakSet&lt;T&gt;</code></td><td><code>type OM&lt;T, K extends keyof T&gt; =</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>Omit&lt;T, K&gt;</code></td></tr>   <tr><td><code>type RO&lt;T&gt; = Readonly&lt;T&gt;</code></td><td><code>type EX&lt;T, U&gt; = Exclude&lt;T, U&gt;</code></td></tr>   <tr><td><code>type PA&lt;T&gt; = Partial&lt;T&gt;</code></td><td><code>type IN&lt;T, U&gt; = Extract&lt;T, U&gt;</code></td></tr>   <tr><td><code>type RE&lt;T&gt; = Required&lt;T&gt;</code></td><td><code>type NR&lt;T&gt; = NonNullable&lt;T&gt;</code></td></tr> </table>

### Functions & async

<table style="width: 100%; table-layout: fixed;">   <tr><th>ALIAS</th><th>Functions &amp; async</th></tr>   <tr><td><code>type RET&lt;T extends (...args: A) =&gt; A&gt; =</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>ReturnType&lt;T&gt;</code></td><td><code>type FN&lt;</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>T extends (...args: A) =&gt;</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>A = (...args: A) =&gt;</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>A&gt; = T</code></td></tr>   <tr><td><code>type THIS&lt;T extends (this: A, ...args: A) =&gt;</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>A&gt; = ThisParameterType&lt;T&gt;</code></td><td><code>type AS&lt;T = A&gt; = T | Promise&lt;T&gt;</code></td></tr>   <tr><td><code>type CTX&lt;T extends (...args: A) =&gt; A&gt; =</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>OmitThisParameter&lt;T&gt;</code></td><td><code>type PR&lt;T = A&gt; = PromiseLike&lt;T&gt;</code></td></tr>   <tr><td><code>type CON&lt;T&gt; =</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>ConstructorParameters&lt;</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>T extends abstract new (...args: A) =&gt; A</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>? T</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>: never&gt;</code></td><td><code>type ARGS&lt;T extends (...args: A) =&gt; A&gt; =</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>Parameters&lt;T&gt;</code></td></tr>   <tr><td><code>type INST&lt;T&gt; =</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>InstanceType&lt;T extends abstract new (...args: A) =&gt; A ? T : never&gt;</code></td><td></td></tr> </table>

### Objects & properties

<table style="width: 100%; table-layout: fixed;">   <tr><th>ALIAS</th><th>Objects &amp; properties</th></tr>   <tr><td><code>type ROA&lt;T extends A[]&gt; =</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>ReadonlyArray&lt;T[number]&gt;</code></td><td><code>type OBJ&lt;T = A&gt; = { [key: S]: T }</code></td></tr>   <tr><td><code>type KOF&lt;T&gt; = keyof T</code></td><td><code>type DICT&lt;T = A&gt; = Record&lt;S, T&gt;</code></td></tr>   <tr><td><code>type VAL&lt;T&gt; = T[keyof T]</code></td><td><code>type OPT&lt;T&gt; = T | undefined</code></td></tr>   <tr><td><code>type IDX&lt;T&gt; =</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>T extends readonly (infer U)[] ? U : never</code></td><td><code>type NIL&lt;T&gt; = T | null</code></td></tr>   <tr><td><code>type EXT&lt;T&gt; =</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>T extends (infer U)[] ? U : never</code></td><td><code>type MAY&lt;T&gt; = T | null | undefined</code></td></tr>   <tr><td><code>type STR&lt;T&gt; =</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>T extends string ? T : never</code></td><td></td></tr> </table>

### DOM

<table style="width: 100%; table-layout: fixed;">   <tr><th>ALIAS</th><th>DOM</th></tr>   <tr><td><code>type EL = Element</code></td><td><code>type NE = NodeListOf&lt;Element&gt;</code></td></tr>   <tr><td><code>type HE = HTMLElement</code></td><td><code>type FR = DocumentFragment</code></td></tr>   <tr><td><code>type DE = Document</code></td><td><code>type AB = ArrayBuffer</code></td></tr>   <tr><td><code>type WIN = Window</code></td><td><code>type U8 = Uint8Array</code></td></tr>   <tr><td><code>type EV = Event</code></td><td><code>type DV = DataView</code></td></tr>   <tr><td><code>type ME = MouseEvent</code></td><td><code>type BL = Blob</code></td></tr>   <tr><td><code>type KE = KeyboardEvent</code></td><td><code>type FD = FormData</code></td></tr>   <tr><td><code>type PE = PointerEvent</code></td><td><code>type URLT = URL</code></td></tr>   <tr><td><code>type CE = CustomEvent</code></td><td></td></tr> </table>

### Common utility types

<table style="width: 100%; table-layout: fixed;">   <tr><th>ALIAS</th><th>Common utility types</th></tr>   <tr><td><code>type BRAND&lt;T, N extends S&gt; =</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>T &amp; { readonly \_\_brand: N }</code></td><td><code>type DEEPP&lt;T&gt; = T extends O</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>? { [K in keyof T]?: DEEPP&lt;T[K]&gt; }</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>: T</code></td></tr>   <tr><td><code>type DIFF&lt;T, U&gt; = T extends U</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>? never</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>: T</code></td><td><code>type AWAIT&lt;T&gt; = T extends PromiseLike&lt;infer U&gt;</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>? AWAIT&lt;U&gt;</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>: T</code></td></tr>   <tr><td><code>type OV&lt;T, U&gt; = Omit&lt;T, keyof U&gt; &amp; U</code></td><td><code>type GUARD&lt;T, U&gt; = T extends U ? T : never</code></td></tr>   <tr><td><code>type XOR&lt;T, U&gt; = (T | U) extends O ?</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>(Omit&lt;T, keyof U&gt; &amp; U) |</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>(Omit&lt;U, keyof T&gt; &amp; T) : T | U</code></td><td><code>type ASSERT&lt;T extends true&gt; = T</code></td></tr>   <tr><td><code>type DEEP&lt;T&gt; = T extends O</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>? { [K in keyof T]: DEEP&lt;T[K]&gt; }</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>: T</code></td><td><code>type EQ&lt;X, Y&gt; = (&lt;T&gt;() =&gt;</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>T extends X ? 1 : 2) extends (&lt;T&gt;() =&gt;</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>T extends Y ? 1 : 2)</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>? true : false</code></td></tr> </table>

### String & numeric utilities

<table style="width: 100%; table-layout: fixed;">   <tr><th>ALIAS</th><th>String &amp; numeric utilities</th></tr>   <tr><td><code>type TL&lt;T extends S&gt; = T['length']</code></td><td><code>type STRNUM = \`${number}\`</code></td></tr>   <tr><td><code>type UPPER&lt;T extends S&gt; = Uppercase&lt;T&gt;</code></td><td><code>type STRBIG = \`${bigint}\`</code></td></tr>   <tr><td><code>type LOWER&lt;T extends S&gt; = Lowercase&lt;T&gt;</code></td><td><code>type STRBOOL = \`${B}\`</code></td></tr>   <tr><td><code>type CAP&lt;T extends S&gt; = Capitalize&lt;T&gt;</code></td><td><code>type STRKEY = \`${string &amp; {}}\`</code></td></tr>   <tr><td><code>type UNCAP&lt;T extends S&gt; = Uncapitalize&lt;T&gt;</code></td><td></td></tr> </table>

### Iterators & generators

<table style="width: 100%; table-layout: fixed;">   <tr><th>ALIAS</th><th>Iterators &amp; generators</th></tr>   <tr><td><code>type ITOR&lt;T = A&gt; = Iterator&lt;T&gt;</code></td><td><code>type ASYNCITR&lt;T = A&gt; =</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>AsyncIterableIterator&lt;T&gt;</code></td></tr>   <tr><td><code>type ITR&lt;T = A&gt; =</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>IterableIterator&lt;T&gt;</code></td><td><code>type ASYNCIT&lt;T = A&gt; =</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>AsyncIterable&lt;T&gt;</code></td></tr>   <tr><td><code>type ASYNCGEN&lt;T = A, R = A, N = A&gt; =</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>AsyncGenerator&lt;T, R, N&gt;</code></td><td><code>type GEN&lt;T = A, R = A, N = A&gt; =</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>Generator&lt;T, R, N&gt;</code></td></tr> </table>


 
<table style="width: 100%; table-layout: fixed; ; font-family: monospace;">
  <tr>
    <th>ALIAS</th>
    <th></th>
  </tr>
  <tr>
    <td>
    <code>export type INCANOmit<T> =</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>T extends undefined ? never : T;</code>
</td> 
<td><code>const cx = (...inputs: INCANCV[]) => </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>twMerge(clsx(inputs))</code></td>

</tr>
  <tr>
    <td><code>export type KERNEL_PROPS<T extends (...args: any[]) => string> = </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>T extends (props?: infer P) => string </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>? P extends { [K in keyof P]: any } </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>? P </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>: never </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>: never</code></td>
    <td><code>export type INCANCfgVar<T extends INCANCfgSchema> = { </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>[Variant in keyof T]?: INCANS2B<keyof T[Variant]> | null | undefined; };
</code></td>
  </tr>
  <tr>
    <td><code>export type INCANS2B<T> = T extends "true" | "false" ? boolean : T;</code></td>
    <td><code>export type INCANCfgVarsMulti<T extends INCANCfgSchema> = </code><br> <code>{</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>[Variant in keyof T]?: INCANS2B<keyof T[Variant]> </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>| INCANS2B<keyof T[Variant]>[]</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>| undefined;</code><br><code>};</code></td>
  </tr>
  <tr>
    <td><code>export type INCANCP =</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>{ </code><br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<code>class: INCANCV;</code><br>&nbsp;&nbsp;&nbsp;&nbsp&nbsp;&nbsp;&nbsp;&nbsp;<code>className?: never;</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>} | { </code><br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<code>class?: never; </code><br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<code>className: INCANCV;</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>} | { </code><br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<code>class?: never; </code><br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<code>className?: never; </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>};</code></td>
    <td><code>export type INCANCfg<T> = T extends INCANCfgSchema </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>? { </code><br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<code>variants?: T; </code><br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<code>defaultVariants?: INCANCfgVar<T>; </code><br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<code>compoundVariants?: (T extends </code><br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<code>INCANCfgSchema </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>? (INCANCfgVar<T> | INCANCfgVarsMulti<T>) </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>& INCANCP : INCANCP)[];} </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>: never;</code></td>
  </tr>
  <tr>
    <td><code>export type INCANCV = </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>| string </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>| number </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>| boolean </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>| null </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>| undefined </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>| INCANCV[] </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>| Record&lt;string, boolean | null | undefined&gt;;</code></td>
    <td><code>export type INTERFACE_PROPS&lt;T extends (...args: any[]) =&gt; string&gt; = </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>T extends { interface: infer I } </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>? I </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>: never</code></td>
  </tr>
  <tr>
    <td><code>export type TYPES_PROPS&lt;T extends (...args: any[]) =&gt; string&gt; = </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>T extends { types: infer TY } </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>? TY </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>: never</code></td>
    <td><code>export type INCANProps<T> = </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>T extends INCANCfgSchema </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>? INCANCfgVar<T> & INCANCP </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>: INCANCP;</code></td>
  </tr>
  <tr>
    <td><code>export type INCANCompProps&lt;Component extends </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>(...args: any) =&gt; any&gt; = </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>Omit&lt;INCANOmit&lt;Parameters&lt;Component&gt;[0]&gt;, "class" | "className"&gt;;</code></td>
    <td><code>export type kernelProps&lt;Component extends (...args: any) =&gt; any&gt; = </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>Omit&lt;INCANOmit&lt;Parameters&lt;Component&gt;[0]&gt;,</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>"class" | "className"&gt;;</code></td>
  </tr>
  <tr>
    <td><code>export type INCANCPK = </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>"class" | "className";</code></td>
    <td><code>export type INCANCfgSchema = </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>Record&lt;string, Record&lt;string, INCANCV&gt;&gt;;</code></td>
  </tr>
  <tr>
    <td><code>export type INCANReturn = </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>ReturnType<typeof clsx>;</code></td>
    <td><code>export type INCANOptions = </code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>Parameters<typeof clsx>;</code></td>
  </tr>
 
</table>




  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
  <div>


  </div>
  <div>

  

  </div>
</div>
  


  










<h3 style="font-size:26px;">Currently does not meet the lvl reqs: <span style="font-size:16px;" >Please level up to a high level, and come back when you have garnered more experience.</span></h3>


<p align="RIGHT"><em>The most opinionated platform... ever.</em></p>
<p align="RIGHT"><em>Trust me... I'm a fucking wizard... 🧙</em></p>


<div style="display: grid; grid-template-columns: 4fr 2fr; gap: 20px;">
<div>


> [!NOTE] <span style="font-size: 18px; font-family: monospace">[Remove all friction]</span>
    
> [!TIP] <span style="font-size: 18px; font-family: monospace">[UX/DX above all else]</span>

> [!IMPORTANT] <span style="font-size: 18px; font-family: monospace">[Time to mastery]</span>

> [!WARNING] <span style="font-size: 18px; font-family: monospace">[Design the users usage before all else]</span>

> [!CAUTION] <span style="font-size: 18px; font-family: monospace">[Installation & onboarding friction]</span>

> [!NOTE] <span style="font-size: 18px; font-family: monospace">[Documentation as an experience]</span>

> [!TIP] <span style="font-size: 18px; font-family: monospace">[Design and creation process]</span>

> [!IMPORTANT] <span style="font-size: 18px; font-family: monospace">[Error recovery and resilience]</span>

> [!WARNING] <span style="font-size: 18px; font-family: monospace">[Mental load & decision fatigue]</span>

> [!CAUTION] <span style="font-size: 18px; font-family: monospace">[Performance as a feature]</span>

> [!NOTE] <span style="font-size: 18px; font-family: monospace">[A users context preservation]</span>

> [!TIP] <span style="font-size: 18px; font-family: monospace">[Maintenance debt]</span>

> [!IMPORTANT] <span style="font-size: 18px; font-family: monospace">[Composability]</span>

> [!WARNING] <span style="font-size: 18px; font-family: monospace">[Ecosystem fit]</span>

> [!CAUTION] <span style="font-size: 18px; font-family: monospace">[Golden standard]</span>

> [!NOTE] <span style="font-size: 18px; font-family: monospace">[Coding/building out of pain]</span>

> [!TIP] <span style="font-size: 18px; font-family: monospace">[Let the problem... guide you in building the solution. Be patient, it WILL show you the way forward. DO NOT FORCE IT]</span>

> [!IMPORTANT] <span style="font-size: 18px; font-family: monospace">[Never stop pushing]</span>

> [!WARNING] <span style="font-size: 18px; font-family: monospace">[Never refuse to improve the solution, or yourself]</span>

</div>
<div style="font-size: 9px;  text-align: right">


## <span style="font-size: 10.5px;"> ⇦✦──⇦✦──✦──✦──←'pew pew'<span> <span style="font-size: 24px;"> 🧙 [TOC] <span>
<div style="font-size: 14px;  text-align: right">

<ul style="list-style: none; padding-left: 0;">
  <li><a href="#array">ARRAY</a></li>
  <li><a href="#iterator">ITERATOR</a></li>
  <li><a href="#map">MAP</a></li>
  <li><a href="#number">NUMBER</a></li>
  <li><a href="#object">OBJECT</a></li>
  <li><a href="#promise">PROMISE</a></li>
  <li><a href="#set">SET</a></li>
  <li><a href="#string">STRING</a></li>
  <li><a href="#unit_8_array">UNIT 8 ARRAY</a></li>
  <li><a href="#weakmap">WEAKMAP</a></li>
  <li><a href="#weakset">WEAKSET</a></li>
</ul>

</div>
 

<details style="font-size: 14.5px;"><summary><strong><span style="font-size: 16px; font-family: monospace">[PLATFORM]</span> </strong></summary>

<ul style="list-style: none; padding-left: 0;">
  <li><a href="../platform/TOC.md#TOC">TOC</a></li>
  <li><a href="../platform/ATOM.md#ATOM">ATOM</a></li>
  <li><a href="../platform/CELLS.md#CELLS">CELLS</a></li>
  <li><a href="../platform/CONVERGENCE.md#CONVERGENCE">CONVERGENCE</a></li>
  <li><a href="../platform/FORMS.md#FORMS">FORMS</a></li>
  <li><a href="../platform/GLOBAL_QUAD_KEY_CONTEXT.md#GLOBAL_QUAD_KEY_CONTEXT">GLOBAL_QUAD_KEY_CONTEXT</a></li>
  <li><a href="../platform/PERFORMANCE_DIVISION.md#PERFORMANCE_DIVISION">PERFORMANCE_DIVISION</a></li>
  <li><a href="../platform/REACTIVITY.md#REACTIVITY">REACTIVITY</a></li>
  <li><a href="../platform/ROUTE_COMPONENTS.md#ROUTE_COMPONENTS">ROUTE_COMPONENTS</a></li>
  <li><a href="../platform/SAURON.md#SAURON">SAURON</a></li>
  <li><a href="../platform/SIGNALS.md#SIGNALS">SIGNALS</a></li>
  <li><a href="../platform/STAFF.md#STAFF">STAFF</a></li>
  <li><a href="../platform/THE_WARLOCK_MODE.md#THE_WARLOCK_MODE">THE_WARLOCK_MODE</a></li>
  <li><a href="../platform/THE_WIZARD_MODE.md#THE_WIZARD_MODE">THE_WIZARD_MODE</a></li>
  <li><a href="../platform/WARLOCKS_NECROMANCY_OBSERVATORY.md#WARLOCKS_NECROMANCY_OBSERVATORY">WARLOCKS_NECROMANCY_OBSERVATORY</a></li>
</ul>

</details>

<details style="font-size: 14.5px;"><summary><strong><span style="font-size: 16px; font-family: monospace">[MESSAGE QUEUES / BUSES]</span> </strong></summary>

<ul style="list-style: none; padding-left: 0;">
  <li><a href="../platform/TOC.md#TOC">DISRUPTOR</a></li>
  <li><a href="../platform/ATOM.md#ATOM">STAFF</a></li>
  <li><a href="../platform/CELLS.md#CELLS">CHAINS</a></li>
  <li><a href="../platform/CONVERGENCE.md#CONVERGENCE">XXSR TRICKY</a></li>
</ul>


</details>

<details style="font-size: 14.5px;"><summary><strong><span style="font-size: 16px; font-family: monospace">[PLATFORM PRIMTIVES]</span> </strong></summary>

<ul style="list-style: none; padding-left: 0;">
  <li><a href="../primitives/API_WARDS.md#API_WARDS">API_WARDS</a></li>
  <li><a href="../primitives/APPARATIONS_DQ.md#APPARATIONS_DQ">APPARATIONS_DQ</a></li>
  <li><a href="../primitives/ARCHETYPES.md#ARCHETYPES">ARCHETYPES</a></li>
  <li><a href="../primitives/BATCH.md#BATCH">BATCH</a></li>
  <li><a href="../primitives/BINARY.md#BINARY">BINARY</a></li>
  <li><a href="../primitives/CHAINS.md#CHAINS">CHAINS</a></li>
  <li><a href="../primitives/CHRONO_SHIFT.md#CHRONO_SHIFT">CHRONO_SHIFT</a></li>
  <li><a href="../primitives/CHRONOMANCER.md#CHRONOMANCER">CHRONOMANCER</a></li>
  <li><a href="../primitives/CONJURE_LIBRARIES.md#CONJURE_LIBRARIES">CONJURE_LIBRARIES</a></li>
  <li><a href="../primitives/CONJURE_MIMIC.md#CONJURE_MIMIC">CONJURE_MIMIC</a></li>
  <li><a href="../primitives/CRON.md#CRON">CRON</a></li>
  <li><a href="../primitives/DARK_PORTALS.md#DARK_PORTALS">DARK_PORTALS</a></li>
  <li><a href="../primitives/DUPLEX_STREAMS.md#DUPLEX_STREAMS">DUPLEX_STREAMS</a></li>
  <li><a href="../primitives/EMITTER.md#EMITTER">EMITTER</a></li>
  <li><a href="../primitives/EVOCATIONS.md#EVOCATIONS">EVOCATIONS</a></li>
  <li><a href="../primitives/EXECUTE_MASTER.md#EXECUTE_MASTER">EXECUTE_MASTER</a></li>
  <li><a href="../primitives/GATE_MASTER.md#GATE_MASTER">GATE_MASTER</a></li>
  <li><a href="../primitives/GATES.md#GATES">GATES</a></li>
  <li><a href="../primitives/GLYPH_BINDER.md#GLYPH_BINDER">GLYPH_BINDER</a></li>
  <li><a href="../primitives/GOLEMS.md#GOLEMS">GOLEMS</a></li>
  <li><a href="../primitives/GRIMOIRE.md#GRIMOIRE">GRIMOIRE</a></li>
  <li><a href="../primitives/ILLUSIONIST.md#ILLUSIONIST">ILLUSIONIST</a></li>
  <li><a href="../primitives/INCANTATIONS.md#INCANTATIONS">INCANTATIONS</a></li>
  <li><a href="../primitives/JOBS.md#JOBS">JOBS</a></li>
  <li><a href="../primitives/MACHINES_MACHINE.md#MACHINES_MACHINE">MACHINES_MACHINE</a></li>
  <li><a href="../primitives/MICROTASKS.md#MICROTASKS">MICROTASKS</a></li>
  <li><a href="../primitives/MSGS.md#MSGS">MSGS</a></li>
  <li><a href="../primitives/NO_NO_SQUARE_DQ.md#NO_NO_SQUARE_DQ">NO_NO_SQUARE_DQ</a></li>
  <li><a href="../primitives/PERFORMANCE_TIMER.md#PERFORMANCE_TIMER">PERFORMANCE_TIMER</a></li>
  <li><a href="../primitives/PLINKO_MASTER.md#PLINKO_MASTER">PLINKO_MASTER</a></li>
  <li><a href="../primitives/PRIORITY.md#PRIORITY">PRIORITY</a></li>
  <li><a href="../primitives/RDB.md#RDB">RDB</a></li>
  <li><a href="../primitives/RENDERIVITY_DQ.md#RENDERIVITY_DQ">RENDERIVITY_DQ</a></li>
  <li><a href="../primitives/RETRY_MASTER.md#RETRY_MASTER">RETRY_MASTER</a></li>
  <li><a href="../primitives/RUNE_HTTP.md#RUNE_HTTP">RUNE_HTTP</a></li>
  <li><a href="../primitives/S_CLASS.md#S_CLASS">S_CLASS</a></li>
  <li><a href="../primitives/SCHEDULER.md#SCHEDULER">SCHEDULER</a></li>
  <li><a href="../primitives/SENTINEL.md#SENTINEL">SENTINEL</a></li>
  <li><a href="../primitives/SESSION_SIGIL.md#SESSION_SIGIL">SESSION_SIGIL</a></li>
  <li><a href="../primitives/SPEELBOOK.md#SPEELBOOK">SPEELBOOK</a></li>
  <li><a href="../primitives/TIERED_QUEUE.md#TIERED_QUEUE">TIERED_QUEUE</a></li>
  <li><a href="../primitives/TIME_MACHINE.md#TIME_MACHINE">TIME_MACHINE</a></li>
  <li><a href="../primitives/TOME_OF_SECRETS.md#TOME_OF_SECRETS">TOME_OF_SECRETS</a></li>
  <li><a href="../primitives/TRANSMOGRIFY.md#TRANSMOGRIFY">TRANSMOGRIFY</a></li>
  <li><a href="../primitives/TYPES_MACHINE.md#TYPES_MACHINE">TYPES_MACHINE</a></li>
  <li><a href="../primitives/TYR.md#TYR">TYR</a></li>
  <li><a href="../primitives/VAULTS.md#VAULTS">VAULTS</a></li>
  <li><a href="../primitives/VENOM.md#VENOM">VENOM</a></li>
  <li><a href="../primitives/WARDS.md#WARDS">WARDS</a></li>
  <li><a href="../primitives/WIZARD_KEEP.md#WIZARD_KEEP">WIZARD_KEEP</a></li>
  <li><a href="../primitives/WORKERS.md#WORKERS">WORKERS</a></li>
  <li><a href="../primitives/WORKFLOW.md#WORKFLOW">WORKFLOW</a></li>
</ul>

</details>

<details style="font-size: 14.5px;"><summary><strong><span style="font-size: 16px; font-family: monospace">[SOLUTIONS]</span> </strong></summary>

<ul style="list-style: none; padding-left: 0;">
  <li><a href="../solutions/BATCH.md#BATCH">BATCH</a></li>
  <li><a href="../solutions/CELLS.md#CELLS">CELLS</a></li>
  <li><a href="../solutions/CHEERIO.md#CHEERIO">CHEERIO</a></li>
  <li><a href="../solutions/CIRCUIT_BREAKER.md#CIRCUIT_BREAKER">CIRCUIT_BREAKER</a></li>
  <li><a href="../solutions/COMPRESSION.md#COMPRESSION">COMPRESSION</a></li>
  <li><a href="../solutions/CONCURRENT.md#CONCURRENT">CONCURRENT</a></li>
  <li><a href="../solutions/CQRS.md#CQRS">CQRS</a></li>
  <li><a href="../solutions/DEBOUNCE.md#DEBOUNCE">DEBOUNCE</a></li>
  <li><a href="../solutions/DEFER.md#DEFER">DEFER</a></li>
  <li><a href="../solutions/DEV_TOOLS.md#DEV_TOOLS">DEV_TOOLS</a></li>
  <li><a href="../solutions/DIFFPATCH.md#DIFFPATCH">DIFFPATCH</a></li>
  <li><a href="../solutions/DISTRIBUTED_EXE.md#DISTRIBUTED_EXE">DISTRIBUTED_EXE</a></li>
  <li><a href="../solutions/DISTRIBUTED_LOGIC_GATES.md#DISTRIBUTED_LOGIC_GATES">DISTRIBUTED_LOGIC_GATES</a></li>
  <li><a href="../solutions/DISTRIBUTED_PORTAL.md#DISTRIBUTED_PORTAL">DISTRIBUTED_PORTAL</a></li>
  <li><a href="../solutions/DISTRIBUTED_REACTIVE_STATE.md#DISTRIBUTED_REACTIVE_STATE">DISTRIBUTED_REACTIVE_STATE</a></li>
  <li><a href="../solutions/DRS.md#DRS">DRS</a></li>
  <li><a href="../solutions/EPHEMERAL_STATE.md#EPHEMERAL_STATE">EPHEMERAL_STATE</a></li>
  <li><a href="../solutions/FULL_TEXT_SEARCH.md#FULL_TEXT_SEARCH">FULL_TEXT_SEARCH</a></li>
  <li><a href="../solutions/HTTP_CLIENT.md#HTTP_CLIENT">HTTP_CLIENT</a></li>
  <li><a href="../solutions/LOGIC_GATES.md#LOGIC_GATES">LOGIC_GATES</a></li>
  <li><a href="../solutions/LONGPOLL.md#LONGPOLL">LONGPOLL</a></li>
  <li><a href="../solutions/LWW.md#LWW">LWW</a></li>
  <li><a href="../solutions/MV.md#MV">MV</a></li>
  <li><a href="../solutions/OPTIMISTIC.md#OPTIMISTIC">OPTIMISTIC</a></li>
  <li><a href="../solutions/OR.md#OR">OR</a></li>
  <li><a href="../solutions/PERFORMANCE_TIMER.md#PERFORMANCE_TIMER">PERFORMANCE_TIMER</a></li>
  <li><a href="../solutions/PN.md#PN">PN</a></li>
  <li><a href="../solutions/QUEUE_TIERED.md#QUEUE_TIERED">QUEUE_TIERED</a></li>
  <li><a href="../solutions/RAFT.md#RAFT">RAFT</a></li>
  <li><a href="../solutions/RATE_LIMIT.md#RATE_LIMIT">RATE_LIMIT</a></li>
  <li><a href="../solutions/REACTIVE_CHAINS.md#REACTIVE_CHAINS">REACTIVE_CHAINS</a></li>
  <li><a href="../solutions/REVERSE_HEART_BEAT_MGR.md#REVERSE_HEART_BEAT_MGR">REVERSE_HEART_BEAT_MGR</a></li>
  <li><a href="../solutions/RIFTS.md#RIFTS">RIFTS</a></li>
  <li><a href="../solutions/RIFT_MAELSTROM.md#RIFT_MAELSTROM">RIFT_MAELSTROM</a></li>
  <li><a href="../solutions/SEMAPHORE.md#SEMAPHORE">SEMAPHORE</a></li>
  <li><a href="../solutions/SEND_SUB.md#SEND_SUB">SEND_SUB</a></li>
  <li><a href="../solutions/SIGNALS.md#SIGNALS">SIGNALS</a></li>
  <li><a href="../solutions/SPREADSHEET.md#SPREADSHEET">SPREADSHEET</a></li>
  <li><a href="../solutions/SSE.md#SSE">SSE</a></li>
  <li><a href="../solutions/STAFF.md#STAFF">STAFF</a></li>
  <li><a href="../solutions/STREAMS.md#STREAMS">STREAMS</a></li>
  <li><a href="../solutions/SWR.md#SWR">SWR</a></li>
  <li><a href="../solutions/TEMPORAL_SHIFT.md#TEMPORAL_SHIFT">TEMPORAL_SHIFT</a></li>
  <li><a href="../solutions/THROTTLE.md#THROTTLE">THROTTLE</a></li>
  <li><a href="../solutions/WIRE_TAPS.md#WIRE_TAPS">WIRE_TAPS</a></li>
  <li><a href="../solutions/WORKSPACE_GLOBAL.md#WORKSPACE_GLOBAL">WORKSPACE_GLOBAL</a></li>
  <li><a href="../solutions/WS.md#WS">WS</a></li>
  <li><a href="../solutions/XXSR.md#XXSR">XXSR</a></li>
  <li><a href="../solutions/YATA.md#YATA">YATA</a></li>
  <li><a href="../solutions/YIMIR.md#YIMIR">YIMIR</a></li>
</ul>

</details>

<details style="font-size: 14.5px;"><summary><strong><span style="font-size: 16px; font-family: monospace">[DATABASES]</span> </strong></summary>

<ul style="list-style: none; padding-left: 0;">
  <li><a href="../databases/BDB.md#BDB">BDB</a></li>
  <li><a href="../databases/BINARY.md#BINARY">BINARY</a></li>
  <li><a href="../databases/COOKIE.md#COOKIE">COOKIE</a></li>
  <li><a href="../databases/GDB.md#GDB">GDB</a></li>
  <li><a href="../databases/GT.md#GT">GT</a></li>
  <li><a href="../databases/HADRON_COLLIDER.md#HADRON_COLLIDER">HADRON_COLLIDER</a></li>
  <li><a href="../databases/IDB_HADRON_COLLIDER.md#IDB_HADRON_COLLIDER">IDB_HADRON_COLLIDER</a></li>
  <li><a href="../databases/IDB_HC_SINK.md#IDB_HC_SINK">IDB_HC_SINK</a></li>
  <li><a href="../databases/IDB_KVDB.md#IDB_KVDB">IDB_KVDB</a></li>
  <li><a href="../databases/IDB_RDB.md#IDB_RDB">IDB_RDB</a></li>
  <li><a href="../databases/KVDB.md#KVDB">KVDB</a></li>
  <li><a href="../databases/LS.md#LS">LS</a></li>
  <li><a href="../databases/MEMORY.md#MEMORY">MEMORY</a></li>
  <li><a href="../databases/RDB.md#RDB">RDB</a></li>
  <li><a href="../databases/REGISTRIES.md#REGISTRIES">REGISTRIES</a></li>
  <li><a href="../databases/SAURON.md#SAURON">SAURON</a></li>
  <li><a href="../databases/SECURE_COOKIE.md#SECURE_COOKIE">SECURE_COOKIE</a></li>
  <li><a href="../databases/SS.md#SS">SS</a></li>
  <li><a href="../databases/TDB.md#TDB">TDB</a></li>
  <li><a href="../databases/VDB.md#VDB">VDB</a></li>
</ul>


</details>


<details style="font-size: 14.5px;"><summary><strong><span style="font-size: 16px; font-family: monospace">[BAG OF TRICKS]</span> </strong></summary>



<ul style="list-style: none; padding-left: 0;">
  <li><a href="../bag_of_tricks/BARRIER.md#BARRIER">BARRIER</a></li>
  <li><a href="../bag_of_tricks/CALL_IF.md#CALL_IF">CALL_IF</a></li>
  <li><a href="../bag_of_tricks/CHAIN_RECHAIN.md#CHAIN_RECHAIN">CHAIN_RECHAIN</a></li>
  <li><a href="../bag_of_tricks/chain.md#chain">chain</a></li>
  <li><a href="../bag_of_tricks/clamp.md#clamp">clamp</a></li>
  <li><a href="../bag_of_tricks/deferred.md#deferred">deferred</a></li>
  <li><a href="../bag_of_tricks/evaluator.md#evaluator">evaluator</a></li>
  <li><a href="../bag_of_tricks/finally.md#finally">finally</a></li>
  <li><a href="../bag_of_tricks/gate.md#gate">gate</a></li>
  <li><a href="../bag_of_tricks/ignore_arg.md#ignore_arg">ignore_arg</a></li>
  <li><a href="../bag_of_tricks/invoke.md#invoke">invoke</a></li>
  <li><a href="../bag_of_tricks/is_defined.md#is_defined">is_defined</a></li>
  <li><a href="../bag_of_tricks/is_not_defined.md#is_not_defined">is_not_defined</a></li>
  <li><a href="../bag_of_tricks/LAZY.md#LAZY">LAZY</a></li>
  <li><a href="../bag_of_tricks/MAYBE_PROMISE.md#MAYBE_PROMISE">MAYBE_PROMISE</a></li>
  <li><a href="../bag_of_tricks/maybe.md#maybe">maybe</a></li>
  <li><a href="../bag_of_tricks/mcr_combo.md#mcr_combo">mcr_combo</a></li>
  <li><a href="../bag_of_tricks/ONCE.md#ONCE">ONCE</a></li>
  <li><a href="../bag_of_tricks/or_default.md#or_default">or_default</a></li>
  <li><a href="../bag_of_tricks/patch_state.md#patch_state">patch_state</a></li>
  <li><a href="../bag_of_tricks/retry_with_backoff.md#retry_with_backoff">retry_with_backoff</a></li>
  <li><a href="../bag_of_tricks/run_with_retry.md#run_with_retry">run_with_retry</a></li>
  <li><a href="../bag_of_tricks/SERIAL_EXECUTOR.md#SERIAL_EXECUTOR">SERIAL_EXECUTOR</a></li>
  <li><a href="../bag_of_tricks/set_keys.md#set_keys">set_keys</a></li>
  <li><a href="../bag_of_tricks/set_prev.md#set_prev">set_prev</a></li>
  <li><a href="../bag_of_tricks/sleep.md#sleep">sleep</a></li>
  <li><a href="../bag_of_tricks/tap.md#tap">tap</a></li>
  <li><a href="../bag_of_tricks/thenable.md#thenable">thenable</a></li>
  <li><a href="../bag_of_tricks/TIMED_PROMISE.md#TIMED_PROMISE">TIMED_PROMISE</a></li>
  <li><a href="../bag_of_tricks/to_promise.md#to_promise">to_promise</a></li>
  <li><a href="../bag_of_tricks/try_catch.md#try_catch">try_catch</a></li>
  <li><a href="../bag_of_tricks/unreachable.md#unreachable">unreachable</a></li>
  <li><a href="../bag_of_tricks/WAIT_AND_PROMISE.md#WAIT_AND_PROMISE">WAIT_AND_PROMISE</a></li>
</ul>

</details>



<details style="font-size: 14.5px;"><summary><strong><span style="font-size: 16px; font-family: monospace">[TODO & IDEAS]</span> </strong></summary>


<ul style="list-style: none; padding-left: 0;">
  <li><a href="TO_DO_AND_IDEAS.md#todo--ideas">TODO &amp; IDEAS</a></li>
  <li><a href="TO_DO_AND_IDEAS.md#the_wizard">[THE_WIZARD]</a></li>
  <li><a href="TO_DO_AND_IDEAS.md#primitives">[PRIMITIVES]</a></li>
  <li><a href="TO_DO_AND_IDEAS.md#next_level_ideas">[NEXT_LEVEL_IDEAS]</a></li>
  <li><a href="TO_DO_AND_IDEAS.md#kvdb">KVDB</a></li>
  <li><a href="TO_DO_AND_IDEAS.md#prxcdb">PRxCDB</a></li>
  <li><a href="TO_DO_AND_IDEAS.md#staff">STAFF</a></li>
  <li><a href="TO_DO_AND_IDEAS.md#--e--mc2--">E = mc^2</a></li>
  <li><a href="TO_DO_AND_IDEAS.md#native-custom-built-solutions">NATIVE, CUSTOM BUILT SOLUTIONS</a></li>
  <li><a href="TO_DO_AND_IDEAS.md#storage-context">STORAGE CONTEXT</a></li>
  <li><a href="TO_DO_AND_IDEAS.md#other">OTHER</a></li>
</ul>

</details>

<br/>

```
                          🗨️           ☁️
                       🌴🌵                             🧙            
┌──────────┐          ┌──────────────────────────┐
└──────────┘          └──────────────────────────┘
              ☁️      
  🔮        🏜️🌵🏜️🌴🌵                         🏜️
┌─────────────────────────────┐        ┌─────────┐
└─────────────────────────────┘        └─────────┘

                                         🏜️🌴🌵
           ┌──────────────────────────────────────┐
           └──────────────────────────────────────┘
         ☁️                  
           🌴🌴                🏜️🌴                          
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

  🏜️🌴🏜️🌵      🌪️                    🧙     🏝️🏜️
┌─────────────────────────────────────────────────┐
└─────────────────────────────────────────────────┘

  🌵🌴          🌴🌵                   
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
         ☁️       ☁️                              
    🌴🌵                                     🌵🏜️
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                                            🌵🌴🌴       
┌─────────────────────┐        ┌──────────────────┐
└─────────────────────┘        └──────────────────┘

  🌵🌴                   
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

         🌵🌴                      🌵          🌴
┌────────────────┐        ┌───────────────────────┐
└────────────────┘        └───────────────────────┘
         ☁️                  ☁️        
  🌴🌵                         🌵🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                     🌴🌵          🌵🌴
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌴🌵          🌵🌵                         
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
            ☁️          ☁️                     
                    🌵🌴                    🌵
       ┌───────────────────────────────────────────┐
       └───────────────────────────────────────────┘

  🌵🌴               🌴🌵          🌵🌴
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵🌴          🌵
       ┌───────────────────────────────────────────┐
       └───────────────────────────────────────────┘
            ☁️          ☁️                     
  🌴🌵                         🌵🌵          🏜️🌴
┌──────────┐       ┌───────────────────────────────┐
└──────────┘       └───────────────────────────────┘

  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵🌴                    🌵
       ┌───────────────────────────────────────────┐
       └───────────────────────────────────────────┘
         ☁️                  ☁️        
  🌴🌵                         🌵🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

            🌵🌴                  🌵          🌴
┌─────────────────────┐        ┌──────────────────┐
└─────────────────────┘        └──────────────────┘

  🌵🌴                          
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌴🌵                         🌵🌵          🧙🌴
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
         ☁️       ☁️                              
  🌵🌴                          
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵🌴                                          🌵
┌─────────────────────┐        ┌──────────────────┐
└─────────────────────┘        └──────────────────┘

  🌴🌵      🌵🌵
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
                   ☁️          ☁️                     
  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

             🌵🌴                                             🌵
┌─────────────────────┐        ┌──────────────────┐
└─────────────────────┘        └──────────────────┘

  🌴🌵                                🌵🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
                   ☁️          ☁️                     
  🌵🌴                          
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

                    🌵🌴                              🌵          🌴
┌─────────────────────┐        ┌──────────────────┐
└─────────────────────┘        └──────────────────┘

  🌴🌵                         🌵🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

  🌵                          🌴                     
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
                   ☁️                             

  🌴                            🌵 
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

  🌵🌴                                       
┌───────────────────────┐        ┌────────────────┐
└───────────────────────┘        └────────────────┘

  🌴                               🌵🌵          🧙🌴
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
         ☁️                  
                                         
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵🌴                                 🌵
┌─────────────────────┐        ┌──────────────────┐
└─────────────────────┘        └──────────────────┘

  🌴🌵                          
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
                   ☁️          ☁️                     
  🌵🌴          🌴🌵                   
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

                                           🌵
┌─────────────────────┐        ┌──────────────────┐
└─────────────────────┘        └──────────────────┘

  🌴🌵                         🌵                🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
                   ☁️          ☁️                     
  🌴                          
┌───────────────────────┐        ┌────────────────┐
└───────────────────────┘        └────────────────┘

  🌴🌵                            🌵             🧙🌴
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
         ☁️                  
  🌵           🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                                             🌵
┌───────────────────────┐        ┌────────────────┐
└───────────────────────┘        └────────────────┘

  🌴                          
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
                   ☁️                   ☁️                     
  🌵           🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵   🌴🌴                                          
┌───────────────────────┐        ┌────────────────┐
└───────────────────────┘        └────────────────┘

  🌴                           🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
         ☁️                  
  🌵                           
┌───────────────────────┐        ┌────────────────┐
└───────────────────────┘        └────────────────┘

  🌴🌵                  🌵           🌵          🧙🌴
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌵           🌴                    
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

   🌵        🌵🌴                             
┌──────────────────┐        ┌───────────────┐
└──────────────────┘        └───────────────┘
                   ☁️          ☁️                     
🌴                                      🌵        🌵
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌵            🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

        🌵🌴                                   🌵
┌────────────────┐       ┌────────────────────────┐
└────────────────┘       └────────────────────────┘

  🌴🌵                         🌵🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
         ☁️                  
                           🌵                           
       ┌────────────────────────────────────┐
       └────────────────────────────────────┘

  🌴🌵                            🌵🌵          🧙🌴
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵🌴                    🌵
┌────────────────┐       ┌────────────────────────┐
└────────────────┘       └────────────────────────┘
                   ☁️          ☁️                     
  🌴🌵                         🌵🌵
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
         ☁️                  
                    🌵🌴                    🌵
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

                              🌵🌵
┌───────────────────┐       ┌────────┐       ┌────┐
└───────────────────┘       └────────┘       └────┘

                                              🌵🌴                      
                   ┌──────────────────────────────┐
                   └──────────────────────────────┘
                   ☁️          ☁️                     
  🌴                             🌵🌵          🧙🌴
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌵                   🌴                    
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵🌴              🌵
       ┌────────────────────────────────────┐
       └────────────────────────────────────┘

  🌴🌵                         🌵🌵
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
                   ☁️                        ☁️                     
  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵🌴                    🌵
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌴🌵                         🌵🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                                               🌵🌴                          
                       ┌──────────────────────────┐
                       └──────────────────────────┘
         ☁️                  
  🌴🌵                             🌵🌵          🧙🌴
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵        🌴                                🌵
┌────────────────────────┐       ┌────────────────┐
└────────────────────────┘       └────────────────┘

  🌴🌵                         🌵🌵
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
      ☁️          ☁️                     
  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
              ☁️      
  🔮        🏜️🌵🏜️🌴🌵                         🏜️
┌─────────────────────────────┐        ┌─────────┐
└─────────────────────────────┘        └─────────┘

                                         🏜️🌴🌵
           ┌──────────────────────────────────────┐
           └──────────────────────────────────────┘
         ☁️                  
           🌴🌴                🏜️🌴                          
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

  🏜️🌴🏜️🌵      🌪️                    🧙     🏝️🏜️
┌─────────────────────────────────────────────────┐
└─────────────────────────────────────────────────┘

  🌵🌴          🌴🌵                   
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
         ☁️       ☁️                              
    🌴🌵                                     🌵🏜️
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                                            🌵🌴🌴       
┌─────────────────────┐        ┌──────────────────┐
└─────────────────────┘        └──────────────────┘

  🌵🌴                   
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

         🌵🌴                      🌵          🌴
┌────────────────┐        ┌───────────────────────┐
└────────────────┘        └───────────────────────┘
         ☁️                  ☁️        
  🌴🌵                         🌵🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                     🌴🌵          🌵🌴
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌴🌵          🌵🌵                         
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
            ☁️          ☁️                     
                    🌵🌴                    🌵
       ┌───────────────────────────────────────────┐
       └───────────────────────────────────────────┘

  🌵🌴               🌴🌵          🌵🌴
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵🌴          🌵
       ┌───────────────────────────────────────────┐
       └───────────────────────────────────────────┘
            ☁️          ☁️                     
  🌴🌵                         🌵🌵          🏜️🌴
┌──────────┐       ┌───────────────────────────────┐
└──────────┘       └───────────────────────────────┘

  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵🌴                    🌵
       ┌───────────────────────────────────────────┐
       └───────────────────────────────────────────┘
         ☁️                  ☁️        
  🌴🌵                         🌵🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

            🌵🌴                  🌵          🌴
┌─────────────────────┐        ┌──────────────────┐
└─────────────────────┘        └──────────────────┘

  🌵🌴                          
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌴🌵                         🌵🌵          🧙🌴
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
         ☁️       ☁️                              
  🌵🌴                          
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵🌴                                          🌵
┌─────────────────────┐        ┌──────────────────┐
└─────────────────────┘        └──────────────────┘

  🌴🌵      🌵🌵
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
                   ☁️          ☁️                     
  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

             🌵🌴                                             🌵
┌─────────────────────┐        ┌──────────────────┐
└─────────────────────┘        └──────────────────┘

  🌴🌵                                🌵🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
                   ☁️          ☁️                     
  🌵🌴                          
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

                    🌵🌴                              🌵          🌴
┌─────────────────────┐        ┌──────────────────┐
└─────────────────────┘        └──────────────────┘

  🌴🌵                         🌵🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

  🌵                          🌴                     
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
                   ☁️                             

  🌴                            🌵 
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

  🌵🌴                                       
┌───────────────────────┐        ┌────────────────┐
└───────────────────────┘        └────────────────┘

  🌴                               🌵🌵          🧙🌴
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
         ☁️                  
                                         
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵🌴                                 🌵
┌─────────────────────┐        ┌──────────────────┐
└─────────────────────┘        └──────────────────┘

  🌴🌵                          
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
                   ☁️          ☁️                     
  🌵🌴          🌴🌵                   
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

                                           🌵
┌─────────────────────┐        ┌──────────────────┐
└─────────────────────┘        └──────────────────┘

  🌴🌵                         🌵                🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
                   ☁️          ☁️                     
  🌴                          
┌───────────────────────┐        ┌────────────────┐
└───────────────────────┘        └────────────────┘

  🌴🌵                            🌵             🧙🌴
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
         ☁️                  
  🌵           🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                                             🌵
┌───────────────────────┐        ┌────────────────┐
└───────────────────────┘        └────────────────┘

  🌴                          
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
                   ☁️                   ☁️                     
  🌵           🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵   🌴🌴                                          
┌───────────────────────┐        ┌────────────────┐
└───────────────────────┘        └────────────────┘

  🌴                           🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
         ☁️                  
  🌵                           
┌───────────────────────┐        ┌────────────────┐
└───────────────────────┘        └────────────────┘

  🌴🌵                  🌵           🌵          🧙🌴
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌵           🌴                    
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

   🌵        🌵🌴                             
┌──────────────────┐        ┌───────────────┐
└──────────────────┘        └───────────────┘
                   ☁️          ☁️                     
🌴                                      🌵        🌵
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌵            🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

        🌵🌴                                   🌵
┌────────────────┐       ┌────────────────────────┐
└────────────────┘       └────────────────────────┘

  🌴🌵                         🌵🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
         ☁️                  
                           🌵                           
       ┌────────────────────────────────────┐
       └────────────────────────────────────┘

  🌴🌵                            🌵🌵          🧙🌴
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵🌴                    🌵
┌────────────────┐       ┌────────────────────────┐
└────────────────┘       └────────────────────────┘
                   ☁️          ☁️                     
  🌴🌵                         🌵🌵
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
         ☁️                  
                    🌵🌴                    🌵
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

                              🌵🌵
┌───────────────────┐       ┌────────┐       ┌────┐
└───────────────────┘       └────────┘       └────┘

                                              🌵🌴                      
                   ┌──────────────────────────────┐
                   └──────────────────────────────┘
                   ☁️          ☁️                     
  🌴                             🌵🌵          🧙🌴
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌵                   🌴                    
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵🌴              🌵
       ┌────────────────────────────────────┐
       └────────────────────────────────────┘

  🌴🌵                         🌵🌵
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
                   ☁️                        ☁️                     
  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵🌴                    🌵
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌴🌵                         🌵🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                                               🌵🌴                          
                       ┌──────────────────────────┐
                       └──────────────────────────┘
         ☁️                  
  🌴🌵                             🌵🌵          🧙🌴
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵        🌴                                🌵
┌────────────────────────┐       ┌────────────────┐
└────────────────────────┘       └────────────────┘

  🌴🌵                         🌵🌵
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
      ☁️          ☁️                     
  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

              ☁️      
  🔮        🏜️🌵🏜️🌴🌵                         🏜️
┌─────────────────────────────┐        ┌─────────┐
└─────────────────────────────┘        └─────────┘

                                         🏜️🌴🌵
           ┌──────────────────────────────────────┐
           └──────────────────────────────────────┘
         ☁️                  
           🌴🌴                🏜️🌴                          
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

  🏜️🌴🏜️🌵      🌪️                    🧙     🏝️🏜️
┌─────────────────────────────────────────────────┐
└─────────────────────────────────────────────────┘

  🌵🌴          🌴🌵                   
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
         ☁️       ☁️                              
    🌴🌵                                     🌵🏜️
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                                            🌵🌴🌴       
┌─────────────────────┐        ┌──────────────────┐
└─────────────────────┘        └──────────────────┘

  🌵🌴                   
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

         🌵🌴                      🌵          🌴
┌────────────────┐        ┌───────────────────────┐
└────────────────┘        └───────────────────────┘
         ☁️                  ☁️        
  🌴🌵                         🌵🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                     🌴🌵          🌵🌴
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌴🌵          🌵🌵                         
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
            ☁️          ☁️                     
                    🌵🌴                    🌵
       ┌───────────────────────────────────────────┐
       └───────────────────────────────────────────┘

  🌵🌴               🌴🌵          🌵🌴
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵🌴          🌵
       ┌───────────────────────────────────────────┐
       └───────────────────────────────────────────┘
            ☁️          ☁️                     
  🌴🌵                         🌵🌵          🏜️🌴
┌──────────┐       ┌───────────────────────────────┐
└──────────┘       └───────────────────────────────┘

  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵🌴                    🌵
       ┌───────────────────────────────────────────┐
       └───────────────────────────────────────────┘
         ☁️                  ☁️        
  🌴🌵                         🌵🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

            🌵🌴                  🌵          🌴
┌─────────────────────┐        ┌──────────────────┐
└─────────────────────┘        └──────────────────┘

  🌵🌴                          
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌴🌵                         🌵🌵          🧙🌴
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
         ☁️       ☁️                              
  🌵🌴                          
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵🌴                                          🌵
┌─────────────────────┐        ┌──────────────────┐
└─────────────────────┘        └──────────────────┘

  🌴🌵      🌵🌵
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
                   ☁️          ☁️                     
  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

             🌵🌴                                             🌵
┌─────────────────────┐        ┌──────────────────┐
└─────────────────────┘        └──────────────────┘

  🌴🌵                                🌵🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
                   ☁️          ☁️                     
  🌵🌴                          
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

                    🌵🌴                              🌵          🌴
┌─────────────────────┐        ┌──────────────────┐
└─────────────────────┘        └──────────────────┘

  🌴🌵                         🌵🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

  🌵                          🌴                     
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
                   ☁️                             

  🌴                            🌵 
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

  🌵🌴                                       
┌───────────────────────┐        ┌────────────────┐
└───────────────────────┘        └────────────────┘

  🌴                               🌵🌵          🧙🌴
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
         ☁️                  
                                         
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵🌴                                 🌵
┌─────────────────────┐        ┌──────────────────┐
└─────────────────────┘        └──────────────────┘

  🌴🌵                          
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
                   ☁️          ☁️                     
  🌵🌴          🌴🌵                   
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

                                           🌵
┌─────────────────────┐        ┌──────────────────┐
└─────────────────────┘        └──────────────────┘

  🌴🌵                         🌵                🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
                   ☁️          ☁️                     
  🌴                          
┌───────────────────────┐        ┌────────────────┐
└───────────────────────┘        └────────────────┘

  🌴🌵                            🌵             🧙🌴
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
         ☁️                  
  🌵           🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                                             🌵
┌───────────────────────┐        ┌────────────────┐
└───────────────────────┘        └────────────────┘

  🌴                          
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
                   ☁️                   ☁️                     
  🌵           🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵   🌴🌴                                          
┌───────────────────────┐        ┌────────────────┐
└───────────────────────┘        └────────────────┘

  🌴                           🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
         ☁️                  
  🌵                           
┌───────────────────────┐        ┌────────────────┐
└───────────────────────┘        └────────────────┘

  🌴🌵                  🌵           🌵          🧙🌴
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌵           🌴                    
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

   🌵        🌵🌴                             
┌──────────────────┐        ┌───────────────┐
└──────────────────┘        └───────────────┘
                   ☁️          ☁️                     
🌴                                      🌵        🌵
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌵            🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

        🌵🌴                                   🌵
┌────────────────┐       ┌────────────────────────┐
└────────────────┘       └────────────────────────┘

  🌴🌵                         🌵🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
         ☁️                  
                           🌵                           
       ┌────────────────────────────────────┐
       └────────────────────────────────────┘

  🌴🌵                            🌵🌵          🧙🌴
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵🌴                    🌵
┌────────────────┐       ┌────────────────────────┐
└────────────────┘       └────────────────────────┘
                   ☁️          ☁️                     
  🌴🌵                         🌵🌵
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘
         ☁️                  
                    🌵🌴                    🌵
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

                              🌵🌵
┌───────────────────┐       ┌────────┐       ┌────┐
└───────────────────┘       └────────┘       └────┘

                                              🌵🌴                      
                   ┌──────────────────────────────┐
                   └──────────────────────────────┘
                   ☁️          ☁️                     
  🌴                             🌵🌵          🧙🌴
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌵                   🌴                    
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵🌴              🌵
       ┌────────────────────────────────────┐
       └────────────────────────────────────┘

  🌴🌵                         🌵🌵
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
                   ☁️                        ☁️                     
  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵🌴                    🌵
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌴🌵                         🌵🌵
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                                               🌵🌴                          
                       ┌──────────────────────────┐
                       └──────────────────────────┘
         ☁️                  
  🌴🌵                             🌵🌵          🧙🌴
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘

  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                    🌵        🌴                                🌵
┌────────────────────────┐       ┌────────────────┐
└────────────────────────┘       └────────────────┘

  🌴🌵                         🌵🌵
┌────┐       ┌────────────────────────────────────┐
└────┘       └────────────────────────────────────┘
      ☁️          ☁️                     
  🌵🌴          🌴🌵                   
┌────────────────────────────────────┐       ┌────┐
└────────────────────────────────────┘       └────┘

                  🌵             🌴                         🌵
┌─────────────────────────────────────────────────┐
└─────────────────────────────────────────────────┘
```
</div>
</div>
