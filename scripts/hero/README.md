# VW Crafter hero

The site uses the assets in `public/crafter`. Normal development and production builds only need the npm dependencies.

## Regenerating the assets

The export uses Blender 5.3 with Cycles, `cwebp` from libwebp and gltfpack 1.3. From the website root, run the following command with the path to your Blender executable.

```sh
BLENDER="$HOME/Desktop/Blender.app/Contents/MacOS/Blender" \
  npx --package=gltfpack@1.3.0 -- bash scripts/hero/build.sh
```

The default source is `../blender-crafter/VW-Crafter-Lueck.blend`. Pass another path as the first argument to `build.sh` to change it. Blender makes the entry opening, seating changes and studio in memory and leaves the source file untouched. The script replaces the web assets after all exports succeed.

## Matching the scene

- `studio.py` exports the van, sliding panel, glass, handle and studio geometry in one compressed GLB. The mesh names identify the moving parts in `components/crafter/scene.ts`.
- Cycles renders the closed view, the studio with shadows and reflections, and cropped views of the cabin and open door. The build script generates responsive sizes of the closed view. Three.js projects those maps onto the meshes from the original camera. The small camera move follows the door's motion.
- Keep the camera, crop boundaries, axis conversion and travel in sync with `scene.ts`. If the framing changes, update the panel bounds, fallback handle positions and cutout in `Crafter.module.css`. The model export prints both handle positions. Their horizontal difference is `fallbackTravel` in `Crafter.tsx`.
- Check that the pulsing dot stays on the door handle at desktop and phone sizes. Its 48 px hit area stays steady during the pulse. Click to toggle, then grab the moving handle or panel and reverse direction. Drag left to open and right to close. Releasing should settle at the nearer end without a second toggle. Check that vertical swipes still scroll the page. Repeat with reduced motion and with WebGL disabled.
