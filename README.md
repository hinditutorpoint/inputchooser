# InputChooser — JavaScript Drag & Drop File Upload, Auto-Crop, Compression & AI Photo Plugin

[![Version](https://img.shields.io/github/v/release/hinditutorpoint/inputchooser?label=version&color=blue)](https://github.com/hinditutorpoint/inputchooser/releases/latest)
[![GitHub Stars](https://img.shields.io/github/stars/hinditutorpoint/inputchooser?style=flat&color=yellow)](https://github.com/hinditutorpoint/inputchooser/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/hinditutorpoint/inputchooser?style=flat&color=informational)](https://github.com/hinditutorpoint/inputchooser/network/members)
[![jsDelivr Downloads](https://data.jsdelivr.com/v1/package/gh/hinditutorpoint/inputchooser/badge)](https://www.jsdelivr.com/package/gh/hinditutorpoint/inputchooser)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-none-brightgreen.svg)](InputChooser.js)
[![Live Demo](https://img.shields.io/badge/demo-live%20playground-orange.svg)](https://hinditutorpoint.github.io/inputchooser/)

## 📌 Overview
**InputChooser** is a lightweight, zero-dependency **JavaScript drag and drop file upload plugin** with built-in **image & video previews, native `<dialog>` lightbox, camera capture, passport/signature/ticket auto-crop, math-expression client-side image compression, `px`/`mm`/`cm` dimension units, avatar & signature detection, DataTransfer form sync, XHR batch upload progress, and lazy in-browser AI (TensorFlow.js BlazeFace + MediaPipe SelfieSegmentation)**.

## 💡 Why Use InputChooser? (Key Benefits)
- **Zero-Dependency & Drop-In**: Works with plain HTML, Laravel/Blade, React, Vue, or Alpine — no separate CSS or heavy bundler required.
- **Cut Server Storage & Upload Failures**: Client-side `auto-crop` + `data-compress` shrinks 5 MB mobile photos to exact target KB before hitting your server.
- **Zero Cloud AI Bills**: Optional lazy-loaded **BlazeFace** (face detection & auto-rotate) and **MediaPipe SelfieSegmentation** (background removal) run 100% in-browser with automatic offline canvas fallback.
- **True `<form>` Submission Sync**: Deleting, rotating, cropping, or compressing updates `input.files` via `DataTransfer` automatically.
- **Print-Accurate Units (`px | mm | cm`)**: Validate and crop directly in `mm` or `cm` (300 DPI) for passport, ID card, and signature workflows.
- **25+ Events & Batch XHR Uploads**: Hook into every stage (`initializing`, `ready`, `processingstart`, `autorotatecomplete`, `removebgcomplete`, `resizecomplete`, `compresscomplete`, `batchprogress`, `uploaded`).

## 🎯 Features
- 📂 **Drag & Drop, Click, Keyboard & Clipboard Paste (`Ctrl+V`)**
- 📸 **Rich Previews & Native `<dialog>` Lightbox** (Images, Video, Audio, Documents, Archives)
- ❌ **True File Removal with `DataTransfer` Form Sync** (Removing a preview removes it from `<input type="file">`)
- 📐 **Image Dimension & Aspect Ratio Validation** (`data-width`, `data-height`, `data-min-width`, `data-min-height`, `data-aspect-ratio`)
- 🧑 **Avatar / Portrait Detection** (`data-is-avatar="true"`)
- ✍️ **Signature Detection** (`data-is-sign="true"`)
- 📊 **Real XHR Upload & Semantic `<progress>` Bar** (`uploadFiles()`, `data-upload-url`, `data-auto-upload`)
- 🎨 **Auto-injected Styles + Dark Mode** (`data-theme="light | dark | auto"` & CSS custom properties)
- ♿ **Accessible** (`role="button"`, `tabindex="0"`, `aria-live="polite"`, keyboard support)

## 📥 Installation

### Using File:
```html
<script src="path/to/InputChooser.min.js"></script>
```

### Using CDN (Always Latest Release)
```html
<script src="https://cdn.jsdelivr.net/gh/hinditutorpoint/inputchooser@latest/InputChooser.min.js"></script>
```

## 🚀 Usage
Simply add a `.dropzone-area` div in your HTML:
```html
<div class="dropzone-area"
    data-name="cashier"
    data-size="500"
    data-type="image/*,video/*"
    data-width="1200"
    data-height="1200">
</div>
```

### 📌 HTML Data Attributes:
- `data-name` → Input `name` attribute (default: `"file"`)
- `data-size` → Maximum file size in KB (default: `10240`)
- `data-type` → Allowed MIME types or extensions, e.g. `image/*,png,jpeg,.pdf`
- `data-multiple` → `"true"` to allow multiple files
- `data-max-files` → Maximum number of files allowed (e.g. `"5"`)
- `data-unit` / `data-dpi` → Dimension unit (`"px"`, `"mm"`, `"cm"`, default `"px"`) applied to `data-width`, `data-height`, `data-min-width`, `data-min-height`, `crop-width`, `crop-height` (uses `300` DPI default for `mm`/`cm`)
- `data-width` / `data-height` → Maximum image width / height (in `data-unit`)
- `data-min-width` / `data-min-height` → Minimum image width / height in pixels
- `data-aspect-ratio` → Required aspect ratio (`"1:1"`, `"16:9"`, or decimal)
- `data-is-avatar` → `"true"` to validate portrait/avatar images
- `data-is-sign` → `"true"` to validate signature images (dark/blue ink on light/transparent background)
- `data-ai` / `data-ai-face` / `data-ai-bg` → `"true"` to lazily load **TensorFlow.js + BlazeFace** (smart face-centered passport crop, face detection, avatar validation) & **MediaPipe SelfieSegmentation** (studio background removal) with zero-dependency canvas fallback
- `data-auto-rotate` → `"true"` to automatically straighten sideways/upside-down photos (0°, 90°, 180°, 270°)
- `data-denoise` → `"true"` for lightweight 3×3 edge-preserving sensor noise reduction
- `data-filename-pattern` → Regex string to match/extract IDs from filenames (e.g. `"^(\\d+)"`)
- `data-upload-batch-size` → Upload files in chunks of N files per request (e.g. `"10"`)
- `data-prevent-save` / `prevent-save` → `"true"` (default) blocks right-click, drag-to-save, and `Ctrl+S` on previews; set `"false"` to allow saving
- `data-remove-bg` / `remove-bg` → `"true"` to remove uniform/studio background via MediaPipe AI (when `data-ai="true"`) or edge flood-fill fallback
- `data-bg-color` / `bg-color` → `"transparent"` (PNG), `"#ffffff"` (white), `"blue-glow"` (studio blue gradient), or any hex color
- `data-auto-beautify` → `"true"` to apply subtle studio brightness/contrast/saturation polish
- `data-rotate-controls` → `"true"` to show a 90° rotate button (`↻`) on image preview cards
- `data-compress` / `compress` → Target max photo size in KB (supports numbers like `"200"`, `"1.5mb"`, or expressions like `"100*10+24"`); respects `maintain-ratio`
- `auto-crop` / `data-auto-crop` → `"passport"` (413×531), `"signature"` (600×200), `"ticket"` (1200×600), or `"custom"`
- `crop-width` / `crop-height` → Target crop dimensions in px (required when `auto-crop="custom"`)
- `maintain-ratio` / `data-maintain-ratio` → `"true"` (preserve aspect ratio via center-crop/fit) or `"false"` (resize to exact dimensions)
- `camera-allow` / `data-camera-allow` → `"true"` to show a camera icon button before Browse to capture directly from camera
- `camera-facing` / `data-camera-facing` → `"environment"` (rear) or `"user"` (front) default camera
- `data-theme` → `"light"`, `"dark"`, or `"auto"`
- `data-upload-url` → Endpoint URL for `uploadFiles()` or auto-upload
- `data-auto-upload` → `"true"` to upload automatically when files are selected

### Initialize the Plugin
```js
document.addEventListener("DOMContentLoaded", function () {
    const chooser = new InputChooser(".dropzone-area", {
        maxFiles: 5,
        multiSelect: true,
        customExtensions: ['.psd', '.ai', 'eps'],
        theme: 'auto',
        preventSave: true, // set false to allow right-click / drag-save on previews
        onInitializing: ({ dropzone }) => console.log('Initializing:', dropzone.dataset.name),
        onReady: ({ dropzone }) => console.log('Ready:', dropzone.dataset.name),
        onSelect: ({ files }) => console.log('Selected:', files),
        onRemove: ({ removed, files }) => console.log('Removed:', removed.name),
        onError: ({ message }) => console.warn(message),
        onResizeStart: ({ file, width, height }) => console.log('Resizing:', file.name, width, height),
        onResizeComplete: ({ file, width, height }) => console.log('Resized:', file.name),
        onCompressStart: ({ file, targetKB }) => console.log('Compressing:', file.name, targetKB),
        onCompressComplete: ({ savedPercent }) => console.log(`Compressed (${savedPercent}% saved)`),
        onRemoveBgStart: ({ file, bgColor }) => console.log('Removing BG:', file.name),
        onRemoveBgComplete: ({ file }) => console.log('BG Removed:', file.name),
        onBeautifyStart: ({ file }) => console.log('Beautifying:', file.name),
        onBeautifyComplete: ({ file }) => console.log('Beautified:', file.name),
        onRotate: ({ file, degrees }) => console.log('Rotated:', degrees),
        onAiModelLoadStart: ({ model }) => console.log('Loading AI model:', model),
        onFaceDetect: ({ count, method }) => console.log('Faces:', count, method),
        onAutoRotateComplete: ({ degrees }) => console.log('Auto-rotated:', degrees),
        onFileMatch: ({ match, matched }) => console.log('Matched:', matched, match),
        onBatchProgress: ({ completed, total }) => console.log(`${completed}/${total}`),
        onUploadProgress: ({ percent }) => console.log(`${percent}%`),
        onUploadComplete: ({ response }) => console.log('Uploaded:', response)
    });
});
```

### Programmatic API
- `chooser.getFiles(indexOrElement)` → Returns array of selected `File` objects
- `chooser.addFiles(fileList, indexOrElement)` → Programmatically add files
- `chooser.clear(indexOrElement)` → Clear all files and previews
- `chooser.uploadFiles(url, options, indexOrElement)` → Upload files via `XMLHttpRequest` with progress
- `chooser.abortUpload(indexOrElement)` → Abort active upload
- `chooser.openCamera(indexOrElement)` → Open camera capture modal programmatically
- `chooser.destroy()` → Remove listeners and revoke object URLs

### 🏷️ Search Tags & Topics
`javascript` `file-upload` `drag-and-drop` `dropzone` `image-compression` `image-cropper` `auto-crop` `passport-photo` `signature-detection` `avatar-validation` `camera-capture` `background-removal` `face-detection` `blazeface` `mediapipe` `selfie-segmentation` `vanilla-js` `zero-dependency` `xhr-upload` `responsive-ui`

### 📜 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

### 📧 Contact
Rajesh Kumar Dhuriya  
Email: hinditutorpoint@gmail.com
