# @blobatar/vue

## 2.9.1

## 2.9.0

### Minor Changes

- b87637c: Add `defs` and `paint`, so the body can be filled with a gradient, a pattern or an image instead of a flat color.
  
  ```ts
  blobatar(user.email, {
    defs: `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
             <stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#818cf8"/>
           </linearGradient>`,
    paint: "url(#sky)",
  });
  ```
  
  `defs` is SVG markup for a `<defs>` block, emitted as given. `paint` is what the body is drawn with in place of its color, usually `url(#id)` into `defs`. A pattern can layer a base color, an image and a gradient over it.
  
  `paint` replaces what is drawn and leaves the color alone, so the eyes keep their contrast and a tinting `expression` still tints them. That is the difference from `palette: { head: "url(#id)" }`, which replaces the color, so a tinting pose has no color to mix and the paint is lost. It works in the string API, in `blobatarUri` and in the static `<img>`, where `defs` travels inside the image, and with `animate`, where `defs` leads the inline markup and `paint` goes into `--mo-head`, so no adapter renders anything new. The README has a section on ids and on `<image>` inside an `<img>`.
  
  Blobatars without `defs` and `paint` render byte-identically to before, and the seed to look mapping does not move: the golden fixture is untouched. The animated markup still does not depend on the expression.
  
  `@blobatar/vue`, `@blobatar/solid`, `@blobatar/preact`, `@blobatar/svelte` and `@blobatar/angular` forward the two new props the same way they forward `palette`. They are web SVG only: `@blobatar/react-native` has no markup to put them in, so its props omit them, as they omit `animate`, and the Flutter port does not gain them. The React Native entry is listed only because the set is versioned together.
- 42d2228: The mapping does not move: renders without `season` are byte-identical to 2.8.0.
  
  Add `season`, a costume for a date, with `blobatar/seasonal` as its entry point.
  
  ```ts
  import { seasonNow } from "blobatar/seasonal";
  blobatar(user.email, { season: seasonNow() });
  ```
  
  `halloween` (24 Oct – 1 Nov) makes each name a pumpkin or a ghost; `christmas` (10–26 Dec) adds a Santa hat, and a beard for half the names. `seasonNow()` is the only function that reads the clock, so `blobatar()` stays deterministic. A season costs about 1.6 KB gzipped to whoever imports it and 93 B in the core. Every adapter forwards the prop the way it forwards `expression`; the Flutter port has no `season` yet.

## 2.8.0

### Minor Changes

- 5b47179: Add `backgroundColor`, a direct way to set the backdrop's fill color.
  
  ```ts
  blobatar(user.email, { background: "circle", backgroundColor: "#fef3c7" });
  ```
  
  It has no effect unless a backdrop is drawn, since there is no plate to color otherwise, and an explicit `palette.bg` still wins if both are given.
  
  Unlike `palette: { bg }`, it keeps the contrast guarantee: a `#rgb`/`#rrggbb` plate takes the default backdrop's place in the contrast floors, so the body is pushed off the color that is actually drawn instead of vanishing into it. Any other CSS color (`var(--x)`, a named color) is painted as given. Blobatars without a `backgroundColor`, or without a backdrop, render byte-identically to before.
  
  Every adapter (`@blobatar/react`, `@blobatar/vue`, `@blobatar/solid`, `@blobatar/preact`, `@blobatar/svelte`, `@blobatar/react-native`) forwards the new prop the same way it forwards `background`, and the Flutter port gains `BlobatarOptions.backgroundColor` with the same behaviour.

## 2.7.0

### Minor Changes

- d62e6d0: Add `@blobatar/vue/gaze`, `@blobatar/solid/gaze` and `@blobatar/preact/gaze`. Every adapter can now reach the pointer-driven gaze layer, under the shape its framework reaches an element with.
  
  ```tsx
  const { ref } = useGaze({ travel: 3, lookAt: "pointer" });        // Preact
  <Blobatar elementRef={ref} name={user.email} animate="always" />;
  
  const eyes = createGaze({ travel: 3, target: "pointer" });        // Solid
  <Blobatar ref={eyes} name={user.email} animate="always" />;
  ```
  
  ```vue
  <script setup>
  const blob = ref();
  useGaze(blob, { travel: 3, target: "pointer" });                  // Vue
  </script>
  <template><Blobatar ref="blob" :name="user.email" animate="always" /></template>
  ```
  
  Four bindings and three shapes, because the frameworks disagree about how a caller reaches an element rather than about the layer. Preact's is React's hook, near-verbatim, since the two adapters are read side by side. Solid's is the ref itself — a function carrying the driver's seams, which a function can do because it is an object — and it needs no callback ref, no dependency array and no re-applied target, because a Solid component body runs once. Vue's takes the ref instead of handing one back, since a template ref is something the caller already owns, and reads `$el` off it because `<Blobatar>` is a component; the same call works on an `<svg>` of your own.
  
  Where React's hook takes `lookAt` declaratively — a construction-time option that looks declarative is a trap in something that re-renders — Vue's and Solid's keep the driver's own `target`, which is construction-time and says so. Aiming that changes goes through `lookAt` in a `watchEffect` or a `createEffect` of your own, and aiming before the blobatar has mounted is remembered rather than dropped, which is what makes those effects work at all.
  
  **Preact takes `elementRef`, not `ref`.** Preact pulls `ref` out of a function component's props before the component sees them and hands it the component's internal instance rather than a DOM node, so `<Blobatar ref={…}>` yields something with no `getBoundingClientRect` on it. The React-style behaviour lives in `preact/compat`, and importing compat would put it in the graph of every consumer, including the ones rendering a static list. So the adapter carries a second name for the same thing — 15 B on its row — and it lands on whichever element the mode renders. Solid needed no adapter change at all: a `ref` on a Solid component is an ordinary prop, and `<Blobatar>` already spreads what it does not read onto its element, where Solid's own `spread` calls it with the node.
  
  **`@blobatar/react/gaze` no longer starts a driver on a static blobatar.** With `animate` off the component renders an `<img>`, which has no eyes; the hook built a driver on it anyway, so a page that turned animation off kept a pointer listener and a frame loop running for a picture that could not move. It is inert there now, and `ref` accepts the `<img>` as well as the `<svg>` so that toggling `animate` is not a compile error.
  
  All four are checked in a real browser by `bun run probe` in `packages/harness` — six checks each, the same six. They are DOM plumbing this repository does not own (a symbol-keyed prop carried by a spread, a `ref` read out of a rest object, `$el` off a component instance, a callback ref Preact declines to give), none of it visible to a test that reads markup, and Svelte's does not run under `generate: "server"` at all. The React defect above is what that gate found on its first full run.

## 2.6.0

## 2.5.0

## 2.4.0

## 2.3.1

## 2.3.0

## 2.2.0

### Minor Changes

- 011915a: Adapters are published under their own names: **`@blobatar/react`** and **`@blobatar/vue`**.
  
  Nothing breaks. `blobatar/react` and `blobatar/vue` keep working and render exactly what they always did — the new packages re-export them, so they are the same component and cannot drift. Move when it suits you:
  
  ```sh
  bunx blobatar-codemod .
  bun add @blobatar/react
  ```
  
  The old subpaths are deprecated and frozen, and go in v3. They are also the last two: adapters added from here on are packages only, so `blobatar`'s optional peer list stops growing at `react` and `vue` instead of naming every framework the library ever supports.
  
  Also new: `blobatar/internal` (`_parts`, `_layout`, `serializeVars`), the entry point adapters build against. Its shape changes only on a major, together with every `@blobatar/*` package. It is not a general-purpose API — `blobatar()` and `blobatarUri()` remain the public answers for rendering markup.
  
  No blobatar changes. Faces are byte-identical to the previous release.
