# Final Project Report — Smart Image Enhancement Tool

| Field | Detail |
| :--- | :--- |
| **Project Title** | Smart Image Enhancement Tool |
| **Course** | Computer Graphics |
| **University** | Middle East University (MEU) |
| **Category** | Image Processing |
| **Team Members** | Abdullah Melhem, Abdulrahman Rateb Saeed, Ahmad Osama Ibrahim |
| **Instructor** | Dr. Yazan Al Khassawneh |
| **Repository** | [https://github.com/Abdallah-Melhem/smart-image-enhancement-tool](https://github.com/Abdallah-Melhem/smart-image-enhancement-tool) |
| **Live Deployment** | [https://smart-image-enhancement-tool.vercel.app/](https://smart-image-enhancement-tool.vercel.app/) |
| **Latest Implementation Commit** | `16b7b9b` |

> **Note:** The original pre-implementation proposal is preserved separately in [Project_Overview.pdf](Project_Overview.pdf). This report documents the actual completed and deployed application.

---

## 1. Project Introduction and Objective

The **Smart Image Enhancement Tool** is a browser-based image enhancement application developed for the Computer Graphics course at **Middle East University (MEU)**. Its objective is to provide an interactive, real-time tool that demonstrates core computer graphics and image-processing concepts directly in the browser using **React** and **native WebGL2** with custom **GLSL ES 3.00** shaders.

## 2. Problem Statement and Proposed Solution

Many basic browser utilities process images sequentially on the CPU, reducing responsiveness on larger images and avoiding GPU acceleration. Conversely, high-level graphics frameworks abstract away fundamental pipeline concepts such as shader compilation, buffer setup, texture sampling, and uniform management.

To address both points, this project implements a lightweight, fully client-side web application using native WebGL2 APIs directly. Users open a local image, which is uploaded once to GPU memory as a texture. All visual enhancements run in parallel inside a custom GLSL fragment shader, allowing immediate feedback and direct PNG export without sending images to a server.

## 3. Final Technology Stack

| Technology | Role in Implementation |
| :--- | :--- |
| **React** (`^19.0.0`) | UI components, state management, and event handling |
| **JavaScript** | Application logic and WebGL2 API integration |
| **Vite** (`^6.1.0`) | Development server and production build tooling |
| **Native WebGL2** | GPU context, buffers, VAO, texture management, and rendering |
| **GLSL ES 3.00** | Custom vertex and fragment shaders |
| **HTML5** | Application structure and `<canvas>` rendering surface |
| **CSS3** | Minimalist dark-theme styling and responsive layout |

No external graphics, computer vision, or image-processing libraries (such as Three.js, OpenCV, PixiJS, or Babylon.js) were used.

## 4. Implemented System Architecture

The application separates declarative UI management from imperative WebGL2 rendering:

- **`src/App.jsx`** — Owns top-level state (`selectedFile`, `imageInfo`, `adjustments`, `showOriginal`, `rendererStatus`, `isExporting`, `error`), validates supported file types, and handles PNG downloads.
- **`src/components/Header.jsx`** — Renders the project title, **Open Image** file picker trigger, and **Export Image** button.
- **`src/components/ImageCanvas.jsx`** — Mounts a single `WebGLRenderer` instance on `<canvas id="editor-canvas">`, observes container size changes via `ResizeObserver` (`requestAnimationFrame`), decodes uploaded images into GPU textures, and hosts the **Original / Enhanced** comparison toolbar.
- **`src/components/ControlsPanel.jsx`** — Renders the adjustment sliders (**Brightness**, **Contrast**, **Gaussian Blur**, **Sharpening**), **Grayscale** checkbox toggle, **Reset** button, selected file metadata, and active WebGL2 renderer status line.
- **`src/graphics/WebGLRenderer.js`** — Encapsulates shader compilation/linking, VAO and vertex buffers, texture upload, uniform updates, aspect-ratio scaling, PNG export, and resource disposal.
- **`src/shaders/image.vert.glsl` & `src/shaders/image.frag.glsl`** — Implement the GPU rendering pipeline and image enhancement operations.

## 5. WebGL2 Rendering Pipeline

1. **Initialization:** On mount, `ImageCanvas` creates one `WebGLRenderer` bound to `<canvas id="editor-canvas">`, obtains a `webgl2` context, compiles and links the GLSL ES 3.00 shader program, and caches attribute and uniform locations.
2. **Quad Geometry:** A Vertex Array Object (VAO) stores two triangles covering clip space (`-1` to `1`) along with corresponding normalized texture coordinates (`0` to `1`).
3. **Texture Upload:** Selecting a valid JPG, JPEG, or PNG decodes it into an `Image` object and uploads it once to GPU memory via `texImage2D` with `CLAMP_TO_EDGE` wrapping, `LINEAR` filtering, and `UNPACK_FLIP_Y_WEBGL` enabled so orientation is correct.
4. **Aspect-Ratio Scaling:** On each draw call, `u_scale` is calculated from the ratio of canvas dimensions to image dimensions so the image fits cleanly inside the canvas without stretching.
5. **Resize Handling:** When the container resizes, the drawing buffer and `gl.viewport` update and `render()` redraws using the existing GPU texture without re-uploading the image.
6. **Uniform-Driven Updates:** Changing any control updates only the cached uniforms and triggers `render()`, keeping the original texture intact on the GPU.
7. **Comparison Mode:** Switching to **Original** reuses the same pipeline and texture by passing neutral uniform values (`brightness = 0`, `contrast = 1`, `grayscale = 0`, `blur = 0`, `sharpen = 0`) without modifying React adjustment state.
8. **PNG Export:** `exportImage()` temporarily resizes the canvas buffer and viewport to the image's exact native dimensions (`imageWidth × imageHeight`), forces `showOriginal = false`, renders the enhanced image, captures a PNG blob via `canvas.toBlob(..., 'image/png')`, and immediately restores the previous preview dimensions and comparison view inside a `finally` block.
9. **Cleanup:** On unmount, `dispose()` deletes the texture, buffers, VAO, and shader program, and disconnects the `ResizeObserver`.

*Note: Although the initial proposal mentioned optional offscreen Framebuffer Objects (FBOs) for multi-pass effects, the implemented essential scope uses a single-pass fragment shader pipeline for simplicity and clarity.*

## 6. Image Processing Techniques and Shaders

All image processing runs in `src/shaders/image.frag.glsl` in a fixed, consistent order while preserving the source alpha channel (`center.a`):

1. **Gaussian Blur (`u_blur`, `0`–`10`):** When `u_blur > 0.0`, applies a normalized 3×3 Gaussian kernel:
   - Weights: `[1, 2, 1, 2, 4, 2, 1, 2, 1]` divided by `16.0`.
   - Neighbor offsets: `u_texelSize * u_blur`, where `u_texelSize = (1 / imageWidth, 1 / imageHeight)`.
2. **Image Sharpening (`u_sharpen`, `0`–`10` mapped to `0.0`–`1.0`):** When `u_sharpen > 0.0`, applies a 3×3 sharpening kernel:
   - Weights: `[0, -1, 0, -1, 5, -1, 0, -1, 0]`.
   - Blends proportionally via `rgb = rgb + (sharpened - center.rgb) * u_sharpen`.
3. **Brightness (`u_brightness`, `-100`–`100` mapped to `-1.0`–`1.0`):** Adds a linear offset (`rgb = rgb + u_brightness`).
4. **Contrast (`u_contrast`, `-100`–`100` mapped to `0.0`–`2.0`):** Scales around midpoint `0.5` (`rgb = (rgb - 0.5) * u_contrast + 0.5`).
5. **Clamping:** Clamps RGB channels to `[0.0, 1.0]`.
6. **Grayscale (`u_grayscale`, boolean):** When enabled, computes perceptual luminance with `dot(rgb, vec3(0.299, 0.587, 0.114))` and assigns it to all three RGB channels.

## 7. Implemented Features

### Completed Essential Scope
- Image upload for JPG, JPEG, and PNG with validation and error feedback for unsupported files
- WebGL2 canvas preview with aspect-ratio preservation and responsive resizing
- Real-time Brightness adjustment (`-100` to `100`)
- Real-time Contrast adjustment (`-100` to `100`)
- Grayscale conversion toggle (`Off` / `On`)
- Gaussian Blur adjustment (`0` to `10`)
- Image Sharpening adjustment (`0` to `10`)
- Original vs. Enhanced comparison toggle preserving adjustment values
- Reset button restoring all adjustments to defaults (`0`, `0`, `0`, `0`, `Off`)
- Export / download enhanced image as `enhanced-image.png` at original native dimensions (even when viewing **Original**)
- Client-side execution with no server uploads

### Not Implemented (Optional Stretch Goals)
- Edge detection
- Histogram visualization
- Histogram equalization
- Image rotation and resizing
- Undo and redo

## 8. Testing and Verification

Manual and automated browser QA passes were performed against the running Vite application on `http://localhost:5173/` (with zero application console errors in the final pass), alongside production builds with `npm.cmd run build`:

- **WebGL2 initialization:** Verified via the app's own status line reporting `WebGL 2.0 (OpenGL ES 3.0 Chromium) • Shader Ready` directly from `gl.getParameter(gl.VERSION)` and `gl.getProgramParameter(program, gl.LINK_STATUS)`.
- **Image handling:** Verified `.jpg` landscape (`900×500`), `.jpeg` portrait (`450×800`), `.png` square (`600×600`), larger `.jpg` (`2400×1600`), replacing one image with another, window resizing (`1280×800` and `700×700`), aspect-ratio preservation, zero `<img>` elements in the DOM, and rejection of unsupported files (`qa_bad.txt`).
- **Adjustments:** Verified Brightness, Contrast, Grayscale, Gaussian Blur, and Sharpening individually, at extreme values (`-100`, `+100`, `10`), and combined together, plus Reset.
- **Comparison:** Verified repeated toggling between **Original** and **Enhanced** preserves all adjustment values and updates correctly after uploading a new image.
- **Export:** Verified **Export Image** is disabled prior to image load, triggers `enhanced-image.png` downloads in both **Enhanced** and **Original** views without altering view or slider state, and works after uploading a second image and after Reset.
- **Production build:** `npm.cmd run build` succeeded cleanly with `35` modules transformed (`dist/` output).

*No formal FPS or execution-time benchmarks were recorded.*

## 9. Known Limitations

- **High-radius Gaussian Blur:** Because Gaussian Blur uses a single-pass 3×3 kernel with scaled sample offsets, the strongest setting (`10`) can show slight ghosting/aliasing on very thin, high-contrast lines and text. A future enhancement could replace it with a multi-pass separable blur using Framebuffer Objects (FBOs).
- **Export file pixel inspection:** During browser QA, all `download` events and the `enhanced-image.png` filename were verified, but direct pixel-level inspection of the downloaded PNG file on disk was not performed inside the sandboxed browser runner.
- **Large image limits:** Full-resolution export temporarily resizes the WebGL canvas to the image's native dimensions, which is bounded by the GPU's `MAX_RENDERBUFFER_SIZE` and `MAX_TEXTURE_SIZE`.
- **Minor accessibility note:** The empty-state error overlay (displayed when no image is loaded) does not include `role="alert"`, whereas the loaded-image error banner does.

## 10. Deployment

The production application is deployed on Vercel:

- **Live URL:** [https://smart-image-enhancement-tool.vercel.app/](https://smart-image-enhancement-tool.vercel.app/)
- **Source Repository:** [https://github.com/Abdallah-Melhem/smart-image-enhancement-tool](https://github.com/Abdallah-Melhem/smart-image-enhancement-tool)

## 11. Conclusion

The **Smart Image Enhancement Tool** meets its essential project scope as a Computer Graphics course project at Middle East University (MEU). It provides a clean, responsive, client-side interface backed by native WebGL2 and custom GLSL ES 3.00 shaders, clearly demonstrating textures, shaders, uniforms, convolution filtering, aspect-ratio rendering, comparison toggling, and full-resolution PNG export without external graphics libraries.
