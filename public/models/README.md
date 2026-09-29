# public/models

Drop optimized `.glb` / `.gltf` files here, then load them with:

```tsx
import { GltfModel } from "@/components/scene/GltfModel";

<GltfModel url="/models/your-product.glb" position={[0, 0, 0]} scale={1} />
```

Keep assets compressed. Large unoptimized models will hurt load time and GPU memory.
Do not commit multi‑hundred‑MB files.
