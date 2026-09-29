# SceneForge

Browser-based **3D product configuration and room planning** platform.

Built with **Next.js 14 (App Router)**, TypeScript (strict), Tailwind CSS, Three.js, React Three Fiber, Drei, and Zustand.

---

## What is SceneForge?

SceneForge lets someone open a browser and:

1. Enter a 3D workspace
2. Choose a room type and size (office, home office, living room, bedroom, studio, custom)
3. Add configurable products
4. Select, transform, and restyle meshes
5. Organize a scene hierarchy
6. Save / load / share configurations (localStorage + `/configuration/[id]`)
7. Undo / redo changes
8. Inspect performance and compare rendering strategies
9. Switch rendering quality modes

---

## Architecture

```
Application state (Zustand)
        ↓
React / R3F components
        ↓
Three.js scene graph
        ↓
WebGLRenderer → GPU → framebuffer → screen
```

**Source of truth:** serializable application state (`SceneObject`, `RoomConfig`).  
Three.js `Object3D` instances are derived views — never persisted.

Separate concerns:

| Layer | Responsibility |
| --- | --- |
| Application state | Products, selection, room, history |
| Editor UI state | Quality mode, performance lab, panel layout |
| 3D scene | R3F mapping of state → meshes / lights / controls |
| Persistence | Serializable configs in `localStorage` |

---

## Technology stack

- Next.js 14 App Router (landing stays a Server Component)
- TypeScript strict mode
- Tailwind CSS
- Three.js + `@react-three/fiber` v8 + `@react-three/drei` v9
- Zustand
- Deployable to Vercel

---

## 3D rendering pipeline

1. React renders declarative R3F elements (`<mesh>`, lights, controls)
2. R3F reconciles those into a Three.js scene graph
3. `WebGLRenderer` issues draw calls
4. GPU rasterizes triangles with materials/shaders
5. Result is presented to the screen

Useful WebGL vocabulary used in this project:

- **Mesh** = geometry + material
- **Geometry** = vertices / indices (triangles)
- **Material** = surface response (here mostly `MeshStandardMaterial`)
- **Scene graph** = parented transforms
- **Raycasting** = pointer → object hit testing (selection)
- **Draw call** = one GPU submission (instancing can reduce these)
- **DPR** = device pixel ratio (more pixels → more GPU work)

---

## State management

`useSceneStore` owns scene products, room, selection, transforms, materials, undo/redo, and save/load.

`useEditorStore` owns quality mode, performance lab knobs, and responsive panel open state — kept out of undo history.

Continuous transforms use Three.js / refs during drag; React state is committed on mouse up.

---

## Mesh selection

R3F pointer events use Three.js raycasting.

- Hover / click select update `selectedId` / `hoveredId`
- Emissive highlighting reflects selection
- Empty space / ground clears selection
- Hierarchy selection shares the same source of truth

---

## TransformControls

Toolbar modes: Select / Move / Rotate / Scale (shortcuts V / G / R / S).

Drei `TransformControls` attach to the selected unlocked mesh. OrbitControls disable while dragging. Locked objects cannot be transformed.

---

## Rooms / workspaces

Room presets define width × depth × height (meters), floor/wall colors, optional front wall and ceiling. Changing room type reframes the camera. Room state is saved with configurations and included in undo history.

---

## Performance strategy

- Cap DPR via quality modes
- Toggle shadows / shadow map size by quality
- Avoid `useFrame → setState` every frame (performance sampler writes on an interval)
- Keep lab stress objects out of product state
- Compare many meshes vs `InstancedMesh`
- Optional LOD demo via Drei `Detailed`

### Instancing

Many identical objects as separate meshes = many draw calls.  
`InstancedMesh` packs transforms into one mesh = typically one draw call for that set.

Trade-off: shared geometry/material; weak fit when every instance needs unique materials, selection, or interaction.

### LOD

Near = high detail · Mid = medium · Far = low proxy.  
Useful when distant objects do not need full triangle counts.

### DPR

Higher DPR renders more pixels. Performance mode forces DPR `1` to reduce fill-rate cost on retina displays.

---

## Asset loading

`GltfModel` uses Drei `useGLTF` + Suspense + an error boundary.

Place files in `public/models/` and reference `/models/your-file.glb`.  
If loading fails, a wireframe placeholder is shown. Large unoptimized assets should not be committed.

---

## Local persistence & sharing

- Save / load / delete configurations in `localStorage`
- Share URL: `/configuration/[id]` (same browser profile; not a server database)
- Copy link from the Configuration panel after saving

---

## Pricing / quote

`buildPriceQuote()` sums root products and child component prices independently of rendering. The Quote panel shows a line breakdown and estimated total.

---

## Running locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) → **Open editor**.

## Production build

```bash
npm run typecheck
npm run lint
npm run build
npm start
```

## Deployment

Deploy to Vercel (Next.js preset). `vercel.json` is included. No server database is required for the demo persistence model.

---

## Project structure

```
src/
├── app/                  # routes: /, /editor, /configuration/[id]
├── components/
│   ├── editor/           # shell, configuration loader
│   ├── scene/            # R3F canvas, room, lab, LOD, GLB helper
│   └── ui/               # panels / toolbars
├── store/                # scene + editor + perf stores
├── hooks/                # hotkeys, WebGL detect
├── lib/                  # products, hierarchy, persistence, pricing
├── types/
└── constants/
```

---

# Engineering Decisions

- **Why R3F?** Declarative React mapping to Three.js with retained-mode updates; easier composition than hand-managing the scene graph everywhere.
- **Why Zustand?** Small, serializable scene store without Redux boilerplate; easy selective subscriptions.
- **Why separate scene state from Object3D?** Persistence, undo, and sharing require plain data. Object3D is a runtime view.
- **Why Client Components / dynamic import?** WebGL APIs are browser-only; keep the landing page server-rendered and light.
- **Why InstancedMesh in the lab only?** Production catalog items need unique materials and selection. Instancing is demonstrated where it fits.
- **Why reduce DPR?** Pixel fill-rate is expensive; performance mode trades sharpness for frame time.
- **Why avoid React state every frame?** Prevents render thrash; continuous motion stays in the Three.js layer.
- **Why GLB later / optional?** Primitives made the architecture debuggable first; GLB hooks are ready when assets exist.
- **Why LOD?** Distant detail is often wasted work; LOD is an explicit educational and practical tool.

---

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| V | Select |
| G | Move |
| R | Rotate |
| S | Scale |
| F | Focus selected |
| Delete / Backspace | Delete |
| Ctrl/Cmd + Z | Undo |
| Ctrl/Cmd + Shift + Z | Redo |
| Ctrl/Cmd + D | Duplicate |
| Escape | Deselect / Select tool |
