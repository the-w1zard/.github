 
# S CLASS


> [!NOTE]
>
> Currently, coding in an actual upgraded class is out of scope. Not saying it wont happen at all, but currently it is. For the meantime I have been experimenting in other ways in trying to get it as close as possible without reverting to actual v8 source code editing.
>

```tsx
export const SomeClassName = sClass(class SomeClassName {
constructor() {}

onPing(p: any, ctx?: any) {
	console.log('got ping', p);
	this.outgoing_bus({ pong: true }, 'pong.rt'); // reply, flat on `this`
}

bump() {
	this.set({ count: (this.t.count ?? 0) + 1 });
}
});
```

```tsx
import { ss, SClass, resolveFactory, getCallerLocation, twoPassCollection, } from "../hook-system"
import { useEffect, } from '#sauron'

export class THE_WIZARD {
    public t: any = {}
     private _useRifts() {
		return root.DISRUPTOR.useSClass.mailbox(this, THE_SINGULARITY_TEST, THE_SINGULARITY_SL_CH, root.DISRUPTOR.ms, root.DISRUPTOR.rt);
	} 
      constructor(root: A = null) {
       const [v, setV] = this._useRifts();
		setPrev(setV, this);
		this.t = v;
		useEffect(() => { this.t = v; }, [v]);
    }
}

export const rune_http12 = SClass('RuneHTTP', 'THE_WIZARD', ({ self, THIS, incoming_bus, outgoing_bus, incoming_stream }) => ({
    // A method the bus can route INTO by tag.
    // If a message arrives with { tag: 'onPing', ... }, createBusHandler
    // calls self.onPing(p, ctx) automatically.
    incoming_stream: incoming_stream(),
    onPing(p: any, ctx?: any) {
        // handle it
    },
    // An explicit sub registration, keyed on prim_label ('RuneHTTP'),
    // using an inline handler instead of routing by tag.
    pingListener: incoming_bus(async (msg: any) => {
        // raw handler — bypasses tag routing
        switch (msg.tag) {

            case 'ping':
                return { pong: true };

            case 'health':
                return { status: 'healthy' };

            default:
                return { error: 'unknown command' };

        }
    }),
    // A sender — call it later from anywhere, it's a bound ss.send.
    sendPing: () => outgoing_bus({ hello: 'world' }, 'ping.rt'),
}))
```


> [!WARNING] 
>
> But honestly... dealing with large numbers of classes and wiring them up together, can truly be a pain in the dick if your not careful. Previously, SClass was backed using rifts, which techncially is perfectly fine and it did work and do its job. BUT... one use case where, I'll admit I was pushing it pretty hard and I am still shocked it ended up working. 15 classes, all using the rifts storage medium as wel, no circular... tdz... init module horse shit tom foolery... Granted, just looking at the code all on its own... you would see why there weren't any issues happening but it was becasue of this redicoulous build that made me want to rebuild this idea from the ground up.
>
> A new container / registry that ONLY specializes in serving the needs of the class fn pool... or pool of classes and their fns, and it ended up on getting code for a single fn, an emitter / broadcaster. That is it, obviously the DRS relation not just helped with this but... virtually made any issue or problem that would have given us issues... and simply eradicated it. The container take on a role of being 'eagarly reactive', or in other words... the second one of the containers or objs stored at the site, it takes the value, turns around and emits on that 4 channel and broadcasts to all call sites. Due to the nature of what we are aiming for, we already know that for each 4 channel address we are going to have many, MANY call sites listening on that address. So it makes zero sense in making the userr and in extension the fns have to be proactive and sub before getting any sort of values.
>
> This upgrade version, also opens up SClass in an interesting way where... if we do not need all the other things that come with the SClass primitive, or maybe its shape for some reason does NOT fit exactly what we need, and I have already created the call site function for this in the same format as the other fns like useCell and so on, and we can actually take a ordinary class... and bsaicly and simply... just fucking fix it with a single paste...


```tsx
export const SOLUTIONS = new (class {
    public t: any
	private _useRifts() {
		return root.DISRUPTOR.useSClass(this, THE_SINGULARITY_TEST, THE_SINGULARITY_SL_CH, root.DISRUPTOR.ms, root.DISRUPTOR.rt);
	}
	constructor() {
		this._metrics = new METRICS();
		this.BINARY = BINARY;
		const [v, setV] = this._useRifts();
		setPrev(setV, this);
		this.t = v;
		useEffect(() => { this.t = v; }, [v]);
	}
})();
```
> [!NOTE] 
>
> In the first example, and yes both examples have use effect in the constructor... and yes, it fucking works, sorry for letting you down and not sucking... As you can see, setting up a private, class function passing in this to start so that whatever IS available at the time of passing this whatever it may be... atleast gives us a bit of a baseline. The constructor starts up, we init our fns and assign them to thier class values, once constructor has completed its run, calling on the setter, making sure to spread the values to ensure it updates the ones we want while also adding to the pool instead of replacing the pool.
>
> One benefit with this method, that the other does NOT have, is the access to the setter itself. Granting us the abiility to set and update the class pool whwnever we feel we have the need to. Also not foregetting about the fact that we ALSO have aceess to the getter, as the second method, which is the one I solely used up till now, worked just fine... but it just lacked that extra bit of surgical ergonomics and it didn't let us reach to it to use whenever we needed. 

```tsx
export class ROOT {
    public t: any = {}
    public SIGNALS: SIGNALS
    public SAURON: SAURON
    public DISRUPTOR: DISRUPTOR
    public TH: TRANSPORT_HUB
    public RX_SCHEDULER: RX_SCHEDULER
    public TRANSPORT_HUB: TRANSPORT_HUB

    constructor() {
        this.TH = new TRANSPORT_HUB()
        this.RX_SCHEDULER = new RX_SCHEDULER()
        this.SIGNALS = new SIGNALS()
        this.TRANSPORT_HUB = new TRANSPORT_HUB
        this.DISRUPTOR = new DISRUPTOR()
        this.fulfil_this()
        const [v, setV] = this.DISRUPTOR.useSClass.mailbox(this, THE_SINGULARITY_TEST, THE_SINGULARITY_SL_CH, this.DISRUPTOR.ms, this.DISRUPTOR.rt)
        setPrev(setV, this)
        this.t = v
        useEffect(() => { this.t = v }, [v])
    }
}
```

> [!IMPORTANT] 
>
> Obviously, the getter and setter is inside the constructor and provides zero access for us to reach it. There is nothing wrong with this, is just depends on your needs at each call site, since this was how I used it for a while now.
>
> What this unlocks is... 
> - My init file, constains those 15 regular... class formats with no use of this, making it so that it was realy a containerized island in the app... a FUCKING HUGE island mind you. This file is the first module to load into the platform and is sitting well north of 100k lines of code. IT IS organized EXTREMELY well, not to mention... I made it so that, as far as MYSELF developing the paltform... I really did not want to feel as if I was really missing anything that I REALLY and truly wanted / needed. Thankfully, I don't need THAT much in order to build off of it and create what I need within the init module boundary and for that I'm happy with it.
>
> But NOW?... The performance division actually loads in before staff does, funnily enough and I have made it so that, it actualy does not matter where or how you subscribe to the required channel you need, since all the buses work from the same pool of data. The performance division sets up all the adapters, once staff intializes... it simply has nothing to do. In addition to that, to keep the overall line count low... ish, of this file I had to put my foot down on what I would allow myself to code into the file in terms of bus / message queue functionality AND... wish I had seen this sooner, but now each bus is able to basically lean on eachoher and use eachothers defined functions as if it were there own... LOL. Which is crazy, since staff truly does have some features that requires a lot in the form of intialization and would be such a pain to deal with if I was forced to start planning for that during the init phase. Now... thres 30+ classes that all dip into the same class function pool. Honestly... it feels as if... I had taken every single fucking file, from across then ENTIRE PLATFORM and simply said... fuck you, I don't neeed you anymore. As it genuinly feels like everything is in the same file in terms of a dev experience when working with it.


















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
