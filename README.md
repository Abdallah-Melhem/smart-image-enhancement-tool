# Smart Image Enhancement Tool

> **Status:** Planning & Documentation Phase — Application development has **not** started yet.

A web-based image enhancement application built with React and native WebGL, designed for real-time image processing and GPU-accelerated graphics directly in the browser.

---

## 1. Project Overview

**Smart Image Enhancement Tool** is a Computer Graphics course project at **Middle East University (MEU)**. The application is planned to allow users to upload images, apply image enhancement techniques, adjust visual properties in real time, compare original and enhanced results side by side, and download the processed output.

## 2. Project Objective

Develop a functional, browser-based image enhancement tool that demonstrates core computer graphics and image-processing techniques through an interactive web application powered by **React** and **native WebGL**.

## 3. Motivation and Purpose

Image processing is a foundational topic in computer graphics, bridging mathematical pixel operations with hardware-accelerated rendering. Many web tools either rely entirely on slow CPU loops or hide the graphics pipeline behind high-level libraries. By building directly on top of **native WebGL APIs** and custom **GLSL shaders**, this project aims to:

- Provide a clear, hands-on demonstration of how the GPU rendering pipeline processes 2D image data.
- Achieve responsive, real-time visual feedback when adjusting image enhancement parameters.
- Offer an approachable academic and portfolio project illustrating the integration of modern frontend architecture (React) with low-level web graphics programming (WebGL/GLSL).

## 4. Planned Features

> **Note:** None of the features below have been implemented yet. This list defines the planned scope of the project.

### Essential Features

- Image upload (JPG, JPEG, PNG)
- Image preview
- Brightness adjustment
- Contrast adjustment
- Grayscale conversion
- Image sharpening
- Gaussian blur
- Real-time processing
- Original versus enhanced image comparison
- Reset modifications
- Download enhanced image

### Optional Features (Stretch Goals)

- Edge detection
- Histogram visualization
- Histogram equalization
- Image rotation and resizing
- Undo and redo

## 5. Confirmed Technology Stack

| Technology | Planned Role |
| :--- | :--- |
| **React** | Frontend interface, state management, and UI component architecture |
| **JavaScript** | Application logic, event handling, and WebGL integration |
| **WebGL** | Native GPU-based rendering and hardware-accelerated image processing |
| **GLSL** | Custom vertex and fragment shaders for image operations |
| **HTML5** | Application structure and `<canvas>` host element |
| **CSS3** | Styling, layout, and responsive user interface |
| **Vite** | Development server and production build tooling |

### Architectural Decision

This project intentionally uses **native WebGL APIs** rather than relying on a high-level graphics framework. Working directly with WebGL ensures the implementation clearly demonstrates fundamental graphics programming concepts, including texture uploads, shader compilation, rendering pipeline management, and framebuffer operations.

## 6. Computer Graphics Concepts Demonstrated

While 3D graphics often center on modeling and lighting, 2D image processing exercises many of the same core GPU pipeline stages without requiring 3D geometry or illumination models. This project is designed to demonstrate:

- **Texture Mapping:** Uploading uploaded 2D image data to GPU memory as a WebGL texture and sampling it across a full-screen quad using normalized texture coordinates (`UV` coordinates).
- **Vertex and Fragment Shaders:** Using a minimal vertex shader to position the rendering quad and pass texture coordinates, paired with custom GLSL fragment shaders to compute output pixel colors in parallel.
- **GPU-Based Image Processing:** Executing per-pixel and neighborhood convolution operations directly on the GPU rather than sequentially on the CPU.
- **Rendering Pipeline:** Managing the end-to-end WebGL pipeline, including context creation, buffer setup, shader compilation and program linking, attribute binding, uniform updates, and draw calls.
- **Pixel Manipulation:** Applying mathematical adjustments (such as brightness offset, contrast scaling, and luminance-based grayscale conversion) directly to sampled RGBA texels.
- **Image Transformations:** Using spatial operations and convolution kernels (e.g., Gaussian blur and sharpening filters) and, optionally, geometric coordinate transformations such as rotation and resizing.
- **Framebuffer Operations:** Using offscreen Framebuffer Objects (FBOs) and render-to-texture workflows to support multi-pass effects (such as chained adjustments, separable blur passes, or exporting final processed frames).
- **User Interaction with Graphics Controls:** Connecting React UI controls (sliders, toggles, buttons) to WebGL shader `uniform` variables so parameter changes trigger real-time re-rendering.

## 7. Proposed Application Workflow

```text
Upload Image (JPG / JPEG / PNG)
            │
            ▼
Load Image & Upload to GPU as WebGL Texture
            │
            ▼
User Adjusts Controls in React UI
(Brightness, Contrast, Grayscale, Sharpen, Blur, etc.)
            │
            ▼
Update GLSL Shader Uniforms & Run WebGL Pipeline
(Single-pass or Multi-pass via Framebuffers)
            │
            ▼
Render Result to <canvas> in Real Time
            │
            ├──► Compare Original vs. Enhanced
            ├──► Reset Modifications
            └──► Download Enhanced Image
```

## 8. Planned Project Structure

### Current Repository Structure (Documentation Phase)

```text
smart-image-enhancement-tool/
├── README.md
├── docs/
│   └── Project_Overview.pdf
└── .gitignore
```

### Target Application Structure (Planned for Implementation)

```text
smart-image-enhancement-tool/
├── docs/
│   └── Project_Overview.pdf
├── public/
├── src/
│   ├── components/       # Upload, preview, comparison, and control panel UI
│   ├── graphics/         # Native WebGL context, textures, buffers, and FBO helpers
│   ├── shaders/          # GLSL vertex and fragment shader sources
│   ├── hooks/            # React hooks integrating UI state with WebGL rendering
│   ├── utils/            # Image loading, validation, and export helpers
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.js
├── .gitignore
└── README.md
```

*This target structure may be refined once application scaffolding begins.*

## 9. Installation and Execution

> **To be completed once the React + Vite application is initialized.**

At the current stage, this repository contains only project documentation and configuration. No application code, `package.json`, or build scripts have been created yet.

## 10. Development Roadmap

1. **Phase 1 — Planning & Documentation (Current):** Establish the GitHub repository, `.gitignore`, `README.md`, and `docs/Project_Overview.pdf`.
2. **Phase 2 — Project Setup:** Initialize the React + Vite workspace and configure the `<canvas>` container and basic layout.
3. **Phase 3 — Core WebGL Pipeline:** Implement native WebGL context initialization, shader compilation, texture loading, and a basic pass-through renderer for image upload and preview.
4. **Phase 4 — Essential Image Enhancements:** Develop GLSL fragment shaders for brightness, contrast, grayscale conversion, sharpening, and Gaussian blur (including framebuffer-based multi-pass rendering as needed).
5. **Phase 5 — Interactive UI & Export:** Add real-time parameter controls, original vs. enhanced image comparison, reset functionality, and enhanced image download.
6. **Phase 6 — Optional Features & Refinement:** Explore stretch goals (edge detection, histogram visualization/equalization, rotation/resizing, undo/redo) and refine UI responsiveness and visual polish.
7. **Phase 7 — Testing & Final Submission:** Test across supported browsers and image formats, finalize documentation, and prepare the project for course evaluation.

## 11. Project Status

- **Current Phase:** Repository initialization and documentation only.
- **Implementation Progress:** Not started.
- **License:** TBD (pending confirmation).

## 12. Academic Project Information

| Field | Detail |
| :--- | :--- |
| **Project Title** | Smart Image Enhancement Tool |
| **Course** | Computer Graphics |
| **University** | Middle East University (MEU) |
| **Category** | Image Processing |
| **Team Members** | TBD |
| **Instructor** | TBD |
| **Submission Date** | TBD |

---

*Additional technical documentation is available in [docs/Project_Overview.pdf](docs/Project_Overview.pdf).*
