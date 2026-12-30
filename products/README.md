# Web 3D | Product studies

[**Orsa cardholder**](https://raw.githubusercontent.com/bober1542/field-tools/main/products/Orsa-02.glb) · [**Brisant watch**](https://raw.githubusercontent.com/bober1542/field-tools/main/products/Brisant-38.glb) · [View the watch in your browser](https://field-tools-brisant.charmingmite32.chatgpt.site)

Both GLBs are self-contained and use Draco mesh compression. Choose a glTF 2.0 viewer with Draco support and studio lighting. Each image below was rendered after importing the compressed file into a fresh Blender scene. Lighting, cameras and backdrops stay outside the downloads.

## Orsa 02

[![Oxblood cardholder with two graphic travel cards](./orsa.jpg)](./orsa.jpg)

The angled pocket keeps the upper edge of each card visible. The outer panel and lining have separate leather finishes. A shared normal map picks up the grain under glancing light. The stitch line, card edges and brass mark use geometry.

| [Stitching and grain](./detail.jpg) | [Pressed edge and mark](./seam.jpg) |
|:---:|:---:|
| [![Detail of two cards and the topstitching](./detail.jpg)](./detail.jpg) | [![Cardholder edge and geometric emblem](./seam.jpg)](./seam.jpg) |

The cardholder measures 102 mm across. Its UV-mapped surfaces use four embedded images, including two base colours and a packed occlusion, roughness and metallic map.

## Brisant | Étude 38

| [Three-quarter view](./watch.jpg) | [Crown detail](./case.jpg) |
|:---:|:---:|
| [![Watch with deep teal dial and chestnut strap](./watch.jpg)](./watch.jpg) | [![Fluting and the wave relief on the winding crown](./case.jpg)](./case.jpg) |

The static display model uses one mesh with 15 material groups. The hands, applied markers, fluting and stitch lines are geometry. Constant PBR colours keep the file small. The strap ends are cropped for display and the clasp is omitted. See the [studio renders and animation](../brisant/) for the full-detail version.

## Delivery checks

| Model | GLB size | Decoded triangles | Decoded vertices | Images |
|:---|---:|---:|---:|---:|
| [Orsa 02](./Orsa-02.glb) | 921,444 bytes | 19,730 | 14,996 | 4 |
| [Brisant 38](./Brisant-38.glb) | 158,116 bytes | 26,051 | 30,363 | 0 |

Khronos glTF Validator reported zero errors and zero warnings. A separate Draco decode checked the primitive counts, indices, normals and triangle areas. The interactive watch viewer uses its own higher-detail mesh.

Original fictional designs. AI-assisted modelling, material setup and technical checks with Blender 4.5, Python and Node.js. [More visual work](../design/)