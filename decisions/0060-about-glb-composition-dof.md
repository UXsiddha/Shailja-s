# 0060 — About: GLB assets, a tighter composition, light depth of field

**Context.** The About brief was re-sent. The owner chose to close the remaining gaps (real GLB/GLTF assets, depth of field, reduced complexity on tablets) and to rework the composition. "Shailja, IRL" stays.

**Decision.**
- **GLB assets.** Each object is now an asset component (`XModel` in `still/models.tsx`) plus a behaviour (`X`).
  - `npm run models` (`scripts/export-models.mjs`) exports the assets with three's GLTFExporter from `/about?still=export` to `public/models/{phone,green,passport,photo,peach}.glb` (glTF 2.0 binary, about 1.1 MB in total, loaded on /about only).
  - PBR materials survive via KHR clearcoat, sheen, IOR and specular; the droplets via EXT_mesh_gpu_instancing; opaque textures are embedded as JPEG.
  - Animated parts are named nodes (`tilt`, `hinge`, `ice0`–`ice3`, `drops`). Renderer hints glTF can't hold (render order, depth writes, tone mapping, env intensity, bump maps, polygon offset) travel as extras and are re-applied by `rehydrate()`.
  - The scene loads the GLBs with `useGLTF`; while one loads, or if a file is missing, the code-built model stands in. Behaviours re-find their named nodes after the swap.
  - Rio's print is exported with a blank face; the photo is applied at runtime, so `public/assets/rio-photo.jpg` shows without re-exporting.
- **Composition.** A tighter, overlapping cluster under a lower camera (elevation about 34°, radius 1.8): the phone diagonal and forward, resting on the edge of Rio's print, the print against the passport, the green tea at the back, and the peach tea set back on the right. Captions are re-placed; a centred variant was added for tight spots, and the scene sits lower on 1024–1279 px so its captions clear the headline.
- **Depth of field (desktop only).** The green tea, the furthest object, renders into its own layer with a 1–2 px gaussian blur. Everything nearer is drawn sharp over it.
  - The far object keeps its depth and casts shadows in the sharp pass, and the shadow map is computed once per frame, so lighting matches.
  - The layer is composited premultiplied, un-premultiplied for tone mapping and colour conversion, so the glass isn't greyed.
  - The peach tea was tried in the soft layer, but blending its glass in linear light washed out its colour and hid the ice, so it stays crisp.
  - `@react-three/postprocessing` was tried and removed: it blurred the whole frame and haloed the glass on a transparent canvas.
- **Tablets and phones** (portrait layout, ≤1100 px, or coarse pointers): no soft-focus pass, a 1024 px shadow map, fewer blur samples, DPR capped at 1.5.
- **Stills** for the no-WebGL fallback were regenerated from the new arrangement (`npm run stills`).

**Verified** at 1440, 1280, 1024, 768, 390 and 320 px:
- No overflow, and no caption off-screen.
- All five objects react to hover on their GLB models; stories open on click and close on Escape.
- No console errors, in day or night mode.
