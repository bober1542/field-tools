# Brisant · Étude 38

A fictional 38 mm dress watch with a small seconds hand at six. Three dial finishes share one case. Follow the moving line of light across the edge of the steel to see where the polished bevel meets the brushed side.

[**Rotate the watch**](https://field-tools-brisant.charmingmite32.chatgpt.site) · [**Watch the 7-second film**](https://raw.githubusercontent.com/bober1542/field-tools/main/brisant/brisant.mp4) · [Download the lightweight GLB](../products/)

[Download the offline viewer](https://raw.githubusercontent.com/bober1542/field-tools/main/brisant/Brisant-38.zip) · ZIP, 1.9 MiB · [More visual work](../design/)

Open the live viewer or extract the single HTML file from the ZIP and open it in a recent browser. Drag the case or use the arrow controls, select a finish and switch to **Crown** to see the raised wave emblem. **Studio images** shows all four Cycles frames and opens automatically if the browser lacks WebGL 2 or cannot unpack the model. The viewer works offline without an install.

| [Tide blue](./tide.jpg) | [Applied markers](./dial.jpg) |
|:---:|:---:|
| [![Teal dial and chestnut leather strap in three-quarter view](./tide.jpg)](./tide.jpg) | [![Light catching the applied hour markers on the teal dial](./dial.jpg)](./dial.jpg) |
| [**Dune ivory**](./dune.jpg) | [**Signed crown**](./crown.jpg) |
| [![Light dial with a dark strap and gold indices](./dune.jpg)](./dune.jpg) | [![Fluting around the wave emblem on the winding crown](./crown.jpg)](./crown.jpg) |

## Inside the last shot

Frame 168, the clay model and the mesh share a camera angle. The latter two views hide the glass and the backdrop to show how the dial is built.

![Last frame of the animation, clay model and wireframe](./wireframe.jpg)

The [photography guide](../print/) pairs these studio studies with a lighting diagram and a checklist in English and Russian.

## From the studio to the browser

I built the case, dial, hands, crown and stitched straps in Blender with Python. Each of the four 1344 × 1680 stills uses Cycles. Large light panels set the main reflections, narrow strips trace the bevels and dark flags separate neighbouring polished surfaces. The crystal uses a light reflection layer to keep the fine dial lettering legible.

The viewer draws the mesh exported from the same scene. A compact binary layout holds positions, normals and material IDs, and a WebGL 2 shader shades the steel, leather and dial in real time. The hands move independently of the case. The three finishes reuse the geometry.

The vertical film moves from a dial close-up to the winding crown and small seconds hand, then pulls back for a full view. It combines 168 Cycles frames at 24 fps with an original sound edit. The linked MP4 is a web preview.

This independent study used AI assistance for procedural modelling, camera planning, code, sound effects and quality checks. The stills are renders of the 3D scene.