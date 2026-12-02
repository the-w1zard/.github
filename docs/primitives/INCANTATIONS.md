 
## [INCANTATIONS]

> [!IMPORTANT] [TYPESCRIPT ACHIEVEMENT UNLOCKED] ...
>
> Fuck yes... seriously...
>
> Since making incantations... there was a very, very intentional decision that was made, that simply grabed the typescript switch and flicked it off.
>
> Basically, incantations and its definitions were... for advertising purposes only. The vscode editor error system, did not work as the return definition... was any. No matter how or what you defined within the function body itself, it got re written to any.
>
> For several reasons but the important ones are:
> - self: this unlocked the ability to do self. The reason for this is, duplcation and all things types defintions... fucking suck. For larger projects, by the time your done... you have MANY different call sites for the same typed definition, meanwhile each call site without fail experiences some sort of drift. So now you have 8 definitions for your queue system, all different, scatterd all over your app because... you can never find them.
>
> Self... beautifully solved this problem in addition to duplicating definitions all the while giving us a very nice and tidy way to define them at the call sites. Because lets be honest, typescript and defining them within the files... looks fucking terrible. 
>
> There are several more reasons but won't go into here, but I will say that... that one decision came with a huge bag of unrealized benefits. Performance being the most important. I have typed and defined incantations in which they included well north of 100 different ui components. And not JUST defining its variants... but also building MASSIVE variants machines. Not only that, but you can self as many deep as you want and build as wide as your hearts content. 
>
> Self... at each and every single definition... tells typescript, this is any... *force waves* you have no need to reivew any more type definitions past the first level... and typescript fucks off, lol.
>
> BUUTTTTT... this benefit and the many others came with a MASSIVE tax... and it was that in itself. Any... Gained a lot, but lost a lot too.
>
> Till now...
>
> And it helps enormously when it comes to when typescript lies about a definition, saying it is incorrect... and there have been times that... I stare at it for a very long time, know full well... it is infact correct. DOESN"T HAPPEN OFTEN... but it still happens...
>
> Ya... well, I'm gonna give you the defintions... while I go compile any mother fucker!
>
> haha...
>
> Incantations, now has the best of both worlds... and I do not know of a single solution in existance that offers this. They ALWAYS offfer one, or the other. 
>
> Meaning... we get to keep all the things we fucking love about self. The self recursion, the ability to allow us to  create beautifully organized defintions and much more.
>
> AT THE SAME FUCKING TIME, at each and every single call site you define an incantions or any other platform primtive... The editor now has access to the ENTIRE DEFINED FUNCTION BODY and all the values you placed within it. Typescript error messaging, worth flawlessly... well, not flawlessly but as designed by the provider. 
>
> NOW, this makes it so that... when we know its wrong... who the fuck cares. Because the actual defintion it will receive at runtime and compilation... is any, even though within the editor it reports differently. Which... is the perfect fucking scenario, think about it... when we code, we only care about what it says now and then in THAT EDITOR AT THAT TIME... If it reports error or now it will let us run the dev server with errors because... it thinks its any when it runs...
>
> At that point, when it coems to us devs... who the fuck cares... does it work? GREAT!... Do we get the error reporting still, while also keeping all the benefits that were previously unlocked? YES... 



- INCANATION UMBRELLA lvl 4 / umbrella
```tsx
// so this can be done in several ways but I want to put pen to paper
// the first is the more simple way and this will be done 100% where it uses multisubs with a websocket server from the staff in order to receive coms from other apps and vice versa thats the easy part that... actually already exists this next part... lets go fucking crazy with it... i don't even know how I will make what I am envisioning happen... but who cares because who knows... we might be able to pull it of
// useStateDRS, in every nexus, and only push values and functions since they cannot share libraries
export const the_wizard_vars = Incantations_lvl4(({ self, app_1, app_2, app_3 }: any) => ({
    some_value: {
        value: app_1.staff.kvdb.get('value') === app_2.staff.kvdb.get('some_other_value') ? 'wtf_did_we_just_make' : null
    }
}))
// WE HAVE ACHIEVED THIS!!!
// Making it so that it will work exactly as you see it above. While everything within the umbrella, will be avialble to consume... it has been designed so no one app can just go into the next platform and do things... Making it so that, it is only eachothers values that get shared amongst eachothers platforms. With saying that, inside the umbrella itself... You can and I highly suggest doing just this... but inside the umbrella you can create a multisub, a multiplexed staff.sub, where app b and send a message to app a, and still gain functionality that way but atleast there is some sort of layer it needs trigger it through.
// OOHH, almost forgot... When setting up umbrellas, as far as sharing state / apps values between umbrellas, will just be a matter of... creating the apps umbrella, and all the functionality in order to achieve the above... is already done... as it should be with platforms... fuck could you imagine... 'ya heres a cool idea, its too bad I didn't set it up for you in the platform I'm handing to you... but ya good luck if you ever end up doing that' LOL, which is essentially what platforms do all the time.
```

- SELF
```tsx
// in terms of self, config, variables, tw... there are A LOT more things that can be called upon here. You can name and access ANY other platform function in your app. It has also been designed so when used in larger apps, I have made sure that there is a very simple and easy to use system when it comes to ensuring that the defined platform function you are trying to access, is the one you actually want. Every single platform function can take in one or more parameters. Some will have different props that can be taken in, but for the most part it goes like this
// - prop 1?: function label
// - prop 2?: a prop relative to what is needed for that spec function
// - prop 3?: the declaration of what you need to access
// each function takes in the values, looks at them and determines what it is to know exactly how to use it. The label will only ever be a string, the declaration of accessing other values wil only ever be an obj, when carves out a huge surface area for prop 2 which has allowed me to get away with such. It can be functions, platform functions, route paths and so on
export const the_wizard_vars = Incantations_lvl2(({ self, runeGenerics, Incantations_lvl3 }: any) => ({
  
}))


export const the_wizard_vars = Incantations_lvl2('the_wizard_Incantations_lvl2', ({ self, runeGenerics, Incantations_lvl3 }: any) => ({
  
}))
// lets say we now want to access a value from the above mentioned function
export const the_wizard_vars = Incantations_lvl2(({ self, runeGenerics, Incantations_lvl3, the_wizard_Incantations_lvl2 }: any) => ({
  
}))
```


- Incantations_config
```tsx
export const the_wizard_config = Incantations_config(({ self, runeVariables }: any) => ({
  env: {
    CSE_TOKEN: '',
    MS_TOKEN: '',
    GITHUB_TOKEN: '',
  },
  gitignore: ['out', 'dist', '.vscode', 'node_modules', '.vscode-test/', '*.vsix', '.vscode/ntrsync', '.vscode/NTRSync', 'node_modules/', '.env', '.senv', '.dev.env', 'dist/', 'build/', '.DS_Store', '*.log', 'achive_backup_or_old_DUMPING_GROUND',],
  app: {
    display_name: "the_wizard",
    name: "the_wizard",
    version: "0.0.1",
    scripts: {
      "build": "tsx PROJECT-PLATFORM-KILLER/dev-engine/compiler/build.ts",
      "serve": "bun PROJECT-PLATFORM-KILLER/dev-engine/serve.ts",
      "alias": "bun ./PROJECT-PLATFORM-KILLER/scripts/generate-aliases.ts",
      "useSauron": "bun ./PROJECT-PLATFORM-KILLER/the-cloud/utils/generate-use-sauron.ts",
      "dev": "tsx PROJECT-PLATFORM-KILLER/dev-engine/compiler/build.ts && bun PROJECT-PLATFORM-KILLER/dev-engine/serve.ts",
      "d": "bun runPROJECT-PLATFORM-KILLER/dev-engine/server/start.ts",
      "lint": "eslint --ignore-path .gitignore --cache --cache-location ./node_modules/.cache/eslint .",
      "start": "remix-serve ./build/index.js",
      "typecheck": "tsc"
    },
    "dependencies": {
      "@tailwindcss/typography": "^0.5.19",
      "aedes": "^1.0.2",
      "better-sqlite3": "^12.10.0",
      "chokidar": "^5.0.0",
      "crypto-browserify": "^3.12.1",
      "dotenv": "^17.4.2",
      "esbuild": "^0.28.0",
      "isbot": "^4.1.0",
      "minimatch": "^10.2.5",
      "motion": "^12.40.0",
      "mqtt": "^5.15.1",
      "postcss": "^8.5.15",
      "tailwindcss": "^4.3.0",
      "tailwindcss-animate": "^1.0.7",
      "ws": "^8.20.0"
    },
    "devDependencies": {
      "@babel/types": "^7.29.7",
      "@types/bun": "^1.3.13",
      "@typescript-eslint/eslint-plugin": "^6.7.4",
      "@typescript-eslint/parser": "^6.7.4",
      "eslint": "^8.38.0",
      "eslint-import-resolver-typescript": "^3.6.1",
      "eslint-plugin-import": "^2.28.1",
      "eslint-plugin-jsx-a11y": "^6.7.1",
      "tsx": "^4.22.0",
      "typescript": "^5.1.6"
    },
    // need to review actually whats being put in and edit this list as this will be that apps source of truth for this shit to the point where
    astral_feature_set: {

      realms: {
        web_app: true,
        node_server: true,
        deno: true,
        bun: true,
        vscode: true,
        electron: true,
        native_messaging: true,
        sockets: true,
        mqtt: true,
        sse: true,
        web_rtc: true,
      },
      logic_state_systems: {
        Grimoire: true,
        Spellbook: true,
        Transmogrify: true,
        ConjuryState: true,
        ConjurationLibraries: true,
        GateWarden: true,
      },
      hooks_runtime: {
        Leyline: true,
        non_platform_hooks: true,
        hooks_final_form: true,
        Wardkeeper: true,
        TimeSigils: true,
        Scrolls: true,
        TaskRunes: true,
        ConduitHTTP: true,
      },
      device_interaction: {
        DragCharm: true,
        GlyphScanner: true,
        Interplay: true,
      },
      performance_optimization: {
        FleetRunes: true,
        YmirCore: true,
      },
      routing_naviation: {
        ServerSigil: true,
        ClientSigil: true,
      },
      storage_persistence: {
        VaultKV: true,
        VaultRelic: true,
        VaultFiles: true,
        FileWisp: true,
        MimeCodex: true,
        MultipartRune: true,
        TarRune: true,
        FileOffering: true,
      },
      data_matching: {
        ArrayAugury: true,
        Augury: true,
        HashSigil: true,
        LocalRunes: true,
        FetcherGlyphs: true,
      },
      server_utilities: {
        FinalRite: true,
        RespondRune: true,
        ResponseRune: true,
        FetchWard: true,
        SpecificityRune: true,
        ChronoRunes: true,
        VoidPath: true,
      },
      context_systems: {
        ContextRune: true,
        AsyncContextRune: true,
      },
      compression_encoding: {
        BindRune: true,
        EncodeRune: true,
      },
      routing_tools: {
        RouteWisp: true,
      },
      security: {
        CipherRunes: true,
        WardCSRF: true,
        SecretVault: true,
        SessionCodex: true,
      },
      effects_reactivity: {
        DeferredCharm: true,
        RuneSignals: true,
        StreamSigils: true,
        RuneFetch: true,
        RealTimeLeyline: true,
        EffectCharm: true,
      },
      ui_comps: {
        ChronoCodex: true,
        CalendarCharm: true,
        ChartSigil: true,
        DualWard: true,
        QuadWard: true,
        MotionCharms: true,
        PositionSigils: true,
        PrimalSigils: true,
        SlotRune: true,
        SuspenseCharm: true,
      },
      content_rendering: {
        MarkdownGrimoire: true,
        PDFGrimoire: true,
        CourierCharm: true,
        RTEGrimoire: true,
        SheetCodex: true,
        TableCodex: true,
        PhantomList: true,
      },
      workbench_tools: {
        WorkbenchForge: true,
        IssueCodex: true,
      },
      pipes_streams: {
        RunePipe: true,
        ResourceRunes: true,
        MirrorRune: true,
        ResumeCharm: true,
      },
      hashing_crypto: {
        SHA256Rune: true,
      },
      for_loop_constructs: {
        ForCharm: true,
      },
    },
    publisher: "the_wizard",
    author: { "name": "the_wizard" },
    engines: { "node": ">=18.0.0" },
    "private": true,
    "sideEffects": false,
    "type": "module"
  },
  prettier: {
    "printWidth": 700,
    "bracketSpacing": true,
    "jsonRecursiveSort": false,
    "trailingComma": "none",
    "useTabs": true,
    "tabWidth": 2,
    "objectWrap": "collapse",
    "overrides": [
      {
        "files": ["*.json", "*.jsonc"],
        "options": {
          "printWidth": 700,
          "bracketSpacing": true,
          "useTabs": true,
          "tabWidth": 2,
          "objectWrap": "collapse"
        }
      }
    ]
  },
  eslint: {
    path: '.eslintrc.cjs',
    content: `/** @type {import('eslint').Linter.Config} */
        module.exports = {
          \${eslint}
        };`,
    root: true,
    parserOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      ecmaFeatures: {
        jsx: true,
      },
    },
    env: {
      browser: true,
      commonjs: true,
      es6: true,
    },
    // Base config
    extends: ["eslint:recommended"],
    overrides: [
      // React
      {
        files: ["**/*.{js,jsx,ts,tsx}"],
        plugins: ["react", "jsx-a11y"],
        extends: [
          "plugin:react/recommended",
          "plugin:react/jsx-runtime",
          "plugin:react-hooks/recommended",
          "plugin:jsx-a11y/recommended",
        ],
        settings: {
          react: {
            version: "detect",
          },
          formComponents: ["Form"],
          linkComponents: [
            { name: "Link", linkAttribute: "to" },
            { name: "NavLink", linkAttribute: "to" },
          ],
          "import/resolver": {
            typescript: {},
          },
        },
      },

      // Typescript
      {
        files: ["**/*.{ts,tsx}"],
        plugins: ["@typescript-eslint", "import"],
        parser: "@typescript-eslint/parser",
        settings: {
          "import/internal-regex": "^~/",
          "import/resolver": {
            node: {
              extensions: [".ts", ".tsx"],
            },
            typescript: {
              alwaysTryTypes: true,
            },
          },
        },
        extends: [
          "plugin:@typescript-eslint/recommended",
          "plugin:import/recommended",
          "plugin:import/typescript",
        ],
      },

      // Node
      {
        files: [".eslintrc.cjs"],
        env: {
          node: true,
        },
      },
    ],
  },
  postcss: {
    path: 'postcss.config.js',
    content: `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
`
  },
  ```

- Incantations_vars
```tsx
export const the_wizard_vars = Incantations_vars(({ self, runeGenerics, Incantations_lvl3 }: any) => ({
  ws: 'F:/the_wizard',
  wsn: 'the_wizard',
  globalstoragepath: 'F:/the_wizard',
  projectId: generateUniqueId(),
  kvdb_path: 'F:/the_wizard/vaults/kv_db.db',
  rdb_path: 'F:/the_wizard/vaults/r_db.db',
  global_debug: false,
  cse_debug: false,
  ngin_debug: false,
}))
```


- types / generics graph
```tsx
export const Incantations_Incantations = Incantations_lvl2(({ self, runeGenerics }: any) => ({
    gate_master: {
        types: {
            GateMatcher: {
                // type GateMatcher<TInput = any> = (obj: TInput) => boolean | Promise<boolean>;
                name: "GateMatcher",
                typeParameters: ["TInput"],
                parameters: [{ name: "obj", type: "TInput" }],
                returnType: "boolean | Promise<boolean>",
            },
            GateHandler: {
                // type GateHandler<TInput = any, TOutput = any> = (obj: TInput) => TOutput | Promise<TOutput>;
                name: "GateHandler",
                typeParameters: ["TInput", "TOutput"],
                parameters: [{ name: "obj", type: "TInput" }],
                returnType: "TOutput | Promise<TOutput>",
            },
            GateDefinition: {
                // type GateDefinition<TInput = any, TOutput = any> = | GateMatcher<TInput> | { match: GateMatcher<TInput>; handle?: GateHandler<TInput, TOutput> };
                name: "GateDefinition",
                typeParameters: ["TInput", "TOutput"],
                parameters: [{
                    name: "config",
                    type: "GateMatcher<TInput> | { match: GateMatcher<TInput>; handle?: GateHandler<TInput, TOutput> }",
                }],
                returnType: "GateMatcher<TInput> | { match: GateMatcher<TInput>; handle?: GateHandler<TInput, TOutput> }",
            },
            GateMap: {
                // type GateMap<TInput = any, TOutput = any> = Record<string, GateDefinition<TInput, TOutput>>;
                name: "GateMap",
                typeParameters: ["TInput", "TOutput"],
                parameters: [{
                    name: "config",
                    type: "Record<string, GateDefinition<TInput, TOutput>>",
                }],
                returnType: "Record<string, GateDefinition<TInput, TOutput>>",
            },
            __primaryKernelType: "GateDefinition",
        }
    },
    function: {
        types: {} as {
            ClassInput:
            | string
            | number
            | boolean
            | null
            | undefined
            | ReturnType<typeof self.function.types.ClassInput>[]
            | Record<string, boolean | null | undefined>
            AnimationVariant: {
                enter?: ReturnType<typeof self.function.types.ClassInput>
                exit?: ReturnType<typeof self.function.types.ClassInput>
                hover?: ReturnType<typeof self.function.types.ClassInput>
                focus?: ReturnType<typeof self.function.types.ClassInput>
                active?: ReturnType<typeof self.function.types.ClassInput>
            }
            MotionVariant: {
                initial?: Record<string, any>
                animate?: Record<string, any>
                exit?: Record<string, any>
                transition?: Record<string, any>
                whileHover?: Record<string, any>
                whileFocus?: Record<string, any>
                whileTap?: Record<string, any>
            }
            AsConfig: Record<string, Record<string, ReturnType<typeof self.AsNode.types>>>
            AsNode: Record<string, any> & { parent: string }
            SlotRecord: Record<string, ReturnType<typeof self.function.types.ClassInput>>
            VariantSchema: Record<string, Record<string, ReturnType<typeof self.function.types.ClassInput>>>
            SlotVariantSchema: Record<
                string,
                Record<string, ReturnType<typeof self.function.types.SlotRecord>>
            >
            AnyVariantSchema:
            | ReturnType<typeof self.function.types.VariantSchema>
            | ReturnType<typeof self.function.types.SlotVariantSchema>
            AnimationPresetMap: Record<
                string,
                | ReturnType<typeof self.function.types.AnimationVariant>
                | ReturnType<typeof self.function.types.MotionVariant>
            >
        }
    },
}))
export const rune_generics = Incantations_Generics(({ self, incantations_Lvl2 }: any) => ({
    kernelConfig: {
        types: {} as <
            S extends string,
            V extends ReturnType<typeof incantations_Lvl2.AnyVariantSchema.types>,
            T = unknown,
            I = unknown,
            E = unknown,
            C = unknown,
            SP = unknown,
            SO = unknown,
            CL = unknown,
            G = unknown
        >(config: {
            __S__?: S
            __V__?: V
            __T__?: T
            __I__?: I
            __E__?: E
            __C__?: C
            __SP__?: SP
            __SO__?: SO
            __CL__?: CL
            __G__?: G
            // STYLES
            styles?: {
                base?: React.CSSProperties;
                variants?: Record<string, Record<string, React.CSSProperties>>;
                defaultVariants?: Record<string, string>;
            }
            slots?: Record<S, ReturnType<typeof incantations_Lvl2.function.types.ClassInput>>
            base?: ReturnType<typeof incantations_Lvl2.function.types.ClassInput>
            // VARIANTS
            variants?: V
            compoundVariants?: S extends never
            ? ReturnType<typeof self.CompoundVariant.types>
            : ReturnType<typeof self.SlotCompoundVariant.types>[]
            defaultVariants?: { [K in keyof V]?: keyof V[K] }
            // ANIMATIONS
            animation?:
            | (S extends never
                ? | ReturnType<typeof incantations_Lvl2.AnimationVariant.types>
                | ReturnType<typeof incantations_Lvl2.AnimationPresetMap.types>
                : Record<S, ReturnType<typeof incantations_Lvl2.AnimationVariant.types>>)
            | undefined
            transition?:
            | (S extends never
                ? | ReturnType<typeof incantations_Lvl2.AnimationVariant.types>
                | ReturnType<typeof incantations_Lvl2.AnimationPresetMap.types>
                : Record<S, ReturnType<typeof incantations_Lvl2.AnimationVariant.types>>)
            | undefined
            // TYPES
            enum?: E
            types?: T
            interface?: I
            // EXTEND
            extend?: string
            cloud?: CL
            // SYNC
            sync?: string
            master?: boolean
            // CONTEXT
            context?: (props: any) => any
            useContext?: any
            createContext?: any
            sauronContext?: any
            reactContext?: any
            useReactContext?: any
            _compiledReactContext?: any
            // MACHINES
            stateMachine?: {
                [K in keyof V]?: ReturnType<typeof self.StateMachineConfig.types>
            }
            logicMachine?: Record<string, {
                ON?: Record<string, string>
                ASYNC_GUARD?: (props: any) => Promise<any> | boolean | void
                actions?: string[]
            }>
            __logicMachineRunner?: any
            getLogicState?: () => Record<string, string>
            __machineRunner?: ReturnType<typeof incantations_Lvl2.machine_runner.types> | null
            getMachineState?: () => Record<string, string>
            variantMachine?: any
            // FREYR AND GLOBAL
            global?: () => G
            freyrClasses?: string
            freyrkernel?: CSSProperties
            __globalContent?: Record<string, any>
            __isGlobalized__?: boolean
            freyr?: {
                mode?: ReturnType<typeof incantations_Lvl2.kernel_freyr.enum.mode>
                theme?: ReturnType<typeof incantations_Lvl2.kernel_freyr.enum.themes>
                version?: ReturnType<typeof incantations_Lvl2.kernel_freyr.enum.version>
                fonts?: ReturnType<typeof incantations_Lvl2.kernel_freyr.enum.fonts>
                presets?: ReturnType<typeof incantations_Lvl2.kernel_freyr.enum.presets>
            } | ((props: any) => any)
            classNames?: any
            customTheme?: any
            customCSS?: any
            // DEVTOOLS
            __location?: {
                file: string
                line: number
                column: number
                functionName: string
            }
            __definitionName?: string
            // AS
            as?: ReturnType<typeof incantations_Lvl2.AsConfig.types>
            asName?: string
            // SINGLES
            aliases?: { [K in keyof V]?: Record<string, keyof V[K]> }
            // CONSTANTS
            constants?: C
            // SPECS
            specs?: SP
            // SOURCE
            source?: SO
            docs?: {
                [K in keyof V]?: {
                    description?: string
                    values?: { [J in keyof V[keyof V]]?: string }
                }
            } & { description?: string }
        }) => {
            __S__?: S
            __V__?: V
            __T__?: T
            __I__?: I
            __E__?: E
            __C__?: C
            __SP__?: SP
            __SO__?: SO
            __CL__?: CL
            __G__?: G
            slots?: Record<S, ReturnType<typeof incantations_Lvl2.function.types.ClassInput>>
            base?: ReturnType<typeof incantations_Lvl2.function.types.ClassInput>
            freyr?: {
                mode?: ReturnType<typeof incantations_Lvl2.kernel_freyr.enum.mode>
                theme?: ReturnType<typeof incantations_Lvl2.kernel_freyr.enum.themes>
                version?: ReturnType<typeof incantations_Lvl2.kernel_freyr.enum.version>
                fonts?: ReturnType<typeof incantations_Lvl2.kernel_freyr.enum.fonts>
                presets?: ReturnType<typeof incantations_Lvl2.kernel_freyr.enum.presets>
            } | ((props: any) => any)
            variants?: V
            compoundVariants?: S extends never
            ? ReturnType<typeof self.CompoundVariant.types>
            : ReturnType<typeof self.SlotCompoundVariant.types>[]
            defaultVariants?: { [K in keyof V]?: keyof V[K] }
            animation?:
            | (S extends never
                ? | ReturnType<typeof incantations_Lvl2.AnimationVariant.types>
                | ReturnType<typeof incantations_Lvl2.AnimationPresetMap.types>
                : Record<S, ReturnType<typeof incantations_Lvl2.AnimationVariant.types>>)
            | undefined
            transition?:
            | (S extends never
                ? | ReturnType<typeof incantations_Lvl2.AnimationVariant.types>
                | ReturnType<typeof incantations_Lvl2.AnimationPresetMap.types>
                : Record<S, ReturnType<typeof incantations_Lvl2.AnimationVariant.types>>)
            | undefined
            aliases?: { [K in keyof V]?: Record<string, keyof V[K]> }
            docs?: {
                [K in keyof V]?: {
                    description?: string
                    values?: { [J in keyof V[keyof V]]?: string }
                }
            } & { description?: string }
            types?: T
            interface?: I
            constants?: C
            specs?: SP
            source?: SO
            extend?: string
            cloud?: CL
            sync?: string
            master?: boolean
            // CONTEXT
            context?: (props: any) => any
            useContext?: any
            createContext?: any
            sauronContext?: any
            reactContext?: any
            useReactContext?: any
            _compiledReactContext?: any
            // MACHINES
            stateMachine?: {
                [K in keyof V]?: ReturnType<typeof self.StateMachineConfig.types>
            }
            logicMachine?: Record<string, {
                ON?: Record<string, string>
                ASYNC_GUARD?: (props: any) => Promise<any> | boolean | void
                actions?: string[]
            }>
            __logicMachineRunner?: any
            getLogicState?: () => Record<string, string>
            __machineRunner?: ReturnType<typeof incantations_Lvl2.machine_runner.types> | null
            getMachineState?: () => Record<string, string>
            variantMachine?: any
            enum?: E
            as?: ReturnType<typeof incantations_Lvl2.AsConfig.types>
            global?: () => G
            asName?: string
            freyrClasses?: string
            freyrkernel?: CSSProperties
            classNames?: any
            customTheme?: any
            customCSS?: any
            __globalContent?: Record<string, any>
            __isGlobalized__?: boolean
            __location?: {
                file: string
                line: number
                column: number
                functionName: string
            }
            __definitionName?: string
            styles?: {
                base?: React.CSSProperties;
                variants?: Record<string, Record<string, React.CSSProperties>>;
                defaultVariants?: Record<string, string>;
            }
        }
    },
}))
```

- incantation lvl 2 
```tsx
export const QSVars = Incantations_lvl2(({ self, this }: any) => ({
    qs: {
        docs: {
            description: "Quad Sidebar, where the top and bottom bar not only work perfectly when using the inset variant as it pushes the page towards the middle. They EVEN react to the left and right sidebar, leaving the top bar open, and opening the right bar... the top bar will actually push itself or get pushed towards the middle of the page and the same go for the left side as well. Making it so that, when all 4 bars are open, nothing overlaps and the top and bottom bars react perfectly with the left and ride sidebars open functionality.",
            defaultProps: {},
            values: {
                primary: "",
                ghost: "",
            },
        },
        constants: {
            open: `w-[${DEFAULT_WIDTH}px]`,
            closed: `w-[0px]`,
        },
        variantMachine: {
            base: 'qsleft  group/input-group flex flex-col',
            variant: {
                onPageLayout: {
                    base: `relative bg-background flex flex-col h-full row-span-1 col-start-1 row-start-1 rounded-lg border border-sidebar-border shadow-sm items-start p-2 overflow-y-auto transition-transform duration-500 z-5`,
                    variants: {
                        variant: {
                            cyber_punk: 'bg-neutral-900 border-r border-neutral-700 h-full CYBER_PUNK',
                            inset: 'h-full border-transparent bg-background',
                        },
                    },
                    states: self.qs.constants.extend({}),
                    animation: self.qs.animation.extend({}),
                    defaultVariants: { variant: "inset" },
                },
                sidebar: {
                    base: `fixed inset-y-0 z-20 bg-sidebar flex flex-col transition-transform duration-500 h-full `,
                    variants: {},
                    animation: self.qs.animation.extend({}),
                    states: self.qs.constants.extend({}),
                },
                inset: {
                    base: `fixed inset-y-0 z-99 bg-transparent  p-[15px] flex flex-col transition-transform duration-500  h-full p-2`,
                    variants: {},
                    animation: self.qs.animation.extend({}),
                    states: self.qs.constants.extend({}),
                },
                inset_component: {
                    base: `inset_component relative  inset-y-0 z-99 bg-transparent  flex flex-col transition-transform duration-500  h-full p-2`,
                    variants: {},
                    animation: self.qs.animation.extend({}),
                    states: self.qs.constants.extend({}),
                },
                floating: {
                    base: `fixed inset-y-0 z-20 bg-sidebar rounded-[15px] flex flex-col transition-transform duration-300 shadow-2xl h-full p-2`,
                    variants: {},
                    animation: self.qs.animation.extend({}),
                    states: self.qs.constants.extend({}),
                },
                frosted: {
                    base: `fixed inset-y-0 z-20 backdrop-blur-2xl bg-background/80 border border-white/10 shadow-xl flex flex-col transition-transform duration-300 h-full`,
                    variants: {},
                    animation: self.qs.animation.extend({}),
                    states: self.qs.constants.extend({}),
                },
                card: {
                    base: `fixed z-20 bg-sidebar rounded-xl shadow-2xl flex flex-col transition-all duration-300 my-[5vh] max-h-[90vh] overflow-auto h-full`,
                    variants: {},
                    animation: self.qs.animation.extend({}),
                    states: self.qs.constants.extend({}),
                },
                glass: {
                    base: `fixed inset-y-0 z-20 backdrop-blur-xl bg-white/10 border border-white/20 shadow-lg flex flex-col transition-transform duration-300 h-full`,
                    variants: {},
                    animation: self.qs.animation.extend({}),
                    states: self.qs.constants.extend({}),
                },
                compact_card: {
                    base: `fixed z-20 bg-sidebar rounded-lg shadow-lg flex flex-col transition-all duration-300 my-2 max-h-[95vh] overflow-auto`,
                    variants: {},
                    animation: self.qs.animation.extend({}),
                    states: self.qs.constants.extend({}),
                },
                bordered: {
                    base: `fixed inset-y-0 z-20 bg-sidebar border border-primary/20 rounded-lg shadow-sm flex flex-col transition-transform duration-300 h-full`,
                    variants: {},
                    animation: self.qs.animation.extend({}),
                    states: self.qs.constants.extend({}),
                },
                minimal: {
                    base: `fixed inset-y-0 z-20 bg-sidebar flex flex-col transition-transform duration-300 h-full`,
                    variants: {},
                    animation: self.qs.animation.extend({}),
                    states: self.qs.constants.extend({}),
                },
                elevated: {
                    base: `fixed inset-y-0 z-20 bg-sidebar shadow-2xl rounded-2xl border border-border/60 flex flex-col transition-transform duration-300 h-full`,
                    variants: {},
                    animation: self.qs.animation.extend({}),
                    states: self.qs.constants.extend({}),
                },
            },
            defaultVariants: { variant: "inset" },
            animation: self.qs.animation.extend({}),
        },
        transition: {
            show: {
                opacity: 1,
                scale: 1,
                transition: {
                    type: 'spring',
                    stiffness: 300,
                    damping: 30,
                    mass: 0.6,
                    restDelta: 0.001,
                }
            },
            hide: {
                opacity: 0,
                scale: 0.95,
                transition: {
                    type: 'spring',
                    stiffness: 300,
                    damping: 30,
                    mass: 0.6,
                    restDelta: 0.001,
                }
            }
        },
        slots: {
            root: "",
            header: "flex items-center px-6 py-4",
            body: "px-6 py-4",
            footer: "flex items-center px-6 py-4 border-t",
        },
        animation: {
            enter: "transition-opacity duration-200 ease-out",
            exit: "transition-opacity duration-150 ease-in",
            hover: "hover:brightness-110",
            focus: "focus:ring-2",
        },
        specs: {
            container: {
                width: "240px",
                height: "100vh",
                display: "flex",
                flexDirection: "column",
                padding: "12px 8px",
                gap: "2px" // Very tight gap between sibling items in the same group
            },
            sectionHeader: {
                fontSize: "11px",
                fontWeight: "500",
                padding: "0 8px",
                marginTop: "16px",
                marginBottom: "4px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between"
            },
            item: {
                height: "30px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 8px",
                borderRadius: "4px",
                fontSize: "13px",
                cursor: "pointer",
                gap: "8px"
            }
        },
        interface: {} as {
            variant?: ReturnType<typeof self.qs.types.variant>
            leftState: "expanded" | "collapsed"
            rightState: "expanded" | "collapsed"
            topbarState: "expanded" | "collapsed"
            bottombarState: "expanded" | "collapsed"

            openLeft: boolean
            openRight: boolean
            openTopbar: boolean
            openBottombar: boolean

            openMobile: boolean
            openMobileRight: boolean
            openMobileTopbar: boolean
            openMobileBottombar: boolean

            isMobile: boolean
            masterSide: string

            sidebarWidth: number
            rightWidth: number
            topbarHeightValue: number
            bottombarHeightValue: number

            leftVariant: ReturnType<typeof self.themes.enums.themes>
            rightVariant: ReturnType<typeof self.themes.enums.themes>
            topbarVariant: ReturnType<typeof self.themes.enums.themes>
            bottombarVariant: ReturnType<typeof self.themes.enums.themes>

            isIconLeftActive: boolean
            setIsIconLeftActive: (open: boolean) => void
            iconLeftWidth: number
            setIconLeftWidth: (width: number) => void

            isIconRightActive: boolean
            setIsIconRightActive: (open: boolean) => void
            iconRightWidth: number
            setIconRightWidth: (width: number) => void

            topHeight: string
            setTopHeight: (height: string) => void
            bottomHeight: string
            setBottomHeight: (height: string) => void
            leftSpacing: string
            setLeftSpacing: (width: string) => void
            rightSpacing: string
            setRightSpacing: (width: string) => void

            setOpenLeft: (open: boolean) => void
            setOpenRight: (open: boolean) => void
            setOpenTopbar: (open: boolean) => void
            setOpenBottombar: (open: boolean) => void

            setOpenMobile: (open: boolean) => void
            setOpenMobileRight: (open: boolean) => void
            setOpenMobileTopbar: (open: boolean) => void
            setOpenMobileBottombar: (open: boolean) => void

            toggleLeft: () => void
            toggleRight: () => void
            toggleTopbar: () => void;
            toggleBottombar: () => void;

            setVariant: (variant: ReturnType<typeof self.qs.variants.variant>) => void
            // VariantProps<ReturnType<typeof self.popoverContent.variants>>["size"]
            setDsdVariant: (variant: ReturnType<typeof self.drawer>) => void
            setDsdDirection: (direction: VariantProps<ReturnType<typeof self.drawerSheet.variants>>["direction"]) => void
            setDsdSize: (size: VariantProps<ReturnType<typeof self.drawer.variants>>["size"]) => void


            setDSMenuItemVariant: (variant: ReturnType<typeof self.menuItem.types>) => void;
            setDSMenuSubButtonVariant: (variant: ReturnType<typeof self.menuSubButton.types>) => void;
            setDSMenuSubButtonSize: (size: VariantProps<ReturnType<typeof self.menuSubButton.variants>>["size"]) => void

            setDSGroupVariant: (variant: ReturnType<typeof self.group.types>) => void;
            setDSGroupLabelVariant: (variant: ReturnType<typeof self.groupLabel.types>) => void;
            setDSHeaderVariant: (variant: ReturnType<typeof self.header.types>) => void;
            setDSFooterVariant: (variant: ReturnType<typeof self.footer.types>) => void;

            openCustomSidebar: boolean
            customSidebarsState: "expanded" | "collapsed"
            openMobiletCustomSidebar: boolean
            customSidebarsHeightValue: number
            customSidebarsWidthValue: number
            isIconCustomSidebarActive: boolean
            setIsIconCustomSidebarActive: (open: boolean) => void
            iconCustomSidebarWidth: number
            setIconCustomSidebarWidth: (width: number) => void
            setOpenCustomSidebar: (open: boolean) => void
            setOpenMobileCustomSidebar: (open: boolean) => void
            setCustomSidebarVariant: (variant: ReturnType<typeof self.qs.variants.variant>) => void
            customSidebarVariant: ReturnType<typeof self.themes.enums.themes>

            customSidebars: Record<string, boolean>;
            setCustomSidebar: any
            //  setCustomSidebar: 
            toggleCustomSidebar: 
            getCustomSidebarState: 


            className?: string
            style?: ReturnType<typeof self.themes.enums.themes>

        },
        types: {} as React.ComponentProps<"div"> & {
            variant?: "sidebar" | "inset" | "floating" | "frosted" | "floating-card" | "glass" | "compact-card" | "minimal" | "bordered" | "elevated" | 'onPageLayout' | 'inset_component',
            collapsible?: "offcanvas" | "icon" | "none",
            selectionMode?: 'single' | 'multi' | 'range' | 'none',
            side: "left" | "right" | "top" | "bottom" | string,
            filterMode?: 'filter' | 'search',
            loadingUI?: boolean
            locked?: boolean
            minWidth?: string
            maxWidth?: string
            onOpenChange?: any
            className?: string
            children?: ReactNode
        },
        context: ({
            rightDefaultOpen = DEFAULT_OPEN_RIGHT,
            leftDefaultOpen = DEFAULT_OPEN,
            topDefaultOpen = DEFAULT_OPEN_TOP,
            bottomDefaultOpen = DEFAULT_OPEN_BOTTOM,
            customSidebarDefaultOpen = DEFAULT_OPEN_CUSTOM,

            xMaxWidth = X_MAX_WIDTH,
            xMinWidth = X_MIN_WIDTH,
            yMaxHeight = Y_MAX_HEIGHT,
            yMinHeight = Y_MIN_HEIGHT,

            leftShortcut = QS_KEYBOARD_SHORTCUT_LEFT,
            rightShortcut = QS_KEYBOARD_SHORTCUT_RIGHT,
            topShortcut = QS_KEYBOARD_SHORTCUT_TOP,
            bottomShortcut = QS_KEYBOARD_SHORTCUT_BOTTOM,
            customSidebarShortcut = QS_KEYBOARD_SHORTCUT_CUSTOM,

            variant = DEFAULT_VARIANT,
            rightVariant = DEFAULT_VARIANT_RIGHT,
            topVariant = DEFAULT_VARIANT_TOP,
            bottomVariant = DEFAULT_VARIANT_BOTTOM,
            customSidebarVariant = DEFAULT_VARIANT_CUSTOM,
            masterSide: masterSideValue = MASTER_SIDE,

            leftState = DEFAULT_STATE,
            rightState = DEFAULT_STATE_RIGHT,
            topState = DEFAULT_STATE_TOP,
            bottomState = DEFAULT_STATE_BOTTOM,
            customSidebarState = DEFAULT_STATE_CUSTOM,

            leftWidth = DEFAULT_WIDTH,
            rightWidth = DEFAULT_WIDTH_RIGHT,
            topbarHeight = DEFAULT_HEIGHT_TOP,
            bottombarHeight = DEFAULT_HEIGHT_BOTTOM,
            customSidebarHeight = DEFAULT_HEIGHT_CUSTOM,
            customSidebarWidth = DEFAULT_WIDTH_CUSTOM,

        }: ReturnType<typeof self.qs.interface>) => {
            const isMobile = useIsMobile();
            // #################################################################################
            // #region SIDEBARS
            const [masterSide, setMasterSide] = useState(masterSideValue);
            const [openLeft, setOpenLeft] = useState(leftDefaultOpen);
            const [openRight, setOpenRight] = useState(rightDefaultOpen);
            const [openTopbar, setOpenTopbar] = useState(topDefaultOpen);
            const [openBottombar, setOpenBottombar] = useState(bottomDefaultOpen);
            const [openCustomSidebar, setOpenCustomSidebar] = useState(customSidebarDefaultOpen);

            const [openMobile, setOpenMobile] = useState(false);
            const [openMobileRight, setOpenMobileRight] = useState(false);
            const [openMobileTopbar, setOpenMobileTopbar] = useState(false);
            const [openMobileBottombar, setOpenMobileBottombar] = useState(false);
            const [openMobiletCustomSidebar, setOpenMobiletCustomSidebar] = useState(false);

            const [variantValue, setVariant] = useState<ReturnType<typeof self.qs.variants.variant>>(variant as ReturnType<typeof self.qs.variants.variant>);
            const [rightVariantValue, setRightVariant] = useState<ReturnType<typeof self.qs.variants.variant>>(rightVariant as ReturnType<typeof self.qs.variants.variant>);
            const [topVariantValue, setTopVariant] = useState<ReturnType<typeof self.qs.variants.variant>>(topVariant as ReturnType<typeof self.qs.variants.variant>);
            const [bottomVariantValue, setBottomVariant] = useState<ReturnType<typeof self.qs.variants.variant>>(bottomVariant as ReturnType<typeof self.qs.variants.variant>);
            const [customSidebarVariantValue, setCustomSidebarVariant] = useState<ReturnType<typeof self.qs.variants.variant>>(customSidebarVariant as ReturnType<typeof self.qs.variants.variant>);

            const [isIconLeftActive, setIsIconLeftActive] = useState(false);
            const [iconLeftWidth, setIconLeftWidth] = useState(0);
            const [isIconRightActive, setIsIconRightActive] = useState(false);
            const [iconRightWidth, setIconRightWidth] = useState(0);
            const [isIconCustomSidebarActive, setIsIconCustomSidebarActive] = useState(false);
            const [iconCustomSidebarWidth, setIconCustomSidebarWidth] = useState(0);

            const [topHeight, setTopHeight] = useState('0px');
            const [bottomHeight, setBottomHeight] = useState('0px');
            const [leftSpacing, setLeftSpacing] = useState('0px');
            const [rightSpacing, setRightSpacing] = useState('0px');

            const [leftWidthValue, setLeftWidth] = useState(leftWidth);
            const [rightWidthValue, setRightWidth] = useState(rightWidth);
            const [topHeightValue, setTopHeightValue] = useState(topbarHeight);
            const [bottomHeightValue, setBottomHeightValue] = useState(bottombarHeight);
            const [customSidebarsWidthValue, setCustomSidebarsWidthValue] = useState(customSidebarWidth);
            const [customSidebarsHeightValue, setCustomSidebarsHeightValue] = useState(customSidebarHeight);

            const [xMaxWidthValue, setXMaxWidth] = useState(xMaxWidth);
            const [xMinWidthValue, setCMinWidth] = useState(xMinWidth);
            const [yMaxHeightValue, setYMaxHeight] = useState(yMaxHeight);
            const [yMinHeightValue, setYMinHeight] = useState(yMinHeight);

            const [leftShortcutValue, setleftShortcut] = useState(leftShortcut);
            const [rightShortcutValue, setrightShortcut] = useState(rightShortcut);
            const [topShortcutValue, settopShortcut] = useState(topShortcut);
            const [bottomShortcutValue, setbottomShortcut] = useState(bottomShortcut);
            const [customSidebarShortcutValue, setCustomSidebarShortcut] = useState(customSidebarShortcut);

            const [leftStateValue, setleftState] = useState(leftState);
            const [rightStateValue, setrightState] = useState(rightState);
            const [topStateValue, settopState] = useState(topState);
            const [bottomStateValue, setbottomState] = useState(bottomState);
            const [customSidebarStateValue, setCustomSidebarState] = useState(customSidebarState);

            // #endregion
            // #################################################################################
            // #region TOGGLES
            const toggleLeft = useCallback(() => {
                console.log('button clicked, current value', openLeft)
                console.log('toggleLeft triggered')
                if (isMobile) {
                    setOpenMobile(p => !p);
                } else {
                    setOpenLeft((p: any) => {
                        const next = !p;
                        document.cookie = `${QS_COOKIE_NAME}=${next}; path=/; max-age=${QS_COOKIE_MAX_AGE}`;
                        return next;
                    });
                }
                console.log('after setValue, current value', openLeft)
            }, [isMobile]);

            const toggleRight = useCallback(() => {
                console.log('toggleRight triggered')
                if (isMobile) {
                    setOpenMobileRight(p => !p);
                } else {
                    setOpenRight((p: any) => {
                        const next = !p;
                        document.cookie = `${QS_COOKIE_NAME_RIGHT}=${next}; path=/; max-age=${QS_COOKIE_MAX_AGE}`;
                        return next;
                    });
                }
            }, [isMobile]);

            const toggleTopbar = useCallback(() => {
                console.log('toggleTopbar triggered')
                if (isMobile) {
                    setOpenMobileTopbar(p => !p);
                } else {
                    setOpenTopbar((p: any) => {
                        const next = !p;
                        document.cookie = `${QS_COOKIE_NAME_TOP}=${next}; path=/; max-age=${QS_COOKIE_MAX_AGE}`;
                        return next;
                    });
                }
            }, [isMobile]);

            const toggleBottombar = useCallback(() => {
                console.log('toggleBottombar triggered')
                if (isMobile) {
                    setOpenMobileBottombar(p => !p);
                } else {
                    setOpenBottombar((p: any) => {
                        const next = !p;
                        document.cookie = `${QS_COOKIE_NAME_BOTTOM}=${next}; path=/; max-age=${QS_COOKIE_MAX_AGE}`;
                        return next;
                    });
                }
            }, [isMobile]);

            const toggleCustombar = useCallback(() => {
                console.log('toggleBottombar triggered')
                if (isMobile) {
                    setOpenMobiletCustomSidebar(p => !p);
                } else {
                    setOpenCustomSidebar((p: any) => {
                        const next = !p;
                        document.cookie = `${QS_COOKIE_NAME_CUSTOM}=${next}; path=/; max-age=${QS_COOKIE_MAX_AGE}`;
                        return next;
                    });
                }
            }, [isMobile]);

            const resizeSidebar = useCallback((side: 'left' | 'right' | 'top' | 'bottom') => {
                if (side === 'left') {
                    document.cookie = `${QS_RESIZE_COOKIE}-${side}=${leftWidthValue}; path=/; max-age=${QS_COOKIE_MAX_AGE}`
                    setLeftWidth(leftWidthValue)
                } else if (side === 'right') {
                    document.cookie = `${QS_RESIZE_COOKIE_RIGHT}-${side}=${rightVariantValue}; path=/; max-age=${QS_COOKIE_MAX_AGE}`
                    setRightWidth(rightVariantValue)
                } else if (side === 'top') {
                    document.cookie = `${QS_RESIZE_COOKIE_TOP}-${side}=${topVariantValue}; path=/; max-age=${QS_COOKIE_MAX_AGE}`
                    setTopHeightValue(topVariantValue)
                } else if (side === 'bottom') {
                    document.cookie = `${QS_RESIZE_COOKIE_BOTTOM}-${side}=${bottomVariantValue}; path=/; max-age=${QS_COOKIE_MAX_AGE}`
                    setBottomHeightValue(bottomVariantValue)
                } else {
                    document.cookie = `${QS_RESIZE_COOKIE_CUSTOM}-${side}=${customSidebarVariantValue}; path=/; max-age=${QS_COOKIE_MAX_AGE}`
                    setBottomHeightValue(customSidebarVariantValue)
                }
            }, [])

            const snapSidebar = useCallback((side: 'left' | 'right' | 'top' | 'bottom') => { resizeSidebar(side) }, [resizeSidebar])

            // #endregion
            // #################################################################################
            // #region SHORT CUTS
            useEffect(() => {
                const handler = (e: KeyboardEvent) => { if (e.key === QS_KEYBOARD_SHORTCUT_LEFT && (e.metaKey || e.ctrlKey)) { e.preventDefault(); toggleLeft(); } };
                window.addEventListener('keydown', handler);
                return () => window.removeEventListener('keydown', handler);
            }, [toggleLeft]);

            useEffect(() => {
                const handler = (e: KeyboardEvent) => { if (e.key === QS_KEYBOARD_SHORTCUT_RIGHT && (e.metaKey || e.ctrlKey)) { e.preventDefault(); toggleRight(); } };
                window.addEventListener('keydown', handler);
                return () => window.removeEventListener('keydown', handler);
            }, [toggleRight]);

            useEffect(() => {
                const handler = (e: KeyboardEvent) => { if (e.key === QS_KEYBOARD_SHORTCUT_TOP && (e.metaKey || e.ctrlKey)) { e.preventDefault(); toggleTopbar(); } };
                window.addEventListener('keydown', handler);
                return () => window.removeEventListener('keydown', handler);
            }, [toggleTopbar]);

            useEffect(() => {
                const handler = (e: KeyboardEvent) => { if (e.key === QS_KEYBOARD_SHORTCUT_BOTTOM && (e.metaKey || e.ctrlKey)) { e.preventDefault(); toggleBottombar(); } };
                window.addEventListener('keydown', handler);
                return () => window.removeEventListener('keydown', handler);
            }, [toggleBottombar]);

            useEffect(() => {
                const handler = (e: KeyboardEvent) => {
                    if (e.key !== 'Escape') return;
                    if ((variant === 'floating' || variant === 'glass' || variant === 'frosted') && openLeft) setOpenLeft(false);
                    if ((variant === 'floating' || variant === 'glass' || variant === 'frosted') && openRight) setOpenRight(false);
                    if ((variant === 'floating' || variant === 'glass' || variant === 'frosted') && openTopbar) setOpenTopbar(false);
                    if ((variant === 'floating' || variant === 'glass' || variant === 'frosted') && openBottombar) setOpenBottombar(false);
                };
                window.addEventListener('keydown', handler);
                return () => window.removeEventListener('keydown', handler);
            }, [variant, openLeft, openRight, openTopbar, openBottombar]);

            // #endregion
            // #################################################################################
            // #region DRAWER 
            const [dsdDirection, setDsdDirection] = useState<ReturnType<typeof self.drawer.interface.direction>>('bottom');
            const [dsdSize, setDsdSize] = useState<ReturnType<typeof self.drawer.interface.size>>('md');

            // #endregion
            // #################################################################################
            // #region MENU 
            const [DSMenuSubButtonVariant, setDSMenuSubButtonVariant] = useState<ReturnType<typeof self.menuSubButton.interface.variant>>('default' as any);
            const [DSMenuSubButtonSize, setDSMenuSubButtonSize] = useState<ReturnType<typeof self.menuSubButton.interface.size>>('default');
            // #endregion
            // #################################################################################
            // #region GROUP
            const [DSGroupVariant, setDSGroupVariant] = useState<ReturnType<typeof self.group.types>>('default' as any);
            const [DSGroupLabelVariant, setDSGroupLabelVariant] = useState<ReturnType<typeof self.groupLabel.types>>('default' as any);
            // #endregion
            // #################################################################################
            // #region LAYOUT
            const [DSHeaderVariant, setDSHeaderVariant] = useState<ReturnType<typeof self.header.types>>('default' as any);
            const [DSFooterVariant, setDSFooterVariant] = useState<ReturnType<typeof self.footer.types>>('default' as any);
            // #endregion
            // #################################################################################
            // #region CUSTOM SIDEBAR
            const [customSidebars, setCustomSidebarsState] = useState<Record<string, boolean>>({});
            const setCustomSidebar = useCallback(setCustomSidebarsState(prev => ({ ...prev, [key]: open })); }, []);
            const toggleCustomSidebar = useCallback(
                setCustomSidebarsState(prev => {
                    const next = !prev[key];
                    document.cookie = `${QS_COOKIE_NAME}_${key}=${next}; path=/; max-age=${QS_COOKIE_MAX_AGE}`;
                    return { ...prev, [key]: next };
                });
            }, []);
            const getCustomSidebarState = useCallback(
            // #endregion
            // #################################################################################
            // #region CONTEXT
            console.log('qsvars open left', openLeft,)
            const contextValue = useMemo<ReturnType<typeof self.qs.interface>>(() => ({
                // #region STATE
                masterSide, setMasterSide,
                leftState: openLeft ? 'expanded' : 'collapsed',
                rightState: openRight ? 'expanded' : 'collapsed',
                topbarState: openTopbar ? 'expanded' : 'collapsed',
                bottombarState: openBottombar ? 'expanded' : 'collapsed',
                customSidebarState: openCustomSidebar ? 'expanded' : 'collapsed',
                // #endregion 
                // #region OPEN
                openLeft,
                setOpenLeft: (o: boolean) => { setOpenLeft(o); },
                openRight,
                setOpenRight: (o: boolean) => { setOpenRight(o); },
                openTopbar,
                setOpenTopbar: (o: boolean) => { setOpenTopbar(o); },
                openBottombar,
                setOpenBottombar: (o: boolean) => { setOpenBottombar(o); },
                openCustomSidebar,
                setOpenCustomSidebar: (o: boolean) => { setOpenCustomSidebar(o); },
                // #endregion 
                // #region VARIANT
                variant: variantValue,
                setVariant,
                rightVariant: rightVariantValue,
                setRightVariant,
                topVariant: topVariantValue,
                setTopVariant,
                bottomVariant: bottomVariantValue,
                setBottomVariant,
                customSidebarVariant: customSidebarVariantValue,
                setCustomSidebarVariant,
                // #endregion 
                // #region WIDTH/HEIGHT
                sidebarWidth: leftWidthValue,
                setLeftWidth,
                rightWidth: rightWidthValue,
                setRightWidth,
                topbarHeight: topHeightValue,
                setTopHeightValue,
                bottombarHeight: bottomHeightValue,
                setBottomHeightValue,
                customSidebarsHeight: customSidebarsHeightValue,
                setCustomSidebarsHeightValue,
                customSidebarsWidth: customSidebarsWidthValue,
                setCustomSidebarsWidthValue,
                // #endregion 
                // #region CUSTOM SIDEBARS OHER
                customSidebars,
                setCustomSidebar,
                toggleCustomSidebar,
                getCustomSidebarState,
                // #endregion 
                // #region TOGGLE
                toggleLeft,
                toggleRight,
                toggleTopbar,
                toggleBottombar,
                toggleCustombar,
                // #endregion 
                // #region SPACING/PADDING
                topHeight,
                setTopHeight,
                bottomHeight,
                setBottomHeight,
                leftSpacing,
                setLeftSpacing,
                rightSpacing,
                setRightSpacing,
                // #endregion 
                // #region MOBILE
                isMobile,
                // #endregion 
                // #region MENU
                isIconLeftActive,
                setIsIconLeftActive,
                iconLeftWidth,
                setIconLeftWidth,
                isIconRightActive,
                setIsIconRightActive,
                iconRightWidth,
                setIconRightWidth,
                isIconCustomSidebarActive,
                setIsIconCustomSidebarActive,
                iconCustomSidebarWidth,
                setIconCustomSidebarWidth,
                // #endregion 
                // #region OPENMOBILE
                openMobile,
                setOpenMobile,
                openMobileRight,
                setOpenMobileRight,
                openMobileTopbar,
                setOpenMobileTopbar,
                openMobileBottombar,
                setOpenMobileBottombar,
                openMobiletCustomSidebar,
                setOpenMobiletCustomSidebar,
                // #region DRAWER
                dsdDirection,
                setDsdDirection,
                dsdSize,
                setDsdSize,
                // #endregion 
                // #region MENU
                DSMenuSubButtonVariant,
                setDSMenuSubButtonVariant,
                DSMenuSubButtonSize,
                setDSMenuSubButtonSize,
                DSGroupVariant,
                setDSGroupVariant,
                DSGroupLabelVariant,
                setDSGroupLabelVariant,
                DSHeaderVariant,
                setDSHeaderVariant,
                DSFooterVariant,
                setDSFooterVariant,
                // #endregion 

                // #region MIN/MAX WIDTH/HEIGHT
                xMaxWidthValue,
                setXMaxWidth,
                xMinWidthValue,
                setCMinWidth,
                yMaxHeightValue,
                setYMaxHeight,
                yMinHeightValue,
                setYMinHeight,
                // #endregion 
                // #region SHORTCUTS
                leftShortcutValue,
                setleftShortcut,
                rightShortcutValue,
                setrightShortcut,
                topShortcutValue,
                settopShortcut,
                bottomShortcutValue,
                setbottomShortcut,
                customSidebarShortcutValue,
                setCustomSidebarShortcut,
                // #endregion 
                // #region STATEVALUE
                leftStateValue,
                setleftState,
                rightStateValue,
                setrightState,
                topStateValue,
                settopState,
                bottomStateValue,
                setbottomState,
                customSidebarStateValue,
                setCustomSidebarState,
                // #endregion 
                // #region OTHER
                resizeSidebar,
                snapSidebar,
            }), [
                leftStateValue,
                rightStateValue,
                topStateValue,
                bottomStateValue,
                customSidebarStateValue,
                //, 
                openLeft,
                openRight,
                openTopbar,
                openBottombar,
                openCustomSidebar,
                setOpenLeft,
                setOpenRight,
                setOpenTopbar,
                setOpenBottombar,
                setOpenCustomSidebar,
                //, 
                variant,
                setVariant,
                rightVariant,
                setRightVariant,
                topVariant,
                setTopVariant,
                bottomVariant,
                setBottomVariant,
                customSidebarVariant,
                setCustomSidebarVariant,
                //, 
                leftWidthValue,
                setLeftWidth,
                rightWidth,
                setRightWidth,
                topbarHeight,
                setTopHeightValue,
                bottombarHeight,
                setBottomHeightValue,
                customSidebarsHeightValue,
                setCustomSidebarsHeightValue,
                customSidebarsWidthValue,
                setCustomSidebarsWidthValue,
                //, 
                toggleLeft,
                toggleRight,
                toggleTopbar,
                toggleBottombar,
                //, 
                topHeight,
                setTopHeight,
                bottomHeight,
                setBottomHeight,
                leftSpacing,
                setLeftSpacing,
                rightSpacing,
                setRightSpacing,
                //, 
                isMobile,
                //, 
                isIconLeftActive,
                setIsIconLeftActive,
                iconLeftWidth,
                setIconLeftWidth,
                isIconRightActive,
                setIsIconRightActive,
                iconRightWidth,
                setIconRightWidth,
                isIconCustomSidebarActive,
                setIsIconCustomSidebarActive,
                iconCustomSidebarWidth,
                setIconCustomSidebarWidth,
                //, 
                openMobile,
                setOpenMobile,
                openMobileRight,
                setOpenMobileRight,
                openMobileTopbar,
                setOpenMobileTopbar,
                openMobileBottombar,
                setOpenMobileBottombar,
                openMobiletCustomSidebar,
                setOpenMobiletCustomSidebar,
                //, 
                dsdDirection,
                setDsdDirection,
                dsdSize,
                setDsdSize,
                //, 
                DSMenuSubButtonVariant,
                setDSMenuSubButtonVariant,
                DSMenuSubButtonSize,
                setDSMenuSubButtonSize,
                DSGroupVariant,
                setDSGroupVariant,
                DSGroupLabelVariant,
                setDSGroupLabelVariant,
                DSHeaderVariant,
                setDSHeaderVariant,
                DSFooterVariant,
                setDSFooterVariant,
                //, 
                customSidebars,
                setCustomSidebar,
                toggleCustomSidebar,
                getCustomSidebarState,
                //, 
                xMaxWidthValue,
                setXMaxWidth,
                xMinWidthValue,
                setCMinWidth,
                yMaxHeightValue,
                setYMaxHeight,
                yMinHeightValue,
                setYMinHeight,
                //, 
                leftShortcutValue,
                setleftShortcut,
                rightShortcutValue,
                setrightShortcut,
                topShortcutValue,
                settopShortcut,
                bottomShortcutValue,
                setbottomShortcut,
                customSidebarShortcutValue,
                setCustomSidebarShortcut,
                //, 
                leftStateValue,
                setleftState,
                rightStateValue,
                setrightState,
                topStateValue,
                settopState,
                bottomStateValue,
                setbottomState,
                customSidebarStateValue,
                setCustomSidebarState,
                //, 
                resizeSidebar,
                snapSidebar,
            ]);
            return contextValue
        },
        compoundVariants: [{ intent: "primary", size: "lg", class: "shadow-lg shadow-primary/25" },],// placeholder data
        aliases: { intent: { cta: "primary", remove: "danger" } },// placeholder data
        stateMachine: {// placeholder data
            state: {
                initial: "idle",
                transitions: {
                    idle: ["loading"],
                    loading: ["success", "error"],
                    success: ["idle"],
                    error: ["idle"],
                },
            },
        },
        enum: {} as {// placeholder data
            Note: "note",
            Todo: "todo",
            Reminder: "reminder",
        },
    },
}));

```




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
