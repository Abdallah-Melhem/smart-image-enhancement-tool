# Smart Image Enhancement Tool

A browser-based image enhancement application demonstrating computer graphics and GPU-accelerated image processing using **React** and **native WebGL2** with custom **GLSL ES 3.00** shaders.

**Live Demo:** https://smart-image-enhancement-tool.vercel.app/

> **Project Status:** Essential scope complete and deployed (latest implementation commit: `16b7b9b`). Optional stretch features are not implemented.

---

## Features

- Upload **JPG**, **JPEG**, and **PNG** images (with file-type validation).
- Real-time image preview on an HTML5 `<canvas>` with aspect-ratio preservation and responsive resizing.
- **Brightness** adjustment (`-100` to `100`, step `1`).
- **Contrast** adjustment (`-100` to `100`, step `1`).
- **Grayscale** conversion toggle (perceptual luminance weights).
- **Gaussian Blur** (`0` to `10`, step `1`, 3×3 convolution kernel).
- **Image Sharpening** (`0` to `10`, step `1`, 3×3 convolution kernel).
- **Original vs. Enhanced** comparison toggle that preserves active adjustment values.
- **Reset** button to restore all adjustments to their default values.
- **Export Image** button to download the enhanced result as `enhanced-image.png` at the original image's native dimensions (even when viewing **Original**).
- Fully client-side processing — images are never uploaded to a server.

### Not Implemented (Planned Optional Stretch Goals)

The following optional features from the initial proposal are **not** implemented in this version: edge detection, histogram visualization, histogram equalization, image rotation/resizing, and undo/redo.

## Technology Stack

- **React** — UI components and state management
- **JavaScript** — application logic and WebGL2 integration
- **Vite** — development server and production bundler
- **Native WebGL2** — GPU-based rendering pipeline and texture management
- **GLSL ES 3.00** — vertex and fragment shaders
- **HTML5** — document structure and `<canvas>` surface
- **CSS3** — minimalist dark-theme styling and responsive layout

## Computer Graphics Concepts Demonstrated

- **WebGL2 Rendering Pipeline:** Creating a WebGL2 context, compiling and linking vertex and fragment shaders, configuring a Vertex Array Object (VAO) and vertex buffers for a full-screen quad (two triangles), updating uniforms, and executing draw calls.
- **GPU Texture Creation and Sampling:** Uploading decoded image data to GPU memory as a `TEXTURE_2D` (with `CLAMP_TO_EDGE`, `LINEAR` filtering, and `UNPACK_FLIP_Y_WEBGL`) and sampling it in the fragment shader via interpolated `UV` coordinates.
- **Vertex and Fragment Shaders:** Positioning and scaling the quad in `image.vert.glsl` to preserve aspect ratio without distorting the image, and computing per-pixel color output in parallel in `image.frag.glsl`.
- **GLSL Uniforms:** Passing real-time adjustment parameters (`u_brightness`, `u_contrast`, `u_grayscale`, `u_blur`, `u_sharpen`), `u_scale`, and `u_texelSize` from React state to the shader program without re-uploading the source texture.
- **Brightness & Contrast Transformations:** Linear luminance offset (`color + u_brightness`) followed by midpoint scaling (`(rgb - 0.5) * u_contrast + 0.5`) and clamping to `[0.0, 1.0]`.
- **Grayscale Conversion:** Perceptual luminance weighting using `dot(rgb, vec3(0.299, 0.587, 0.114))`.
- **Gaussian Convolution:** Single-pass 3×3 weighted kernel (`[1, 2, 1, 2, 4, 2, 1, 2, 1] / 16.0`) with offsets scaled by `u_texelSize * u_blur`.
- **Sharpening Convolution:** Single-pass 3×3 sharpening kernel (`[0, -1, 0, -1, 5, -1, 0, -1, 0]`) blended proportionally with the original sample based on `u_sharpen`.
- **Real-Time GPU Image Processing:** All pixel and neighborhood operations execute on the GPU inside the fragment shader, avoiding CPU pixel loops and external image-processing libraries.

## Installation and Running Locally

```bash
git clone https://github.com/Abdallah-Melhem/smart-image-enhancement-tool.git
cd smart-image-enhancement-tool
npm install
npm run dev
```

Vite will print a local development URL in the terminal (typically `http://localhost:5173/`). Open that URL in a modern browser with WebGL2 support.

To create a production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Usage

1. Click **Open Image** and select a JPG, JPEG, or PNG file.
2. Adjust **Brightness**, **Contrast**, **Gaussian Blur**, **Sharpening**, and **Grayscale** in the right-hand **Adjustments** panel. Changes update in real time on the GPU.
3. Use the **Original / Enhanced** toggle above the canvas to compare the untouched image against your edits without changing slider values.
4. Click **Reset** to restore all adjustments to their default values (`0` / `Off`).
5. Click **Export Image** to download the current enhanced result as `enhanced-image.png` at the original image resolution.

## Project Structure

```text
smart-image-enhancement-tool/
├── docs/
│   ├── Project_Overview.pdf      # Initial project proposal (pre-implementation)
│   └── Final_Project_Report.md   # Final implementation report
├── src/
│   ├── components/
│   │   ├── ControlsPanel.jsx     # Adjustment sliders, grayscale toggle, reset, metadata
│   │   ├── Header.jsx            # App title, Open Image, and Export Image buttons
│   │   └── ImageCanvas.jsx       # WebGL2 canvas host, resize observer, comparison bar
│   ├── graphics/
│   │   └── WebGLRenderer.js      # Native WebGL2 pipeline, textures, uniforms, PNG export
│   ├── shaders/
│   │   ├── image.vert.glsl       # GLSL ES 3.00 vertex shader (quad & aspect scaling)
│   │   └── image.frag.glsl       # GLSL ES 3.00 fragment shader (all image filters)
│   ├── App.jsx                   # Top-level state and file/export handlers
│   ├── index.css                 # Minimalist dark theme and responsive layout
│   └── main.jsx                  # React entry point
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── .gitignore
└── README.md
```

## Documentation

- [docs/Project_Overview.pdf](docs/Project_Overview.pdf) — Original pre-implementation project proposal (kept as a historical record of the initial plan and scope).
- [docs/Final_Project_Report.md](docs/Final_Project_Report.md) — Final report documenting the implemented architecture, shaders, verification, limitations, and deployment.

## Known Limitations

- The highest **Gaussian Blur** setting (`10`) uses a single-pass 3×3 kernel with scaled sample offsets, which can produce slight ghosting/aliasing on very thin, high-contrast lines.
- During automated browser QA, export download events (`enhanced-image.png`) were verified, though direct pixel-level inspection of the downloaded PNG file on disk was not performed inside the sandboxed browser runner.
- No `LICENSE` file has been selected yet (TBD).

## Academic Information

| Field | Detail |
| :--- | :--- |
| **Project Title** | Smart Image Enhancement Tool |
| **Course** | Computer Graphics |
| **University** | Middle East University (MEU) |
| **Category** | Image Processing |
| **Team Members** | Abdullah Melhem, Abdulrahman Rateb Saeed, Ahmad Osama Ibrahim |
| **Instructor** | Dr. Yazan Al Khassawneh |
