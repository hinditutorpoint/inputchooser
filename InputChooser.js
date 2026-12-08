/*!
 * InputChooser v1.0.2
 * Lightweight, zero-dependency drag & drop file upload plugin with previews,
 * dimension validation, avatar & signature detection, clipboard paste, and XHR upload progress.
 *
 * @author   Rajesh Kumar Dhuriya (https://github.com/hinditutorpoint)
 * @license  MIT
 */
(function (root, factory) {
    if (typeof module === "object" && module.exports) {
        module.exports = factory();
    } else {
        root.InputChooser = factory();
    }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    "use strict";

    const DEFAULT_TYPES = [
        "image/*",
        "audio/*",
        "video/*",
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "text/plain",
        "text/csv",
        "application/zip",
        "application/x-rar-compressed"
    ];

    const MIME_EXTENSION_MAP = {
        jpg: "image/jpeg",
        jpeg: "image/jpeg",
        png: "image/png",
        gif: "image/gif",
        webp: "image/webp",
        svg: "image/svg+xml",
        bmp: "image/bmp",
        ico: "image/x-icon",
        avif: "image/avif",
        pdf: "application/pdf",
        doc: "application/msword",
        docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        xls: "application/vnd.ms-excel",
        xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        ppt: "application/vnd.ms-powerpoint",
        pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        txt: "text/plain",
        csv: "text/csv",
        json: "application/json",
        zip: "application/zip",
        rar: "application/x-rar-compressed",
        "7z": "application/x-7z-compressed",
        mp3: "audio/mpeg",
        wav: "audio/wav",
        ogg: "audio/ogg",
        mp4: "video/mp4",
        webm: "video/webm",
        mov: "video/quicktime"
    };

    const BS_CAMERA_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true"><path d="M15 12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h1.172a3 3 0 0 0 2.12-.879l.83-.828A1 1 0 0 1 6.827 3h2.344a1 1 0 0 1 .707.293l.828.828A3 3 0 0 0 12.828 5H14a1 1 0 0 1 1 1zM2 4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-1.172a2 2 0 0 1-1.414-.586l-.828-.828A2 2 0 0 0 9.172 2H6.828a2 2 0 0 0-1.414.586l-.828.828A2 2 0 0 1 3.172 4z"/><path d="M8 11a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5m0 1a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M3 6.5a.5.5 0 1 1-1 0 .5.5 0 0 1 1 0"/></svg>`;

    const BRAND_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 512 512" aria-hidden="true"><rect x="24" y="24" width="464" height="464" rx="108" fill="#3b82f6"/><path d="M350 24 H380 A108 108 0 0 1 488 132 V380 A108 108 0 0 1 380 488 H180 Z" fill="#10b981" opacity="0.55"/><g fill="none" stroke="#ffffff" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" opacity="0.94"><path d="M108 168 L108 118 Q108 108 118 108 L168 108"/><path d="M344 108 L394 108 Q404 108 404 118 L404 168"/><path d="M108 344 L108 394 Q108 404 118 404 L168 404"/><path d="M344 404 L394 404 Q404 404 404 394 L404 344"/></g><path d="M174 156 H292 L348 212 V344 A20 20 0 0 1 328 364 H174 A20 20 0 0 1 154 344 V176 A20 20 0 0 1 174 156 Z" fill="#ffffff"/><path d="M292 156 V202 A10 10 0 0 0 302 212 H348 Z" fill="#93c5fd"/><g fill="none" stroke="#1d4ed8" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"><line x1="251" y1="316" x2="251" y2="224"/><polyline points="208,262 251,218 294,262"/></g><path d="M372 132 L380 154 L402 162 L380 170 L372 192 L364 170 L342 162 L364 154 Z" fill="#fde047"/></svg>`;

    class InputChooser {
        /**
         * @param {string|HTMLElement|NodeList|Array} selector
         * @param {Object} options
         */
        constructor(selector, options = {}) {
            if (typeof selector === "string") {
                this.dropzones = Array.from(document.querySelectorAll(selector));
            } else if (selector instanceof HTMLElement) {
                this.dropzones = [selector];
            } else if (selector && typeof selector.length === "number") {
                this.dropzones = Array.from(selector);
            } else {
                this.dropzones = [];
            }

            this.options = {
                maxFiles: 1,
                multiSelect: false,
                maxSize: 10240, // KB (10 MB)
                allowedTypes: null,
                customExtensions: [],
                maxWidth: null,
                maxHeight: null,
                minWidth: null,
                minHeight: null,
                unit: "px", // "px" | "mm" | "cm"
                dpi: 300, // DPI used for mm/cm to px conversion
                aspectRatio: null, // e.g. "1:1" or 1.777
                aspectTolerance: 0.15,
                isAvatar: false,
                isSign: false,
                allowDuplicates: false,
                autoCrop: null, // "passport" | "signature" | "ticket" | "custom"
                cropWidth: null,
                cropHeight: null,
                maintainRatio: true,
                compress: null, // KB number or expression like "100*10+24"
                removeBg: false,
                bgColor: "transparent", // "transparent" | "#ffffff" | "blue-glow" | hex
                autoBeautify: false,
                denoise: false,
                autoRotate: false,
                ai: false,
                aiFace: false,
                aiBg: false,
                filenamePattern: null,
                uploadBatchSize: 0,
                rotateControls: false,
                cameraAllow: false,
                cameraFacing: "environment",
                enablePaste: true,
                enableLightbox: true,
                preventSave: true,
                autoUpload: false,
                uploadUrl: null,
                uploadMethod: "POST",
                uploadHeaders: {},
                uploadFieldName: null,
                withCredentials: false,
                theme: "light", // "light" | "dark" | "auto"
                initialFiles: [],
                // Callbacks
                onInitializing: null,
                onReady: null,
                onSelect: null,
                onRemove: null,
                onError: null,
                onProcessingStart: null,
                onProcessingComplete: null,
                onAiModelLoadStart: null,
                onAiModelLoadComplete: null,
                onFaceDetect: null,
                onAutoRotateStart: null,
                onAutoRotateComplete: null,
                onDenoiseStart: null,
                onDenoiseComplete: null,
                onFileMatch: null,
                onResizeStart: null,
                onResizeComplete: null,
                onCompressStart: null,
                onCompressComplete: null,
                onRemoveBgStart: null,
                onRemoveBgComplete: null,
                onBeautifyStart: null,
                onBeautifyComplete: null,
                onRotate: null,
                onBatchProgress: null,
                onUploadStart: null,
                onUploadProgress: null,
                onUploadComplete: null,
                onUploadError: null,
                ...options
            };

            this._state = new WeakMap();
            this._cleanupFns = [];

            this.injectStyles();
            if (this.dropzones.length > 0) {
                this.init();
            }
        }

        injectStyles() {
            if (document.getElementById("input-chooser-styles")) return;

            const style = document.createElement("style");
            style.id = "input-chooser-styles";
            style.textContent = `
                .dropzone-area {
                    --ic-bg: #f9fafb;
                    --ic-bg-hover: #f0f7ff;
                    --ic-bg-drag: #ebf5ff;
                    --ic-surface: #ffffff;
                    --ic-border: #d1d5db;
                    --ic-border-subtle: #e5e7eb;
                    --ic-primary: #1d4ed8;
                    --ic-primary-ring: rgba(29, 78, 216, 0.25);
                    --ic-text: #1f2937;
                    --ic-text-muted: #4b5563;
                    --ic-danger: #ef4444;
                    --ic-danger-hover: #dc2626;
                    --ic-success: #10b981;
                    --ic-radius: 0.625rem;
                    border: 2px dashed var(--ic-border);
                    padding: 1.75rem;
                    text-align: center;
                    cursor: pointer;
                    position: relative;
                    width: 100%;
                    max-width: 600px;
                    margin: 1rem auto;
                    border-radius: var(--ic-radius);
                    transition: border-color 0.25s ease, background-color 0.25s ease, box-shadow 0.25s ease;
                    background-color: var(--ic-bg);
                    color: var(--ic-text);
                    box-sizing: border-box;
                    outline: none;
                }
                .dropzone-area[data-theme="dark"] {
                    --ic-bg: #111827;
                    --ic-bg-hover: #1e293b;
                    --ic-bg-drag: #1e3a5f;
                    --ic-surface: #1f2937;
                    --ic-border: #374151;
                    --ic-border-subtle: #374151;
                    --ic-text: #f3f4f6;
                    --ic-text-muted: #9ca3af;
                }
                @media (prefers-color-scheme: dark) {
                    .dropzone-area[data-theme="auto"] {
                        --ic-bg: #111827;
                        --ic-bg-hover: #1e293b;
                        --ic-bg-drag: #1e3a5f;
                        --ic-surface: #1f2937;
                        --ic-border: #374151;
                        --ic-border-subtle: #374151;
                        --ic-text: #f3f4f6;
                        --ic-text-muted: #9ca3af;
                    }
                }
                .dropzone-area:hover {
                    border-color: var(--ic-primary);
                    background-color: var(--ic-bg-hover);
                }
                .dropzone-area:focus-visible {
                    border-color: var(--ic-primary);
                    box-shadow: 0 0 0 3px var(--ic-primary-ring);
                }
                .dropzone-area.drag-over {
                    border-color: var(--ic-primary);
                    background-color: var(--ic-bg-drag);
                    box-shadow: 0 0 0 4px var(--ic-primary-ring);
                }
                .dropzone-area .ic-brand-mark {
                    position: absolute !important;
                    top: 0.5rem !important;
                    right: 0.55rem !important;
                    width: 20px !important;
                    height: 20px !important;
                    display: inline-flex !important;
                    align-items: center !important;
                    justify-content: center !important;
                    opacity: 0.32 !important;
                    transition: opacity 0.2s ease !important;
                    visibility: visible !important;
                    pointer-events: none !important;
                    user-select: none !important;
                    z-index: 2 !important;
                }
                .dropzone-area:hover .ic-brand-mark {
                    opacity: 1 !important;
                }
                .dropzone-area .ic-brand-mark svg {
                    width: 100% !important;
                    height: 100% !important;
                    display: block !important;
                }
                .dropzone-area .dropzone-content {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    gap: 0.35rem;
                }
                .dropzone-area .dropzone-icon {
                    font-size: 2.25rem;
                    color: var(--ic-primary);
                    margin-bottom: 0.25rem;
                    line-height: 1;
                }
                .dropzone-area .dropzone-text {
                    color: var(--ic-text);
                    font-size: 0.95rem;
                    font-weight: 500;
                    margin: 0;
                }
                .dropzone-area .dropzone-hint {
                    color: var(--ic-text-muted);
                    font-size: 0.8rem;
                    margin: 0;
                }
                .dropzone-area .dropzone-actions {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.65rem;
                    flex-wrap: wrap;
                    margin-top: 0.35rem;
                }
                .dropzone-area .dropzone-camera-button {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    background: var(--ic-primary);
                    color: #ffffff;
                    border: none;
                    border-radius: 0.375rem;
                    cursor: pointer;
                    line-height: 1;
                    padding: 0.45rem 0.6rem;
                    transition: opacity 0.2s ease, transform 0.15s ease;
                }
                .dropzone-area .dropzone-camera-button:hover {
                    opacity: 0.92;
                    transform: translateY(-1px);
                }
                .dropzone-area .dropzone-button {
                    color: var(--ic-primary);
                    background: none;
                    border: none;
                    cursor: pointer;
                    font-size: 0.875rem;
                    font-weight: 600;
                    text-decoration: underline;
                    padding: 0.25rem 0.45rem;
                }
                .dropzone-area .hidden-input {
                    display: none;
                }
                .dropzone-area .preview-container {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 0.875rem;
                    margin-top: 1.25rem;
                    width: 100%;
                }
                .dropzone-area .preview-container:empty {
                    display: none;
                }
                .dropzone-area .preview-item {
                    position: relative;
                    border: 1px solid var(--ic-border-subtle);
                    border-radius: 0.5rem;
                    padding: 0.65rem;
                    background: var(--ic-surface);
                    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
                    transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.25s ease;
                    flex: 1 1 calc(33.333% - 0.875rem);
                    min-width: 130px;
                    max-width: 100%;
                    box-sizing: border-box;
                    animation: icFadeIn 0.25s ease-out;
                }
                @keyframes icFadeIn {
                    from { opacity: 0; transform: scale(0.96); }
                    to { opacity: 1; transform: scale(1); }
                }
                @keyframes icPulseFade {
                    0%, 100% { opacity: 0.55; filter: blur(1.5px) brightness(0.85); }
                    50% { opacity: 0.88; filter: blur(0.5px) brightness(0.95); }
                }
                @keyframes icSpin {
                    to { transform: rotate(360deg); }
                }
                .dropzone-area .preview-item.is-processing .preview-thumbnail img {
                    animation: icPulseFade 1.4s ease-in-out infinite;
                }
                .dropzone-area .ic-processing-overlay {
                    position: absolute;
                    inset: 0;
                    background: rgba(15, 23, 42, 0.58);
                    backdrop-filter: blur(2px);
                    border-radius: 0.375rem;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    gap: 0.35rem;
                    color: #ffffff;
                    font-size: 0.72rem;
                    font-weight: 600;
                    z-index: 3;
                    animation: icFadeIn 0.2s ease-out;
                }
                .dropzone-area .ic-spinner {
                    width: 1.35rem;
                    height: 1.35rem;
                    border: 2.5px solid rgba(255, 255, 255, 0.3);
                    border-top-color: #ffffff;
                    border-radius: 50%;
                    animation: icSpin 0.75s linear infinite;
                }
                .dropzone-area .ic-init-spinner {
                    position: absolute;
                    top: 0.6rem;
                    right: 0.6rem;
                    width: 0.95rem;
                    height: 0.95rem;
                    border: 2px solid var(--ic-border);
                    border-top-color: var(--ic-primary);
                    border-radius: 50%;
                    animation: icSpin 0.7s linear infinite;
                    pointer-events: none;
                    z-index: 4;
                }
                .dropzone-area .preview-item:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
                }
                .dropzone-area .preview-container.single-item .preview-item,
                .dropzone-area .preview-container:has(.preview-item:only-child) .preview-item {
                    flex: 1 1 100%;
                }
                .dropzone-area .preview-thumbnail {
                    width: 100%;
                    height: 110px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 0.5rem;
                    overflow: hidden;
                    border-radius: 0.375rem;
                    background-color: rgba(128, 128, 128, 0.06);
                    background-image:
                        linear-gradient(45deg, rgba(128, 128, 128, 0.12) 25%, transparent 25%),
                        linear-gradient(-45deg, rgba(128, 128, 128, 0.12) 25%, transparent 25%),
                        linear-gradient(45deg, transparent 75%, rgba(128, 128, 128, 0.12) 75%),
                        linear-gradient(-45deg, transparent 75%, rgba(128, 128, 128, 0.12) 75%);
                    background-size: 16px 16px;
                    background-position: 0 0, 0 8px, 8px -8px, -8px 0;
                }
                .dropzone-area .preview-thumbnail img {
                    max-width: 100%;
                    max-height: 100%;
                    object-fit: contain;
                    cursor: zoom-in;
                }
                .dropzone-area[data-prevent-save="true"] img,
                .dropzone-area[data-prevent-save="true"] video,
                dialog.ic-lightbox[data-prevent-save="true"] img {
                    -webkit-user-drag: none;
                    user-select: none;
                    -webkit-user-select: none;
                    -webkit-touch-callout: none;
                }
                .dropzone-area .preview-thumbnail video,
                .dropzone-area .preview-thumbnail audio {
                    max-width: 100%;
                    max-height: 100%;
                }
                .dropzone-area .preview-thumbnail .file-icon {
                    font-size: 2.5rem;
                    color: var(--ic-text-muted);
                }
                .dropzone-area .preview-info {
                    text-align: center;
                    font-size: 0.75rem;
                    color: var(--ic-text);
                    overflow: hidden;
                }
                .dropzone-area .preview-info .file-name {
                    font-weight: 600;
                    margin-bottom: 0.2rem;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .dropzone-area .preview-info .file-meta {
                    color: var(--ic-text-muted);
                    font-size: 0.7rem;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    gap: 0.35rem;
                    flex-wrap: wrap;
                }
                .dropzone-area .ic-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.2rem;
                    padding: 0.1rem 0.4rem;
                    border-radius: 9999px;
                    font-size: 0.65rem;
                    font-weight: 600;
                    background: rgba(16, 185, 129, 0.14);
                    color: #059669;
                }
                .dropzone-area[data-theme="dark"] .ic-badge {
                    color: #34d399;
                }
                .dropzone-area .clear-button {
                    position: absolute;
                    top: -0.5rem;
                    right: -0.5rem;
                    background: var(--ic-danger);
                    color: #ffffff;
                    border: none;
                    border-radius: 50%;
                    width: 1.5rem;
                    height: 1.5rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    font-size: 0.9rem;
                    line-height: 1;
                    padding: 0;
                    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
                    transition: background-color 0.2s ease, transform 0.2s ease;
                    z-index: 2;
                }
                .dropzone-area .clear-button:hover {
                    background: var(--ic-danger-hover);
                    transform: scale(1.1);
                }
                .dropzone-area .rotate-button {
                    position: absolute;
                    top: -0.5rem;
                    left: -0.5rem;
                    background: var(--ic-primary);
                    color: #ffffff;
                    border: none;
                    border-radius: 50%;
                    width: 1.5rem;
                    height: 1.5rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    font-size: 0.85rem;
                    line-height: 1;
                    padding: 0;
                    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
                    transition: opacity 0.2s ease, transform 0.2s ease;
                    z-index: 2;
                }
                .dropzone-area .rotate-button:hover {
                    opacity: 0.9;
                    transform: scale(1.1);
                }
                .dropzone-area .error-message {
                    color: var(--ic-danger);
                    margin-top: 0.6rem;
                    font-size: 0.85rem;
                    font-weight: 500;
                    text-align: center;
                }
                .dropzone-area .error-message:empty {
                    display: none;
                }
                .dropzone-area .progress-container {
                    width: 100%;
                    margin-top: 0.75rem;
                    display: none;
                    align-items: center;
                    gap: 0.5rem;
                }
                .dropzone-area .progress-container.active {
                    display: flex;
                }
                .dropzone-area progress.ic-progress {
                    appearance: none;
                    -webkit-appearance: none;
                    border: 0 solid;
                    overflow: clip;
                    width: 100%;
                    height: 0.55rem;
                    border-radius: 9999px;
                    background: var(--ic-border-subtle);
                    flex: 1;
                }
                .dropzone-area progress.ic-progress::-webkit-progress-bar {
                    background: transparent;
                }
                .dropzone-area progress.ic-progress::-webkit-progress-value {
                    background: var(--ic-primary);
                    border-radius: 9999px;
                    transition: inline-size 0.2s ease;
                }
                .dropzone-area progress.ic-progress::-moz-progress-bar {
                    background: var(--ic-primary);
                    border-radius: 9999px;
                    transition: inline-size 0.2s ease;
                }
                .dropzone-area .progress-text {
                    font-size: 0.75rem;
                    font-weight: 600;
                    color: var(--ic-text-muted);
                    min-width: 2.5rem;
                    text-align: right;
                }
                .dropzone-area .upload-status {
                    margin-top: 0.4rem;
                    font-size: 0.8rem;
                    color: var(--ic-success);
                    font-weight: 500;
                }
                .dropzone-area .upload-status:empty {
                    display: none;
                }
                dialog.ic-lightbox {
                    border: none;
                    border-radius: 0.75rem;
                    padding: 0.75rem;
                    background: #111827;
                    color: #f9fafb;
                    max-width: min(92vw, 900px);
                    max-height: 90vh;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
                }
                dialog.ic-lightbox::backdrop {
                    background: rgba(0, 0, 0, 0.75);
                    backdrop-filter: blur(3px);
                }
                dialog.ic-lightbox .ic-lightbox-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 1rem;
                    margin-bottom: 0.5rem;
                    font-size: 0.875rem;
                }
                dialog.ic-lightbox .ic-lightbox-close {
                    background: #374151;
                    color: #ffffff;
                    border: none;
                    border-radius: 0.375rem;
                    padding: 0.25rem 0.65rem;
                    cursor: pointer;
                    font-size: 0.875rem;
                }
                dialog.ic-lightbox .ic-lightbox-close:hover {
                    background: #4b5563;
                }
                dialog.ic-lightbox img {
                    display: block;
                    max-width: 100%;
                    max-height: 75vh;
                    margin: 0 auto;
                    border-radius: 0.375rem;
                }
                dialog.ic-lightbox .ic-lightbox-compare {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 0.875rem;
                    align-items: start;
                }
                dialog.ic-lightbox .ic-lightbox-pane {
                    background-color: #1f2937;
                    background-image:
                        linear-gradient(45deg, rgba(255, 255, 255, 0.06) 25%, transparent 25%),
                        linear-gradient(-45deg, rgba(255, 255, 255, 0.06) 25%, transparent 25%),
                        linear-gradient(45deg, transparent 75%, rgba(255, 255, 255, 0.06) 75%),
                        linear-gradient(-45deg, transparent 75%, rgba(255, 255, 255, 0.06) 75%);
                    background-size: 16px 16px;
                    background-position: 0 0, 0 8px, 8px -8px, -8px 0;
                    border: 1px solid #374151;
                    border-radius: 0.5rem;
                    padding: 0.5rem;
                    text-align: center;
                }
                dialog.ic-lightbox .ic-lightbox-pane img {
                    max-height: 66vh;
                }
                dialog.ic-lightbox .ic-lightbox-label {
                    display: inline-block;
                    margin-bottom: 0.4rem;
                    padding: 0.15rem 0.55rem;
                    border-radius: 9999px;
                    font-size: 0.72rem;
                    font-weight: 600;
                    background: #374151;
                    color: #e5e7eb;
                }
                dialog.ic-lightbox .ic-lightbox-label.after {
                    background: #065f46;
                    color: #a7f3d0;
                }
                @media (max-width: 640px) {
                    dialog.ic-lightbox .ic-lightbox-compare {
                        grid-template-columns: 1fr;
                    }
                }
                dialog.ic-camera-dialog {
                    border: none;
                    border-radius: 0.75rem;
                    padding: 0.875rem;
                    background: #111827;
                    color: #f9fafb;
                    width: min(92vw, 540px);
                    max-height: 90vh;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.55);
                }
                dialog.ic-camera-dialog::backdrop {
                    background: rgba(0, 0, 0, 0.75);
                    backdrop-filter: blur(3px);
                }
                dialog.ic-camera-dialog .ic-camera-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 0.65rem;
                    font-size: 0.95rem;
                    font-weight: 600;
                }
                dialog.ic-camera-dialog video {
                    width: 100%;
                    max-height: 60vh;
                    border-radius: 0.5rem;
                    background: #000000;
                    object-fit: cover;
                    display: block;
                }
                dialog.ic-camera-dialog .ic-camera-controls {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    gap: 0.75rem;
                    margin-top: 0.85rem;
                    flex-wrap: wrap;
                }
                dialog.ic-camera-dialog .ic-camera-btn {
                    border: none;
                    border-radius: 0.45rem;
                    padding: 0.5rem 1rem;
                    font-size: 0.875rem;
                    font-weight: 600;
                    cursor: pointer;
                    color: #ffffff;
                    background: #374151;
                }
                dialog.ic-camera-dialog .ic-camera-btn:hover {
                    background: #4b5563;
                }
                dialog.ic-camera-dialog .ic-camera-btn.primary {
                    background: #3b82f6;
                }
                dialog.ic-camera-dialog .ic-camera-btn.primary:hover {
                    background: #2563eb;
                }
                @media (max-width: 640px) {
                    .dropzone-area {
                        padding: 1.25rem;
                    }
                    .dropzone-area .preview-item {
                        flex: 1 1 calc(50% - 0.875rem);
                    }
                    .dropzone-area .preview-container.single-item .preview-item,
                    .dropzone-area .preview-container:has(.preview-item:only-child) .preview-item {
                        flex: 1 1 100%;
                    }
                }
            `;
            document.head.appendChild(style);
        }

        getFileIcon(type, name = "") {
            const icons = {
                "image/": "🖼️",
                "application/pdf": "📄",
                "application/msword": "📝",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "📝",
                "application/vnd.ms-excel": "📊",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "📊",
                "application/vnd.ms-powerpoint": "📑",
                "application/vnd.openxmlformats-officedocument.presentationml.presentation": "📑",
                "text/plain": "📄",
                "text/csv": "📊",
                "application/json": "🧾",
                "application/zip": "🗄️",
                "application/x-rar-compressed": "🗄️",
                "application/x-7z-compressed": "🗄️",
                "application/x-tar": "🗄️",
                "application/x-gzip": "🗄️",
                "audio/": "🎵",
                "video/": "🎬"
            };

            for (const [key, value] of Object.entries(icons)) {
                if (type && type.startsWith(key)) {
                    return value;
                }
            }

            const ext = name.split(".").pop().toLowerCase();
            if (["psd", "ai", "eps", "svg", "webp"].includes(ext)) return "🎨";
            if (["zip", "rar", "7z", "tar", "gz"].includes(ext)) return "🗄️";
            if (["pdf", "doc", "docx", "txt"].includes(ext)) return "📄";
            return "📁";
        }

        formatFileSize(bytes) {
            if (!bytes || bytes === 0) return "0 Bytes";
            const k = 1024;
            const sizes = ["Bytes", "KB", "MB", "GB"];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
        }

        _parseBool(val, fallback) {
            if (val === undefined || val === null || val === "") return fallback;
            return val === "true" || val === "1" || val === true;
        }

        _parseNum(val, fallback) {
            if (val === undefined || val === null || val === "") return fallback;
            const n = Number(val);
            return Number.isFinite(n) ? n : fallback;
        }

        _parseAspectRatio(val) {
            if (!val) return null;
            if (typeof val === "number") return val > 0 ? val : null;
            const str = String(val).trim();
            if (str.includes(":")) {
                const [w, h] = str.split(":").map(Number);
                return w > 0 && h > 0 ? w / h : null;
            }
            const num = Number(str);
            return Number.isFinite(num) && num > 0 ? num : null;
        }

        _normalizeUnit(val) {
            const u = (val || "px").toString().toLowerCase().trim();
            return u === "mm" || u === "cm" || u === "px" ? u : "px";
        }

        _toPx(val, unit = "px", dpi = 300) {
            if (val === null || val === undefined || !Number.isFinite(val)) return null;
            if (unit === "mm") return Math.round((val * dpi) / 25.4);
            if (unit === "cm") return Math.round((val * dpi) / 2.54);
            return Math.round(val);
        }

        _fromPx(px, unit = "px", dpi = 300) {
            if (px === null || px === undefined || !Number.isFinite(px)) return null;
            if (unit === "mm") return Number(((px * 25.4) / dpi).toFixed(1));
            if (unit === "cm") return Number(((px * 2.54) / dpi).toFixed(2));
            return Math.round(px);
        }

        _formatDim(px, unit = "px", dpi = 300) {
            if (unit === "px") return `${Math.round(px)}px`;
            return `${this._fromPx(px, unit, dpi)}${unit} (${Math.round(px)}px)`;
        }

        _resolveConfig(dropzone) {
            const ds = dropzone.dataset;
            const allowedTypes = ds.type
                ? ds.type.split(",").map((t) => t.trim()).filter(Boolean)
                : this.options.allowedTypes || DEFAULT_TYPES;

            const maxSizeKB = this._parseNum(ds.size, this.options.maxSize);
            const multiSelect = this._parseBool(ds.multiple, this.options.multiSelect);
            const maxFiles = this._parseNum(ds.maxFiles, multiSelect ? Math.max(this.options.maxFiles, 1) : 1);

            const customExtensions = ds.customExtensions
                ? ds.customExtensions.split(",").map((e) => e.trim()).filter(Boolean)
                : this.options.customExtensions;

            const unit = this._normalizeUnit(dropzone.getAttribute("unit") ?? ds.unit ?? this.options.unit);
            const dpi = this._parseNum(dropzone.getAttribute("dpi") ?? ds.dpi, this.options.dpi) || 300;

            return {
                allowedTypes,
                customExtensions,
                maxSize: maxSizeKB * 1024,
                multiSelect,
                maxFiles,
                unit,
                dpi,
                maxWidth: this._toPx(this._parseNum(ds.width, this.options.maxWidth), unit, dpi),
                maxHeight: this._toPx(this._parseNum(ds.height, this.options.maxHeight), unit, dpi),
                minWidth: this._toPx(this._parseNum(ds.minWidth, this.options.minWidth), unit, dpi),
                minHeight: this._toPx(this._parseNum(ds.minHeight, this.options.minHeight), unit, dpi),
                aspectRatio: this._parseAspectRatio(ds.aspectRatio || this.options.aspectRatio),
                aspectTolerance: this._parseNum(ds.aspectTolerance, this.options.aspectTolerance),
                isAvatar: this._parseBool(ds.isAvatar, this.options.isAvatar),
                isSign: this._parseBool(ds.isSign, this.options.isSign),
                allowDuplicates: this._parseBool(ds.allowDuplicates, this.options.allowDuplicates),
                autoCrop:
                    ((dropzone.getAttribute("auto-crop") ?? ds.autoCrop ?? this.options.autoCrop) || "")
                        .toString()
                        .toLowerCase()
                        .trim() || null,
                cropWidth: this._toPx(
                    this._parseNum(dropzone.getAttribute("crop-width") ?? ds.cropWidth, this.options.cropWidth),
                    unit,
                    dpi
                ),
                cropHeight: this._toPx(
                    this._parseNum(dropzone.getAttribute("crop-height") ?? ds.cropHeight, this.options.cropHeight),
                    unit,
                    dpi
                ),
                maintainRatio: this._parseBool(
                    dropzone.getAttribute("maintain-ratio") ?? ds.maintainRatio,
                    this.options.maintainRatio
                ),
                compressKB: this._parseSizeExpression(
                    dropzone.getAttribute("compress") ?? ds.compress ?? this.options.compress
                ),
                removeBg: this._parseBool(
                    dropzone.getAttribute("remove-bg") ?? ds.removeBg,
                    this.options.removeBg
                ),
                bgColor:
                    dropzone.getAttribute("bg-color") || ds.bgColor || this.options.bgColor || "transparent",
                autoBeautify: this._parseBool(
                    dropzone.getAttribute("auto-beautify") ?? ds.autoBeautify,
                    this.options.autoBeautify
                ),
                denoise: this._parseBool(
                    dropzone.getAttribute("denoise") ?? ds.denoise,
                    this.options.denoise
                ),
                autoRotate: this._parseBool(
                    dropzone.getAttribute("auto-rotate") ?? ds.autoRotate,
                    this.options.autoRotate
                ),
                ai: this._parseBool(dropzone.getAttribute("ai") ?? ds.ai, this.options.ai),
                aiFace: this._parseBool(
                    dropzone.getAttribute("ai-face") ?? ds.aiFace,
                    this.options.aiFace
                ),
                aiBg: this._parseBool(dropzone.getAttribute("ai-bg") ?? ds.aiBg, this.options.aiBg),
                filenamePattern:
                    dropzone.getAttribute("filename-pattern") ||
                    ds.filenamePattern ||
                    this.options.filenamePattern ||
                    null,
                uploadBatchSize:
                    this._parseNum(
                        dropzone.getAttribute("upload-batch-size") ?? ds.uploadBatchSize,
                        this.options.uploadBatchSize
                    ) || 0,
                rotateControls: this._parseBool(
                    dropzone.getAttribute("rotate-controls") ?? ds.rotateControls,
                    this.options.rotateControls
                ),
                cameraAllow: this._parseBool(
                    dropzone.getAttribute("camera-allow") ?? ds.cameraAllow,
                    this.options.cameraAllow
                ),
                cameraFacing:
                    dropzone.getAttribute("camera-facing") || ds.cameraFacing || this.options.cameraFacing,
                preventSave: this._parseBool(
                    dropzone.getAttribute("prevent-save") ?? ds.preventSave,
                    this.options.preventSave
                ),
                autoUpload: this._parseBool(ds.autoUpload, this.options.autoUpload),
                uploadUrl: ds.uploadUrl || this.options.uploadUrl,
                theme: ds.theme || this.options.theme
            };
        }

        _buildAcceptString(allowedTypes, customExtensions) {
            const parts = new Set();
            for (const type of allowedTypes) {
                if (type.includes("/") || type.startsWith(".")) {
                    parts.add(type);
                } else {
                    const clean = type.toLowerCase();
                    parts.add("." + clean);
                    if (MIME_EXTENSION_MAP[clean]) {
                        parts.add(MIME_EXTENSION_MAP[clean]);
                    }
                }
            }
            for (const ext of customExtensions) {
                parts.add(ext.startsWith(".") ? ext : "." + ext);
            }
            return Array.from(parts).join(",");
        }

        _setInitSpinner(dropzone, active) {
            if (!dropzone) return;
            let spinner = dropzone.querySelector(":scope > .ic-init-spinner");
            if (active) {
                dropzone.classList.add("ic-initializing");
                if (!spinner) {
                    spinner = document.createElement("span");
                    spinner.className = "ic-init-spinner";
                    spinner.setAttribute("aria-hidden", "true");
                    dropzone.appendChild(spinner);
                }
            } else {
                dropzone.classList.remove("ic-initializing");
                if (spinner) spinner.remove();
            }
        }

        init() {
            this.dropzones.forEach((dropzone) => {
                const config = this._resolveConfig(dropzone);
                const isInitiallyEmpty = dropzone.innerHTML.trim() === "";

                this._setInitSpinner(dropzone, true);
                this._emit(
                    dropzone,
                    "inputchooser:initializing",
                    { dropzone, config },
                    this.options.onInitializing
                );

                if (config.theme && !dropzone.hasAttribute("data-theme")) {
                    dropzone.setAttribute("data-theme", config.theme);
                }
                if (config.preventSave && !dropzone.hasAttribute("data-prevent-save")) {
                    dropzone.setAttribute("data-prevent-save", "true");
                }
                if (!dropzone.hasAttribute("role")) dropzone.setAttribute("role", "region");
                if (!dropzone.hasAttribute("tabindex")) dropzone.setAttribute("tabindex", "0");
                if (!dropzone.hasAttribute("aria-label")) {
                    dropzone.setAttribute("aria-label", "File upload dropzone. Click or press Enter to browse files.");
                }

                if (isInitiallyEmpty) {
                    const captureBtnHtml = config.cameraAllow
                        ? `<button type="button" class="dropzone-camera-button" aria-label="Capture from camera" title="Capture from camera">${BS_CAMERA_SVG}</button>`
                        : "";
                    dropzone.innerHTML = `
                        <div class="dropzone-content">
                            <div class="dropzone-icon" aria-hidden="true">📁</div>
                            <p class="dropzone-text">Drag &amp; drop files here</p>
                            <p class="dropzone-hint">or</p>
                            <div class="dropzone-actions">
                                ${captureBtnHtml}
                                <button type="button" class="dropzone-button">Browse files</button>
                            </div>
                        </div>
                        <div class="preview-container"></div>
                        <div class="error-message" role="status" aria-live="polite"></div>
                        <div class="progress-container">
                            <progress class="ic-progress" max="100" value="0" aria-label="Upload progress"></progress>
                            <span class="progress-text">0%</span>
                        </div>
                        <div class="upload-status" role="status" aria-live="polite"></div>
                    `;
                    this._setInitSpinner(dropzone, true);
                } else if (config.cameraAllow && !dropzone.querySelector(".dropzone-camera-button")) {
                    const captureBtn = document.createElement("button");
                    captureBtn.type = "button";
                    captureBtn.className = "dropzone-camera-button";
                    captureBtn.setAttribute("aria-label", "Capture from camera");
                    captureBtn.setAttribute("title", "Capture from camera");
                    captureBtn.innerHTML = BS_CAMERA_SVG;
                    const browseBtn = dropzone.querySelector(".dropzone-button");
                    if (browseBtn && browseBtn.parentElement) {
                        browseBtn.parentElement.insertBefore(captureBtn, browseBtn);
                    } else {
                        const content = dropzone.querySelector(".dropzone-content") || dropzone;
                        content.appendChild(captureBtn);
                    }
                }

                const cameraBtn = dropzone.querySelector(".dropzone-camera-button");
                if (cameraBtn) {
                    cameraBtn.addEventListener("click", (e) => {
                        e.stopPropagation();
                        this.openCamera(dropzone);
                    });
                }

                const inputName = dropzone.dataset.name || "file";
                let input = dropzone.querySelector("input[type='file']");
                if (!input) {
                    input = document.createElement("input");
                    input.type = "file";
                    input.classList.add("hidden-input");
                    input.name = inputName;
                    input.setAttribute("aria-label", dropzone.getAttribute("aria-label") || "Choose files");
                    dropzone.appendChild(input);
                }
                input.multiple = Boolean(config.multiSelect);
                const acceptStr = this._buildAcceptString(config.allowedTypes, config.customExtensions);
                if (acceptStr) {
                    input.accept = acceptStr;
                }

                let previewContainer = dropzone.querySelector(".preview-container");
                if (!previewContainer) {
                    previewContainer = document.createElement("div");
                    previewContainer.classList.add("preview-container");
                    dropzone.appendChild(previewContainer);
                }

                let errorMsg = dropzone.querySelector(".error-message");
                if (!errorMsg) {
                    errorMsg = document.createElement("div");
                    errorMsg.classList.add("error-message");
                    errorMsg.setAttribute("role", "status");
                    errorMsg.setAttribute("aria-live", "polite");
                    dropzone.appendChild(errorMsg);
                }

                let progressContainer = dropzone.querySelector(".progress-container");
                if (!progressContainer) {
                    progressContainer = document.createElement("div");
                    progressContainer.classList.add("progress-container");
                    progressContainer.innerHTML = `
                        <progress class="ic-progress" max="100" value="0" aria-label="Upload progress"></progress>
                        <span class="progress-text">0%</span>
                    `;
                    dropzone.appendChild(progressContainer);
                } else if (!progressContainer.querySelector("progress.ic-progress")) {
                    progressContainer.innerHTML = `
                        <progress class="ic-progress" max="100" value="0" aria-label="Upload progress"></progress>
                        <span class="progress-text">0%</span>
                    `;
                }

                let uploadStatus = dropzone.querySelector(".upload-status");
                if (!uploadStatus) {
                    uploadStatus = document.createElement("div");
                    uploadStatus.classList.add("upload-status");
                    uploadStatus.setAttribute("role", "status");
                    uploadStatus.setAttribute("aria-live", "polite");
                    dropzone.appendChild(uploadStatus);
                }

                const state = {
                    files: [],
                    objectUrls: new Set(),
                    activeXhr: null,
                    config,
                    input,
                    previewContainer,
                    errorMsg,
                    progressContainer,
                    uploadStatus
                };
                this._state.set(dropzone, state);
                this._ensureBrandMark(dropzone);

                const onClick = (e) => {
                    if (
                        !e.target.classList.contains("clear-button") &&
                        !e.target.closest(".dropzone-camera-button") &&
                        !e.target.closest(".preview-item")
                    ) {
                        input.click();
                    }
                };

                const onKeyDown = (e) => {
                    if (config.preventSave && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
                        e.preventDefault();
                        return;
                    }
                    if ((e.key === "Enter" || e.key === " ") && e.target === dropzone) {
                        e.preventDefault();
                        input.click();
                    }
                };

                const onContextMenu = (e) => {
                    if (config.preventSave) {
                        e.preventDefault();
                    }
                };

                const onDragStart = (e) => {
                    if (config.preventSave && e.target && e.target.closest(".preview-item")) {
                        e.preventDefault();
                    }
                };

                const onInputChange = () => {
                    if (input.files && input.files.length > 0) {
                        const selected = Array.from(input.files);
                        this.handleFiles(selected, dropzone);
                    }
                };

                const onDragOver = (e) => {
                    e.preventDefault();
                    dropzone.classList.add("drag-over");
                };

                const onDragLeave = (e) => {
                    if (!dropzone.contains(e.relatedTarget)) {
                        dropzone.classList.remove("drag-over");
                    }
                };

                const onDrop = (e) => {
                    e.preventDefault();
                    dropzone.classList.remove("drag-over");
                    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                        this.handleFiles(Array.from(e.dataTransfer.files), dropzone);
                    }
                };

                const onPaste = (e) => {
                    if (!this.options.enablePaste) return;
                    const items = e.clipboardData && e.clipboardData.items;
                    if (!items) return;
                    const pastedFiles = [];
                    for (const item of items) {
                        if (item.kind === "file") {
                            const f = item.getAsFile();
                            if (f) pastedFiles.push(f);
                        }
                    }
                    if (pastedFiles.length > 0) {
                        e.preventDefault();
                        this.handleFiles(pastedFiles, dropzone);
                    }
                };

                dropzone.addEventListener("click", onClick);
                dropzone.addEventListener("keydown", onKeyDown);
                input.addEventListener("change", onInputChange);
                dropzone.addEventListener("dragover", onDragOver);
                dropzone.addEventListener("dragleave", onDragLeave);
                dropzone.addEventListener("drop", onDrop);
                dropzone.addEventListener("paste", onPaste);
                dropzone.addEventListener("contextmenu", onContextMenu);
                dropzone.addEventListener("dragstart", onDragStart);

                this._cleanupFns.push(() => {
                    dropzone.removeEventListener("click", onClick);
                    dropzone.removeEventListener("keydown", onKeyDown);
                    input.removeEventListener("change", onInputChange);
                    dropzone.removeEventListener("dragover", onDragOver);
                    dropzone.removeEventListener("dragleave", onDragLeave);
                    dropzone.removeEventListener("drop", onDrop);
                    dropzone.removeEventListener("paste", onPaste);
                    dropzone.removeEventListener("contextmenu", onContextMenu);
                    dropzone.removeEventListener("dragstart", onDragStart);
                    this._revokeAllUrls(state);
                });

                // Render initial files if provided
                const initialList = this._getInitialFilesForDropzone(dropzone);
                if (initialList.length > 0) {
                    initialList.forEach((item) => this._createInitialPreview(item, dropzone));
                    this.updatePreviewLayout(previewContainer);
                }

                this._setInitSpinner(dropzone, false);
                this._emit(
                    dropzone,
                    "inputchooser:ready",
                    { dropzone, config, instance: this },
                    this.options.onReady
                );
            });
        }

        _getInitialFilesForDropzone(dropzone) {
            if (dropzone.dataset.initialFiles) {
                try {
                    const parsed = JSON.parse(dropzone.dataset.initialFiles);
                    if (Array.isArray(parsed)) return parsed;
                } catch (_) {
                    // Ignore invalid JSON
                }
            }
            return Array.isArray(this.options.initialFiles) ? this.options.initialFiles : [];
        }

        _syncInputFiles(dropzone) {
            const state = this._state.get(dropzone);
            if (!state) return;
            try {
                const dt = new DataTransfer();
                state.files.forEach((file) => dt.items.add(file));
                state.input.files = dt.files;
            } catch (_) {
                // Fallback for environments where DataTransfer constructor is restricted
            }
        }

        _revokeAllUrls(state) {
            state.objectUrls.forEach((url) => URL.revokeObjectURL(url));
            state.objectUrls.clear();
        }

        _emit(dropzone, eventName, detail, callback) {
            if (typeof callback === "function") {
                callback(detail, dropzone);
            }
            dropzone.dispatchEvent(new CustomEvent(eventName, { detail, bubbles: true }));
        }

        _setError(dropzone, message) {
            const state = this._state.get(dropzone);
            if (!state) return;
            state.errorMsg.textContent = message;
            if (message) {
                this._emit(dropzone, "inputchooser:error", { message }, this.options.onError);
            }
        }

        async handleFiles(fileList, dropzone) {
            const state = this._state.get(dropzone);
            if (!state) return;
            const { config, previewContainer, uploadStatus } = state;

            this._setError(dropzone, "");
            uploadStatus.textContent = "";

            const incoming = Array.from(fileList);
            if (incoming.length === 0) return;

            if (!config.multiSelect) {
                this._revokeAllUrls(state);
                state.files = [];
                previewContainer.innerHTML = "";
                if (incoming.length > 1) {
                    incoming.length = 1;
                }
            }

            const addedFiles = [];
            const errors = [];

            if (config.maxFiles > 0 && state.files.length + incoming.length > config.maxFiles) {
                const remaining = config.maxFiles - state.files.length;
                if (remaining <= 0) {
                    this._setError(
                        dropzone,
                        `Maximum ${config.maxFiles} file(s) already selected.`
                    );
                    this._syncInputFiles(dropzone);
                    return;
                }
                const skippedCount = incoming.length - remaining;
                incoming.length = remaining;
                errors.push(`Maximum ${config.maxFiles} file(s) allowed; ${skippedCount} extra file(s) skipped.`);
            }

            for (const file of incoming) {
                if (
                    !config.allowDuplicates &&
                    state.files.some(
                        (f) => f.name === file.name && f.size === file.size && f.lastModified === file.lastModified
                    )
                ) {
                    errors.push(`"${file.name}" is already selected.`);
                    continue;
                }

                const isRasterImage =
                    file.type && file.type.startsWith("image/") && file.type !== "image/svg+xml";
                const willProcessImage =
                    isRasterImage &&
                    (config.autoRotate ||
                        config.denoise ||
                        config.removeBg ||
                        config.autoBeautify ||
                        config.autoCrop ||
                        (config.compressKB && config.compressKB > 0) ||
                        config.ai ||
                        config.aiFace);

                let processingCard = null;
                if (willProcessImage) {
                    processingCard = this._createProcessingPlaceholder(file, previewContainer);
                    this.updatePreviewLayout(previewContainer);
                }

                try {
                    let processedFile = file;
                    let wasAutoRotated = false;
                    let wasDenoised = false;
                    let wasCropped = false;
                    let wasCompressed = false;
                    let wasBgRemoved = false;
                    let wasBeautified = false;
                    let detectedFaces = null;
                    let filenameMatch = null;

                    this._emit(
                        dropzone,
                        "inputchooser:processingstart",
                        { file },
                        this.options.onProcessingStart
                    );

                    if (config.filenamePattern) {
                        try {
                            const regex = new RegExp(config.filenamePattern);
                            const m = file.name.match(regex);
                            filenameMatch = {
                                file,
                                pattern: config.filenamePattern,
                                matched: Boolean(m),
                                match: m ? m[0] : null,
                                groups: m ? m.slice(1) : []
                            };
                            this._emit(
                                dropzone,
                                "inputchooser:filematch",
                                filenameMatch,
                                this.options.onFileMatch
                            );
                        } catch (_) {}
                    }

                    if (config.autoRotate && isRasterImage) {
                        if (processingCard) processingCard.setLabel("Auto-Rotating...");
                        const beforeRot = processedFile;
                        this._emit(
                            dropzone,
                            "inputchooser:autorotatestart",
                            { file: beforeRot },
                            this.options.onAutoRotateStart
                        );
                        const rotRes = await this._autoRotateImage(beforeRot, config, dropzone);
                        processedFile = rotRes.file;
                        wasAutoRotated = rotRes.degrees !== 0;
                        this._emit(
                            dropzone,
                            "inputchooser:autorotatecomplete",
                            {
                                originalFile: beforeRot,
                                file: processedFile,
                                degrees: rotRes.degrees,
                                method: rotRes.method
                            },
                            this.options.onAutoRotateComplete
                        );
                    }
                    if (config.denoise && isRasterImage) {
                        if (processingCard) processingCard.setLabel("Denoising...");
                        const beforeDenoise = processedFile;
                        this._emit(
                            dropzone,
                            "inputchooser:denoisestart",
                            { file: beforeDenoise },
                            this.options.onDenoiseStart
                        );
                        processedFile = await this._denoiseImage(beforeDenoise);
                        wasDenoised = processedFile !== beforeDenoise;
                        this._emit(
                            dropzone,
                            "inputchooser:denoisecomplete",
                            { originalFile: beforeDenoise, file: processedFile },
                            this.options.onDenoiseComplete
                        );
                    }
                    if (config.removeBg && isRasterImage) {
                        if (processingCard) processingCard.setLabel("Removing BG...");
                        const beforeBg = processedFile;
                        this._emit(
                            dropzone,
                            "inputchooser:removebgstart",
                            { file: beforeBg, bgColor: config.bgColor },
                            this.options.onRemoveBgStart
                        );
                        processedFile = await this._removeBackgroundImage(beforeBg, config.bgColor, config, dropzone);
                        wasBgRemoved = processedFile !== beforeBg;
                        this._emit(
                            dropzone,
                            "inputchooser:removebgcomplete",
                            { originalFile: beforeBg, file: processedFile, bgColor: config.bgColor },
                            this.options.onRemoveBgComplete
                        );
                    }
                    if (config.autoBeautify && isRasterImage) {
                        if (processingCard) processingCard.setLabel("Beautifying...");
                        const beforeBeautify = processedFile;
                        this._emit(
                            dropzone,
                            "inputchooser:beautifystart",
                            { file: beforeBeautify },
                            this.options.onBeautifyStart
                        );
                        processedFile = await this._beautifyImage(beforeBeautify);
                        wasBeautified = processedFile !== beforeBeautify;
                        this._emit(
                            dropzone,
                            "inputchooser:beautifycomplete",
                            { originalFile: beforeBeautify, file: processedFile },
                            this.options.onBeautifyComplete
                        );
                    }
                    if (config.autoCrop && isRasterImage) {
                        if (processingCard) processingCard.setLabel("Cropping...");
                        const spec = this._resolveCropSpec(config);
                        this._emit(
                            dropzone,
                            "inputchooser:resizestart",
                            {
                                file: processedFile,
                                autoCrop: config.autoCrop,
                                width: spec.width,
                                height: spec.height,
                                unit: config.unit
                            },
                            this.options.onResizeStart
                        );
                        const beforeCrop = processedFile;
                        processedFile = await this._autoCropImage(beforeCrop, config, dropzone);
                        wasCropped = true;
                        this._emit(
                            dropzone,
                            "inputchooser:resizecomplete",
                            {
                                originalFile: beforeCrop,
                                file: processedFile,
                                autoCrop: config.autoCrop,
                                width: spec.width,
                                height: spec.height,
                                unit: config.unit
                            },
                            this.options.onResizeComplete
                        );
                    }
                    if ((config.aiFace || config.ai) && !config.isAvatar && isRasterImage) {
                        if (processingCard) processingCard.setLabel("Detecting Face...");
                        const imgForFace = await this._loadImage(processedFile);
                        detectedFaces = await this._detectFaces(imgForFace, config, dropzone);
                        this._emit(
                            dropzone,
                            "inputchooser:facedetect",
                            {
                                file: processedFile,
                                faces: detectedFaces.faces,
                                count: detectedFaces.faces.length,
                                method: detectedFaces.method
                            },
                            this.options.onFaceDetect
                        );
                    }
                    if (config.compressKB && config.compressKB > 0 && isRasterImage) {
                        if (processingCard) processingCard.setLabel("Compressing...");
                        const beforeCompress = processedFile;
                        const targetBytes = Math.max(1024, Math.round(config.compressKB * 1024));
                        this._emit(
                            dropzone,
                            "inputchooser:compressstart",
                            {
                                file: beforeCompress,
                                targetKB: config.compressKB,
                                targetBytes
                            },
                            this.options.onCompressStart
                        );
                        const compressed = await this._compressImage(beforeCompress, config);
                        if (compressed !== beforeCompress) {
                            processedFile = compressed;
                            wasCompressed = true;
                        }
                        const savedBytes = Math.max(0, beforeCompress.size - processedFile.size);
                        const savedPercent =
                            beforeCompress.size > 0 ? Math.round((savedBytes / beforeCompress.size) * 100) : 0;
                        this._emit(
                            dropzone,
                            "inputchooser:compresscomplete",
                            {
                                originalFile: beforeCompress,
                                file: processedFile,
                                originalSize: beforeCompress.size,
                                compressedSize: processedFile.size,
                                savedBytes,
                                savedPercent,
                                skipped: !wasCompressed
                            },
                            this.options.onCompressComplete
                        );
                    }
                    if (processingCard) processingCard.setLabel("Validating...");
                    const meta = await this.validateFile(processedFile, config, dropzone);
                    if (wasAutoRotated) meta.autoRotated = true;
                    if (wasDenoised) meta.denoised = true;
                    if (wasBgRemoved) meta.bgRemoved = true;
                    if (wasBeautified) meta.beautified = true;
                    if (wasCropped) meta.cropped = true;
                    if (wasCompressed) meta.compressed = true;
                    if (detectedFaces && detectedFaces.faces.length > 0) meta.faceCount = detectedFaces.faces.length;
                    if (filenameMatch && filenameMatch.matched) meta.filenameMatch = filenameMatch.match;
                    if ((config.ai || config.aiFace || config.aiBg) && processedFile !== file) {
                        meta.originalFile = file;
                    }

                    this._emit(
                        dropzone,
                        "inputchooser:processingcomplete",
                        { originalFile: file, file: processedFile, meta },
                        this.options.onProcessingComplete
                    );

                    if (processingCard) processingCard.destroy();
                    state.files.push(processedFile);
                    this.createPreview(processedFile, dropzone, meta);
                    addedFiles.push({ file: processedFile, meta });
                } catch (err) {
                    if (processingCard) processingCard.destroy();
                    errors.push(String(err));
                }
            }

            this._syncInputFiles(dropzone);
            this.updatePreviewLayout(previewContainer);

            if (errors.length > 0) {
                this._setError(dropzone, errors.join(" "));
            }

            if (addedFiles.length > 0) {
                this._emit(
                    dropzone,
                    "inputchooser:select",
                    { files: [...state.files], added: addedFiles },
                    this.options.onSelect
                );

                if (config.autoUpload && config.uploadUrl) {
                    this.uploadFiles(config.uploadUrl, {}, dropzone).catch(() => {});
                }
            }
        }

        _loadScriptOnce(src) {
            InputChooser._scriptCache = InputChooser._scriptCache || new Map();
            if (InputChooser._scriptCache.has(src)) {
                return InputChooser._scriptCache.get(src);
            }
            const p = new Promise((resolve, reject) => {
                const s = document.createElement("script");
                s.src = src;
                s.async = true;
                s.onload = () => resolve();
                s.onerror = () => {
                    InputChooser._scriptCache.delete(src);
                    reject(new Error(`Failed to load script: ${src}`));
                };
                document.head.appendChild(s);
            });
            InputChooser._scriptCache.set(src, p);
            return p;
        }

        async _getBlazeFaceModel(dropzone = null) {
            if (InputChooser._blazeFaceModel) return InputChooser._blazeFaceModel;
            if (InputChooser._blazeFacePromise) return InputChooser._blazeFacePromise;

            InputChooser._blazeFacePromise = (async () => {
                if (dropzone) {
                    this._emit(
                        dropzone,
                        "inputchooser:aimodelloadstart",
                        { model: "blazeface" },
                        this.options.onAiModelLoadStart
                    );
                }
                try {
                    if (!window.tf) {
                        await this._loadScriptOnce("https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.20.0/dist/tf.min.js");
                    }
                    if (!window.blazeface) {
                        await this._loadScriptOnce("https://cdn.jsdelivr.net/npm/@tensorflow-models/blazeface@0.1.0/dist/blazeface.min.umd.js");
                    }
                    InputChooser._blazeFaceModel = await window.blazeface.load();
                    if (dropzone) {
                        this._emit(
                            dropzone,
                            "inputchooser:aimodelloadcomplete",
                            { model: "blazeface", status: "loaded" },
                            this.options.onAiModelLoadComplete
                        );
                    }
                    return InputChooser._blazeFaceModel;
                } catch (_) {
                    if (dropzone) {
                        this._emit(
                            dropzone,
                            "inputchooser:aimodelloadcomplete",
                            { model: "blazeface", status: "fallback" },
                            this.options.onAiModelLoadComplete
                        );
                    }
                    return null;
                }
            })();

            return InputChooser._blazeFacePromise;
        }

        async _getSelfieSegmentationModel(dropzone = null) {
            if (InputChooser._segmentationModel) return InputChooser._segmentationModel;
            if (InputChooser._segmentationPromise) return InputChooser._segmentationPromise;

            InputChooser._segmentationPromise = (async () => {
                if (dropzone) {
                    this._emit(
                        dropzone,
                        "inputchooser:aimodelloadstart",
                        { model: "selfie_segmentation" },
                        this.options.onAiModelLoadStart
                    );
                }
                try {
                    if (!window.SelfieSegmentation) {
                        await this._loadScriptOnce(
                            "https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@0.1.1675465747/selfie_segmentation.js"
                        );
                    }
                    const model = new window.SelfieSegmentation({
                        locateFile: (file) =>
                            `https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@0.1.1675465747/${file}`
                    });
                    model.setOptions({ modelSelection: 1 });
                    InputChooser._segmentationModel = model;
                    if (dropzone) {
                        this._emit(
                            dropzone,
                            "inputchooser:aimodelloadcomplete",
                            { model: "selfie_segmentation", status: "loaded" },
                            this.options.onAiModelLoadComplete
                        );
                    }
                    return model;
                } catch (_) {
                    if (dropzone) {
                        this._emit(
                            dropzone,
                            "inputchooser:aimodelloadcomplete",
                            { model: "selfie_segmentation", status: "fallback" },
                            this.options.onAiModelLoadComplete
                        );
                    }
                    return null;
                }
            })();

            return InputChooser._segmentationPromise;
        }

        async _detectFaces(img, config = {}, dropzone = null) {
            if (config.ai || config.aiFace || window.blazeface) {
                const model = await this._getBlazeFaceModel(dropzone);
                if (model) {
                    try {
                        const preds = await model.estimateFaces(img, false);
                        if (preds && preds.length > 0) {
                            const faces = preds.map((p) => ({
                                x: p.topLeft[0],
                                y: p.topLeft[1],
                                width: p.bottomRight[0] - p.topLeft[0],
                                height: p.bottomRight[1] - p.topLeft[1],
                                probability: Array.isArray(p.probability) ? p.probability[0] : p.probability,
                                landmarks: p.landmarks || null
                            }));
                            return { faces, method: "blazeface" };
                        }
                        return { faces: [], method: "blazeface" };
                    } catch (_) {}
                }
            }

            if (typeof window.FaceDetector === "function") {
                try {
                    const detector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 5 });
                    const detected = await detector.detect(img);
                    const faces = (detected || []).map((f) => ({
                        x: f.boundingBox.x,
                        y: f.boundingBox.y,
                        width: f.boundingBox.width,
                        height: f.boundingBox.height,
                        probability: 0.9,
                        landmarks: null
                    }));
                    return { faces, method: "FaceDetector" };
                } catch (_) {}
            }

            return { faces: [], method: "none" };
        }

        async _autoRotateImage(file, _config = {}, dropzone = null) {
            const img = await this._loadImage(file);
            if (!img.naturalWidth || !img.naturalHeight) return { file, degrees: 0, method: "none" };

            let bestDeg = 0;
            let bestScore = -Infinity;
            let method = "none";

            const maxSide = 320;
            const scale = Math.min(maxSide / img.naturalWidth, maxSide / img.naturalHeight, 1);
            const w = Math.max(24, Math.round(img.naturalWidth * scale));
            const h = Math.max(24, Math.round(img.naturalHeight * scale));

            const renderRotatedCanvas = (deg) => {
                const c = document.createElement("canvas");
                const swap = deg === 90 || deg === 270;
                c.width = swap ? h : w;
                c.height = swap ? w : h;
                const tctx = c.getContext("2d", { willReadFrequently: true });
                tctx.translate(c.width / 2, c.height / 2);
                tctx.rotate((deg * Math.PI) / 180);
                tctx.drawImage(img, -w / 2, -h / 2, w, h);
                return c;
            };

            const model = await this._getBlazeFaceModel(dropzone);
            if (model) {
                method = "blazeface";
                for (const deg of [0, 90, 180, 270]) {
                    const testCanvas = renderRotatedCanvas(deg);
                    try {
                        const preds = await model.estimateFaces(testCanvas, false);
                        if (preds && preds.length > 0) {
                            const topFace = preds[0];
                            const prob = Array.isArray(topFace.probability)
                                ? topFace.probability[0]
                                : topFace.probability || 0.5;
                            let upright = true;
                            let landmarkBonus = 0;
                            // BlazeFace landmarks: 0=rightEye, 1=leftEye, 2=nose, 3=mouth
                            if (topFace.landmarks && topFace.landmarks.length >= 4) {
                                const eyeY = (topFace.landmarks[0][1] + topFace.landmarks[1][1]) / 2;
                                const noseY = topFace.landmarks[2][1];
                                const mouthY = topFace.landmarks[3][1];
                                if (eyeY >= mouthY) {
                                    upright = false;
                                } else if (eyeY < noseY && noseY < mouthY) {
                                    landmarkBonus = 1.0;
                                } else {
                                    landmarkBonus = 0.5;
                                }
                            }
                            if (!upright) continue;
                            const portraitBonus = testCanvas.height >= testCanvas.width ? 0.25 : 0;
                            const stayBonus = deg === 0 ? 0.05 : 0;
                            const score = prob + landmarkBonus + portraitBonus + stayBonus;
                            if (score > bestScore) {
                                bestScore = score;
                                bestDeg = deg;
                            }
                        }
                    } catch (_) {}
                }
            }

            if (bestScore === -Infinity && typeof window.FaceDetector === "function") {
                method = "FaceDetector";
                try {
                    const detector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 3 });
                    for (const deg of [0, 90, 180, 270]) {
                        const testCanvas = renderRotatedCanvas(deg);
                        const detected = await detector.detect(testCanvas);
                        if (detected && detected.length > 0) {
                            const box = detected[0].boundingBox;
                            const faceCenterY = (box.y + box.height / 2) / testCanvas.height;
                            const portraitBonus = testCanvas.height >= testCanvas.width ? 0.5 : 0;
                            const score = 1.0 + portraitBonus + (faceCenterY < 0.55 ? 0.4 : 0) + (deg === 0 ? 0.05 : 0);
                            if (score > bestScore) {
                                bestScore = score;
                                bestDeg = deg;
                            }
                        }
                    }
                } catch (_) {}
            }

            // Zero-dependency Canvas portrait orientation fallback (portrait-first + upper-face skin)
            if (bestScore === -Infinity) {
                method = "canvas-heuristic";
                const isAlreadyPortrait = h >= w;
                const candidateAngles = isAlreadyPortrait ? [0, 180] : [90, 270];

                for (const deg of candidateAngles) {
                    const testCanvas = renderRotatedCanvas(deg);
                    const cw = testCanvas.width;
                    const ch = testCanvas.height;
                    const { data } = testCanvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, cw, ch);

                    let upperFaceSkin = 0;
                    let lowerSkin = 0;

                    for (let y = 0; y < ch; y++) {
                        for (let x = Math.floor(cw * 0.25); x < Math.floor(cw * 0.75); x++) {
                            const idx = (y * cw + x) * 4;
                            const r = data[idx],
                                g = data[idx + 1],
                                b = data[idx + 2];
                            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                            const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
                            const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
                            const isSkin = cb >= 77 && cb <= 127 && cr >= 133 && cr <= 173 && lum > 40;
                            if (!isSkin) continue;

                            if (y >= ch * 0.12 && y <= ch * 0.48) {
                                upperFaceSkin++;
                            } else if (y > ch * 0.55 && y <= ch * 0.92) {
                                lowerSkin++;
                            }
                        }
                    }

                    // Keep 0° unless 180° has decisively stronger upper-face skin
                    const stayBias = deg === 0 ? 40 : 0;
                    const score = (upperFaceSkin - lowerSkin * 0.8) + stayBias;
                    if (score > bestScore) {
                        bestScore = score;
                        bestDeg = deg;
                    }
                }
            }

            if (bestDeg === 0) {
                return { file, degrees: 0, method };
            }
            const rotatedFile = await this._rotateImageFile(file, bestDeg);
            return { file: rotatedFile, degrees: bestDeg, method };
        }

        async _denoiseImage(file) {
            const img = await this._loadImage(file);
            const w = img.naturalWidth;
            const h = img.naturalHeight;
            if (!w || !h) return file;

            const canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            ctx.drawImage(img, 0, 0, w, h);

            const imageData = ctx.getImageData(0, 0, w, h);
            const src = new Uint8ClampedArray(imageData.data);
            const dst = imageData.data;

            // Lightweight 3x3 edge-preserving color smooth (reduces sensor grain without blurring edges)
            for (let y = 1; y < h - 1; y++) {
                for (let x = 1; x < w - 1; x++) {
                    const cIdx = (y * w + x) * 4;
                    const cR = src[cIdx],
                        cG = src[cIdx + 1],
                        cB = src[cIdx + 2];
                    let sumR = cR,
                        sumG = cG,
                        sumB = cB,
                        weight = 1;

                    const neighbors = [cIdx - 4, cIdx + 4, cIdx - w * 4, cIdx + w * 4];
                    for (const nIdx of neighbors) {
                        const diff =
                            Math.abs(src[nIdx] - cR) +
                            Math.abs(src[nIdx + 1] - cG) +
                            Math.abs(src[nIdx + 2] - cB);
                        if (diff < 45) {
                            sumR += src[nIdx];
                            sumG += src[nIdx + 1];
                            sumB += src[nIdx + 2];
                            weight++;
                        }
                    }
                    dst[cIdx] = Math.round(sumR / weight);
                    dst[cIdx + 1] = Math.round(sumG / weight);
                    dst[cIdx + 2] = Math.round(sumB / weight);
                }
            }

            ctx.putImageData(imageData, 0, 0);
            const outputMime = file.type === "image/png" || file.type === "image/webp" ? file.type : "image/jpeg";
            const blob = await this._canvasToBlob(canvas, outputMime, 0.92);
            if (!blob) return file;
            return new File([blob], file.name, { type: outputMime, lastModified: Date.now() });
        }

        _decontaminateCutoutEdges(ctx, w, h, bgR = 255, bgG = 255, bgB = 255) {
            const imageData = ctx.getImageData(0, 0, w, h);
            const data = imageData.data;
            const orig = new Uint8ClampedArray(data);

            for (let y = 1; y < h - 1; y++) {
                for (let x = 1; x < w - 1; x++) {
                    const idx = (y * w + x) * 4;
                    const a = orig[idx + 3];
                    if (a === 0) continue;

                    // Tighten wispy low-alpha haze
                    if (a < 38) {
                        data[idx + 3] = 0;
                        continue;
                    }

                    // Check if pixel is on the cutout boundary (has a transparent/semi-transparent neighbor)
                    const hasTransparentNeighbor =
                        orig[((y - 1) * w + x) * 4 + 3] < 200 ||
                        orig[((y + 1) * w + x) * 4 + 3] < 200 ||
                        orig[(y * w + (x - 1)) * 4 + 3] < 200 ||
                        orig[(y * w + (x + 1)) * 4 + 3] < 200;

                    if (a < 235 || hasTransparentNeighbor) {
                        // Sample nearby opaque foreground pixels to replace background-contaminated fringe RGB
                        let fgR = 0,
                            fgG = 0,
                            fgB = 0,
                            fgCount = 0;
                        for (let dy = -2; dy <= 2; dy++) {
                            const ny = y + dy;
                            if (ny < 0 || ny >= h) continue;
                            for (let dx = -2; dx <= 2; dx++) {
                                const nx = x + dx;
                                if (nx < 0 || nx >= w) continue;
                                const nIdx = (ny * w + nx) * 4;
                                if (orig[nIdx + 3] >= 240) {
                                    fgR += orig[nIdx];
                                    fgG += orig[nIdx + 1];
                                    fgB += orig[nIdx + 2];
                                    fgCount++;
                                }
                            }
                        }

                        if (fgCount > 0) {
                            const avgR = fgR / fgCount;
                            const avgG = fgG / fgCount;
                            const avgB = fgB / fgCount;

                            // Measure how close current pixel is to the removed background color
                            const dr = orig[idx] - bgR;
                            const dg = orig[idx + 1] - bgG;
                            const db = orig[idx + 2] - bgB;
                            const bgDist = Math.sqrt(dr * dr + dg * dg + db * db);

                            const blend = a < 220 ? 0.85 : bgDist < 95 ? 0.65 : 0.25;
                            data[idx] = Math.round(orig[idx] * (1 - blend) + avgR * blend);
                            data[idx + 1] = Math.round(orig[idx + 1] * (1 - blend) + avgG * blend);
                            data[idx + 2] = Math.round(orig[idx + 2] * (1 - blend) + avgB * blend);

                            // Smoothstep alpha on boundary to eliminate jagged/white halo
                            if (a < 220) {
                                const t = Math.max(0, Math.min(1, (a - 38) / (220 - 38)));
                                data[idx + 3] = Math.round(255 * (t * t * (3 - 2 * t)));
                            }
                        }
                    }
                }
            }

            ctx.putImageData(imageData, 0, 0);
        }

        async _removeBackgroundImage(file, bgColor = "transparent", _config = {}, dropzone = null) {
            const img = await this._loadImage(file);
            const w = img.naturalWidth;
            const h = img.naturalHeight;
            if (!w || !h) return file;

            const segModel = await this._getSelfieSegmentationModel(dropzone);
            if (segModel) {
                try {
                    const runSeg = () =>
                        new Promise((resolve) => {
                            let settled = false;
                            const finish = (val) => {
                                if (!settled) {
                                    settled = true;
                                    resolve(val);
                                }
                            };
                            const timer = globalThis.setTimeout(() => finish(null), 15000);
                            segModel.onResults((results) => {
                                globalThis.clearTimeout(timer);
                                try {
                                    if (!results || !results.segmentationMask) {
                                        return finish(null);
                                    }
                                    const outCanvas = document.createElement("canvas");
                                    outCanvas.width = w;
                                    outCanvas.height = h;
                                    const octx = outCanvas.getContext("2d");
                                    octx.imageSmoothingEnabled = true;
                                    octx.imageSmoothingQuality = "high";

                                    const maskCanvas = document.createElement("canvas");
                                    maskCanvas.width = w;
                                    maskCanvas.height = h;
                                    const mctx = maskCanvas.getContext("2d", { willReadFrequently: true });
                                    const blurPx = Math.max(1, Math.round(Math.min(w, h) * 0.0025));
                                    mctx.filter = `blur(${blurPx}px)`;
                                    mctx.drawImage(results.segmentationMask, 0, 0, w, h);
                                    mctx.filter = "none";

                                    const mData = mctx.getImageData(0, 0, w, h);
                                    const md = mData.data;
                                    // Detect whether MediaPipe mask uses alpha channel or RGB luminance
                                    let minAlpha = 255;
                                    for (let i = 3; i < md.length; i += 16) {
                                        if (md[i] < minAlpha) {
                                            minAlpha = md[i];
                                            break;
                                        }
                                    }
                                    const useAlpha = minAlpha < 250;

                                    let fgPixels = 0;
                                    const totalPixels = w * h;
                                    for (let i = 0; i < md.length; i += 4) {
                                        const raw = useAlpha ? md[i + 3] : md[i];
                                        let alpha;
                                        if (raw < 95) {
                                            alpha = 0;
                                        } else if (raw < 225) {
                                            const t = (raw - 95) / (225 - 95);
                                            alpha = Math.round(255 * (t * t * (3 - 2 * t)));
                                        } else {
                                            alpha = 255;
                                        }
                                        if (alpha > 128) fgPixels++;
                                        md[i] = 255;
                                        md[i + 1] = 255;
                                        md[i + 2] = 255;
                                        md[i + 3] = alpha;
                                    }
                                    // Guard against empty or inverted mask
                                    if (fgPixels < totalPixels * 0.02) {
                                        return finish(null);
                                    }
                                    mctx.putImageData(mData, 0, 0);

                                    octx.drawImage(maskCanvas, 0, 0);
                                    octx.globalCompositeOperation = "source-in";
                                    octx.drawImage(img, 0, 0, w, h);
                                    octx.globalCompositeOperation = "source-over";
                                    this._decontaminateCutoutEdges(octx, w, h, 255, 255, 255);

                                    let outMime = "image/png";
                                    let outExt = ".png";
                                    if (bgColor && bgColor !== "transparent") {
                                        octx.globalCompositeOperation = "destination-over";
                                        if (bgColor === "blue-glow") {
                                            const grad = octx.createRadialGradient(
                                                w * 0.5,
                                                h * 0.42,
                                                0,
                                                w * 0.5,
                                                h * 0.42,
                                                Math.max(w, h) * 0.72
                                            );
                                            grad.addColorStop(0, "#90caf9");
                                            grad.addColorStop(0.35, "#42a5f5");
                                            grad.addColorStop(0.7, "#1e88e5");
                                            grad.addColorStop(1, "#0d47a1");
                                            octx.fillStyle = grad;
                                        } else {
                                            octx.fillStyle = bgColor;
                                        }
                                        octx.fillRect(0, 0, w, h);
                                        outMime = "image/jpeg";
                                        outExt = ".jpg";
                                    }

                                    outCanvas.toBlob(
                                        (blob) => {
                                            if (!blob) return finish(null);
                                            const baseName = file.name.replace(/\.[^/.]+$/, "");
                                            finish(
                                                new File([blob], `${baseName}${outExt}`, {
                                                    type: outMime,
                                                    lastModified: Date.now()
                                                })
                                            );
                                        },
                                        outMime,
                                        0.92
                                    );
                                } catch (_) {
                                    finish(null);
                                }
                            });
                            segModel.send({ image: img }).catch(() => {
                                globalThis.clearTimeout(timer);
                                finish(null);
                            });
                        });

                    const prevQueue = InputChooser._segmentationQueue || Promise.resolve();
                    const queued = prevQueue.then(runSeg, runSeg);
                    InputChooser._segmentationQueue = queued.catch(() => null);
                    const aiResult = await queued;
                    if (aiResult) return aiResult;
                } catch (_) {}
            }

            const canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            ctx.drawImage(img, 0, 0, w, h);

            const imageData = ctx.getImageData(0, 0, w, h);
            const { data } = imageData;

            // Sample top & upper-side border pixels (avoid bottom corners where shoulders/clothes sit)
            const sampleCoords = [
                [0, 0],
                [w - 1, 0],
                [Math.floor(w / 2), 0],
                [Math.floor(w / 4), 0],
                [Math.floor((w * 3) / 4), 0],
                [0, Math.floor(h * 0.25)],
                [w - 1, Math.floor(h * 0.25)],
                [0, Math.floor(h * 0.45)],
                [w - 1, Math.floor(h * 0.45)]
            ];
            const samples = [];
            for (const [sx, sy] of sampleCoords) {
                const idx = (sy * w + sx) * 4;
                samples.push([data[idx], data[idx + 1], data[idx + 2]]);
            }
            // Median background color so a single foreground edge pixel doesn't pollute the palette
            const rs = samples.map((c) => c[0]).sort((a, b) => a - b);
            const gs = samples.map((c) => c[1]).sort((a, b) => a - b);
            const bs = samples.map((c) => c[2]).sort((a, b) => a - b);
            const mid = Math.floor(samples.length / 2);
            const bgR = rs[mid];
            const bgG = gs[mid];
            const bgB = bs[mid];
            const palette = samples.filter(([r, g, b]) => {
                const d = Math.hypot(r - bgR, g - bgG, b - bgB);
                return d <= 45;
            });
            if (palette.length === 0) palette.push([bgR, bgG, bgB]);

            // Safe edge flood-fill BFS without leaky gradient chaining
            const visited = new Uint8Array(w * h);
            const queue = new Int32Array(w * h);
            let head = 0,
                tail = 0;

            const colorDist = (idx) => {
                const r = data[idx],
                    g = data[idx + 1],
                    b = data[idx + 2];
                let minD = Infinity;
                for (const [pr, pg, pb] of palette) {
                    const d = Math.hypot(r - pr, g - pg, b - pb);
                    if (d < minD) minD = d;
                }
                return minD;
            };

            const hardThreshold = 34;
            const softThreshold = 58;

            const enqueueIfBg = (x, y) => {
                const p = y * w + x;
                if (visited[p]) return;
                const dist = colorDist(p * 4);
                if (dist <= softThreshold) {
                    visited[p] = 1;
                    queue[tail++] = p;
                }
            };

            for (let x = 0; x < w; x++) {
                enqueueIfBg(x, 0);
                enqueueIfBg(x, h - 1);
            }
            for (let y = 1; y < h - 1; y++) {
                enqueueIfBg(0, y);
                enqueueIfBg(w - 1, y);
            }

            let erasedCount = 0;
            while (head < tail) {
                const p = queue[head++];
                const idx = p * 4;
                const dist = colorDist(idx);

                if (dist <= hardThreshold) {
                    data[idx + 3] = 0;
                    erasedCount++;
                } else if (dist <= softThreshold) {
                    const alphaFactor = (dist - hardThreshold) / (softThreshold - hardThreshold);
                    data[idx + 3] = Math.round(data[idx + 3] * Math.min(1, Math.max(0, alphaFactor)));
                }

                const x = p % w;
                const y = (p - x) / w;
                if (x > 0) enqueueIfBg(x - 1, y);
                if (x < w - 1) enqueueIfBg(x + 1, y);
                if (y > 0) enqueueIfBg(x, y - 1);
                if (y < h - 1) enqueueIfBg(x, y + 1);
            }

            // Safety guard: if fallback erased > 85% of the image, abort cutout to avoid ruining complex photos
            if (erasedCount > w * h * 0.85) {
                return file;
            }

            ctx.putImageData(imageData, 0, 0);
            this._decontaminateCutoutEdges(ctx, w, h, bgR, bgG, bgB);

            let outputMime = "image/png";
            let outExt = ".png";

            if (bgColor && bgColor !== "transparent") {
                const outCanvas = document.createElement("canvas");
                outCanvas.width = w;
                outCanvas.height = h;
                const octx = outCanvas.getContext("2d");

                if (bgColor === "blue-glow") {
                    const grad = octx.createRadialGradient(w * 0.5, h * 0.42, 0, w * 0.5, h * 0.42, Math.max(w, h) * 0.72);
                    grad.addColorStop(0, "#90caf9");
                    grad.addColorStop(0.35, "#42a5f5");
                    grad.addColorStop(0.7, "#1e88e5");
                    grad.addColorStop(1, "#0d47a1");
                    octx.fillStyle = grad;
                } else {
                    octx.fillStyle = bgColor;
                }
                octx.fillRect(0, 0, w, h);
                octx.drawImage(canvas, 0, 0);
                ctx.clearRect(0, 0, w, h);
                ctx.drawImage(outCanvas, 0, 0);
                outputMime = "image/jpeg";
                outExt = ".jpg";
            }

            const blob = await this._canvasToBlob(canvas, outputMime, 0.92);
            if (!blob) return file;
            const baseName = file.name.replace(/\.[^/.]+$/, "");
            return new File([blob], `${baseName}${outExt}`, {
                type: outputMime,
                lastModified: Date.now()
            });
        }

        async _beautifyImage(file) {
            const img = await this._loadImage(file);
            const w = img.naturalWidth;
            const h = img.naturalHeight;
            if (!w || !h) return file;

            const canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d");
            ctx.filter = "brightness(1.05) contrast(1.08) saturate(1.07)";
            ctx.drawImage(img, 0, 0, w, h);
            ctx.filter = "none";

            const outputMime = file.type === "image/png" || file.type === "image/webp" ? file.type : "image/jpeg";
            const blob = await this._canvasToBlob(canvas, outputMime, 0.92);
            if (!blob) return file;
            return new File([blob], file.name, {
                type: outputMime,
                lastModified: Date.now()
            });
        }

        async _rotateImageFile(file, degrees = 90) {
            const img = await this._loadImage(file);
            const w = img.naturalWidth;
            const h = img.naturalHeight;
            if (!w || !h) return file;

            const rad = (degrees * Math.PI) / 180;
            const swap = Math.abs(degrees) % 180 === 90;
            const canvas = document.createElement("canvas");
            canvas.width = swap ? h : w;
            canvas.height = swap ? w : h;
            const ctx = canvas.getContext("2d");
            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.rotate(rad);
            ctx.drawImage(img, -w / 2, -h / 2);

            const outputMime = file.type === "image/png" || file.type === "image/webp" ? file.type : "image/jpeg";
            const blob = await this._canvasToBlob(canvas, outputMime, 0.92);
            if (!blob) return file;
            return new File([blob], file.name, {
                type: outputMime,
                lastModified: Date.now()
            });
        }

        _parseSizeExpression(val) {
            if (val === undefined || val === null || val === "") return null;
            if (typeof val === "number") return Number.isFinite(val) && val > 0 ? val : null;

            let str = String(val).trim().toLowerCase();
            let multiplier = 1;
            if (str.endsWith("mb")) {
                multiplier = 1024;
                str = str.slice(0, -2).trim();
            } else if (str.endsWith("kb")) {
                str = str.slice(0, -2).trim();
            }

            // Safe arithmetic parser (+, -, *, /, parentheses) — no eval
            const tokens = str.match(/\d+(?:\.\d+)?|[+\-*/()]/g);
            if (!tokens || tokens.join("") !== str.replace(/\s+/g, "")) {
                const n = Number(str);
                return Number.isFinite(n) && n > 0 ? n * multiplier : null;
            }

            let pos = 0;
            const peek = () => tokens[pos];
            const consume = () => tokens[pos++];

            const parseExpr = () => {
                let left = parseTerm();
                while (peek() === "+" || peek() === "-") {
                    const op = consume();
                    const right = parseTerm();
                    left = op === "+" ? left + right : left - right;
                }
                return left;
            };

            const parseTerm = () => {
                let left = parseFactor();
                while (peek() === "*" || peek() === "/") {
                    const op = consume();
                    const right = parseFactor();
                    if (op === "/") {
                        if (right === 0) return NaN;
                        left = left / right;
                    } else {
                        left = left * right;
                    }
                }
                return left;
            };

            const parseFactor = () => {
                const tok = peek();
                if (tok === "(") {
                    consume();
                    const inside = parseExpr();
                    if (peek() === ")") consume();
                    return inside;
                }
                if (tok === "-") {
                    consume();
                    return -parseFactor();
                }
                consume();
                return parseFloat(tok);
            };

            const result = parseExpr() * multiplier;
            return pos === tokens.length && Number.isFinite(result) && result > 0 ? result : null;
        }

        _canvasToBlob(canvas, mime, quality) {
            return new Promise((resolve) => {
                canvas.toBlob((blob) => resolve(blob), mime, quality);
            });
        }

        async _compressImage(file, config) {
            const targetBytes = Math.max(1024, Math.round(config.compressKB * 1024));
            if (file.size <= targetBytes) {
                return file;
            }

            const img = await this._loadImage(file);
            let w = img.naturalWidth;
            let h = img.naturalHeight;
            if (!w || !h) return file;

            if (!config.maintainRatio && config.cropWidth > 0 && config.cropHeight > 0 && !config.autoCrop) {
                w = Math.round(config.cropWidth);
                h = Math.round(config.cropHeight);
            }

            const outputMime =
                file.type === "image/webp" ? "image/webp" : file.type === "image/png" ? "image/webp" : "image/jpeg";

            let bestOverallBlob = null;
            let currentW = w;
            let currentH = h;

            for (let step = 0; step < 6; step++) {
                const canvas = document.createElement("canvas");
                canvas.width = Math.max(16, Math.round(currentW));
                canvas.height = Math.max(16, Math.round(currentH));
                const ctx = canvas.getContext("2d");

                if (outputMime === "image/jpeg") {
                    ctx.fillStyle = "#ffffff";
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                }
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                let low = 0.15;
                let high = 0.92;
                let bestFitBlob = null;
                let smallestStepBlob = null;

                for (let iter = 0; iter < 6; iter++) {
                    const q = (low + high) / 2;
                    let blob = await this._canvasToBlob(canvas, outputMime, q);
                    if (!blob && outputMime === "image/webp") {
                        blob = await this._canvasToBlob(canvas, "image/jpeg", q);
                    }
                    if (!blob) break;

                    if (!smallestStepBlob || blob.size < smallestStepBlob.size) {
                        smallestStepBlob = blob;
                    }
                    if (blob.size <= targetBytes) {
                        bestFitBlob = blob;
                        low = q;
                    } else {
                        high = q;
                    }
                }

                if (bestFitBlob) {
                    const ext = bestFitBlob.type === "image/webp" ? ".webp" : ".jpg";
                    const baseName = file.name.replace(/\.[^/.]+$/, "");
                    return new File([bestFitBlob], `${baseName}${ext}`, {
                        type: bestFitBlob.type,
                        lastModified: Date.now()
                    });
                }

                if (smallestStepBlob && (!bestOverallBlob || smallestStepBlob.size < bestOverallBlob.size)) {
                    bestOverallBlob = smallestStepBlob;
                }

                if (!smallestStepBlob) break;
                const scaleFactor = Math.max(
                    0.45,
                    Math.min(0.85, Math.sqrt(targetBytes / smallestStepBlob.size) * 0.92)
                );
                if (config.maintainRatio) {
                    currentW *= scaleFactor;
                    currentH *= scaleFactor;
                } else {
                    currentW *= scaleFactor;
                    currentH *= scaleFactor;
                }
            }

            if (bestOverallBlob && bestOverallBlob.size < file.size) {
                const ext = bestOverallBlob.type === "image/webp" ? ".webp" : ".jpg";
                const baseName = file.name.replace(/\.[^/.]+$/, "");
                return new File([bestOverallBlob], `${baseName}${ext}`, {
                    type: bestOverallBlob.type,
                    lastModified: Date.now()
                });
            }

            return file;
        }

        _resolveCropSpec(config) {
            const presets = {
                passport: { width: 413, height: 531, mode: "cover" },
                signature: { width: 600, height: 200, mode: "contain-trim" },
                ticket: { width: 1200, height: 600, mode: "cover" }
            };

            if (config.autoCrop === "custom") {
                if (!config.cropWidth || config.cropWidth <= 0 || !config.cropHeight || config.cropHeight <= 0) {
                    throw 'auto-crop="custom" requires valid crop-width and crop-height attributes.';
                }
                return {
                    width: Math.round(config.cropWidth),
                    height: Math.round(config.cropHeight),
                    mode: "cover"
                };
            }

            const preset = presets[config.autoCrop];
            if (!preset) {
                throw `Invalid auto-crop="${config.autoCrop}". Supported: passport, signature, ticket, custom.`;
            }

            return {
                width: Math.round(config.cropWidth && config.cropWidth > 0 ? config.cropWidth : preset.width),
                height: Math.round(config.cropHeight && config.cropHeight > 0 ? config.cropHeight : preset.height),
                mode: preset.mode
            };
        }

        async _autoCropImage(file, config, dropzone = null) {
            const spec = this._resolveCropSpec(config);
            const img = await this._loadImage(file);
            const sw = img.naturalWidth;
            const sh = img.naturalHeight;
            if (!sw || !sh) throw "Unable to read image dimensions for auto-crop.";

            const tw = spec.width;
            const th = spec.height;
            const canvas = document.createElement("canvas");
            canvas.width = tw;
            canvas.height = th;
            const ctx = canvas.getContext("2d");

            const isTransparentCapable = file.type === "image/png" || file.type === "image/webp";
            const outputMime = isTransparentCapable ? file.type : "image/jpeg";

            if (!isTransparentCapable) {
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(0, 0, tw, th);
            }

            if (!config.maintainRatio) {
                // Stretch/fit exact dimensions without preserving source aspect ratio
                ctx.drawImage(img, 0, 0, sw, sh, 0, 0, tw, th);
            } else if (spec.mode === "contain-trim") {
                // Trim excess whitespace around signature ink, then fit centered preserving ratio
                const probe = document.createElement("canvas");
                probe.width = sw;
                probe.height = sh;
                const pctx = probe.getContext("2d", { willReadFrequently: true });
                pctx.drawImage(img, 0, 0);
                const { data } = pctx.getImageData(0, 0, sw, sh);

                let minX = sw,
                    minY = sh,
                    maxX = 0,
                    maxY = 0;
                for (let y = 0; y < sh; y++) {
                    for (let x = 0; x < sw; x++) {
                        const i = (y * sw + x) * 4;
                        const a = data[i + 3];
                        const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
                        if (a > 30 && lum < 235) {
                            if (x < minX) minX = x;
                            if (y < minY) minY = y;
                            if (x > maxX) maxX = x;
                            if (y > maxY) maxY = y;
                        }
                    }
                }

                const hasBounds = maxX > minX && maxY > minY;
                const pad = 10;
                const bx = hasBounds ? Math.max(0, minX - pad) : 0;
                const by = hasBounds ? Math.max(0, minY - pad) : 0;
                const bw = hasBounds ? Math.min(sw - bx, maxX - minX + 1 + pad * 2) : sw;
                const bh = hasBounds ? Math.min(sh - by, maxY - minY + 1 + pad * 2) : sh;

                const scale = Math.min((tw * 0.9) / bw, (th * 0.85) / bh);
                const dw = bw * scale;
                const dh = bh * scale;
                const dx = (tw - dw) / 2;
                const dy = (th - dh) / 2;
                ctx.drawImage(img, bx, by, bw, bh, dx, dy, dw, dh);
            } else {
                // Smart AI Face-centered crop for passport, or center-crop ("cover") preserving aspect ratio
                const targetRatio = tw / th;
                const sourceRatio = sw / sh;
                let sx = 0,
                    sy = 0,
                    cropW = sw,
                    cropH = sh;

                let usedFaceCenter = false;
                if (config.autoCrop === "passport" && (config.ai || config.aiFace || window.blazeface)) {
                    const faceRes = await this._detectFaces(img, config, dropzone);
                    if (faceRes.faces && faceRes.faces.length > 0) {
                        const f = faceRes.faces[0];
                        const faceCx = f.x + f.width / 2;
                        const faceCy = f.y + f.height / 2;
                        // Passport framing: face height ~45-50% of crop height, with headroom above
                        cropH = Math.min(sh, Math.max(f.height * 2.25, tw / targetRatio));
                        cropW = cropH * targetRatio;
                        if (cropW > sw) {
                            cropW = sw;
                            cropH = cropW / targetRatio;
                        }
                        sx = Math.max(0, Math.min(sw - cropW, faceCx - cropW / 2));
                        sy = Math.max(0, Math.min(sh - cropH, faceCy - cropH * 0.42));
                        usedFaceCenter = true;
                    }
                }

                if (!usedFaceCenter) {
                    if (sourceRatio > targetRatio) {
                        cropW = sh * targetRatio;
                        sx = (sw - cropW) / 2;
                    } else if (sourceRatio < targetRatio) {
                        cropH = sw / targetRatio;
                        sy = (sh - cropH) / 2;
                    }
                }
                ctx.drawImage(img, sx, sy, cropW, cropH, 0, 0, tw, th);
            }

            return new Promise((resolve, reject) => {
                canvas.toBlob(
                    (blob) => {
                        if (!blob) return reject("Failed to process auto-crop image.");
                        resolve(
                            new File([blob], file.name, {
                                type: outputMime,
                                lastModified: Date.now()
                            })
                        );
                    },
                    outputMime,
                    0.92
                );
            });
        }

        _loadImage(file) {
            return new Promise((resolve, reject) => {
                const url = URL.createObjectURL(file);
                const img = new Image();
                img.onload = () => {
                    URL.revokeObjectURL(url);
                    resolve(img);
                };
                img.onerror = () => {
                    URL.revokeObjectURL(url);
                    reject("Unable to read image file.");
                };
                img.src = url;
            });
        }

        async _detectAvatar(img, config = {}, dropzone = null) {
            const w = img.naturalWidth;
            const h = img.naturalHeight;
            if (!w || !h) return { valid: false, reason: "Invalid image dimensions for avatar." };

            const ratio = w / h;
            if (ratio < 0.55 || ratio > 1.8) {
                return {
                    valid: false,
                    reason: "Avatar image should have a square or portrait aspect ratio."
                };
            }

            if (config.ai || config.aiFace || window.blazeface || typeof window.FaceDetector === "function") {
                const faceRes = await this._detectFaces(img, config, dropzone);
                if (faceRes.faces && faceRes.faces.length > 0) {
                    return { valid: true, method: faceRes.method, faces: faceRes.faces.length };
                }
                if (config.ai || config.aiFace) {
                    return { valid: false, reason: "No face detected for avatar/portrait image." };
                }
            }

            // Zero-dependency Canvas portrait / center-subject + skin-tone heuristic
            const size = 96;
            const canvas = document.createElement("canvas");
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            ctx.drawImage(img, 0, 0, size, size);
            const { data } = ctx.getImageData(0, 0, size, size);

            let centerSkinPixels = 0;
            let centerPixels = 0;
            let centerVarianceSum = 0;
            let borderLumSum = 0;
            let borderPixels = 0;
            let centerLumSum = 0;

            for (let y = 0; y < size; y++) {
                for (let x = 0; x < size; x++) {
                    const idx = (y * size + x) * 4;
                    const r = data[idx];
                    const g = data[idx + 1];
                    const b = data[idx + 2];
                    const a = data[idx + 3];
                    if (a < 30) continue;

                    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                    const inCenter = x >= 22 && x <= 74 && y >= 14 && y <= 76;

                    if (inCenter) {
                        centerPixels++;
                        centerLumSum += lum;
                        // YCbCr skin-tone range (covers diverse skin tones)
                        const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
                        const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
                        if (cb >= 77 && cb <= 127 && cr >= 133 && cr <= 173 && lum > 35) {
                            centerSkinPixels++;
                        }
                        if (x > 22) {
                            const prevIdx = idx - 4;
                            const prevLum =
                                0.299 * data[prevIdx] + 0.587 * data[prevIdx + 1] + 0.114 * data[prevIdx + 2];
                            centerVarianceSum += Math.abs(lum - prevLum);
                        }
                    } else if (x < 12 || x > size - 12 || y < 12 || y > size - 12) {
                        borderPixels++;
                        borderLumSum += lum;
                    }
                }
            }

            if (centerPixels === 0) {
                return { valid: false, reason: "Avatar image appears empty or fully transparent." };
            }

            const skinRatio = centerSkinPixels / centerPixels;
            const detailScore = centerVarianceSum / centerPixels;
            const centerAvgLum = centerLumSum / centerPixels;
            const borderAvgLum = borderPixels > 0 ? borderLumSum / borderPixels : centerAvgLum;
            const subjectContrast = Math.abs(centerAvgLum - borderAvgLum);

            const hasPortraitSignal =
                (skinRatio >= 0.06 && detailScore >= 3.5) ||
                (skinRatio >= 0.02 && subjectContrast >= 12 && detailScore >= 5);

            if (!hasPortraitSignal) {
                return {
                    valid: false,
                    reason: "Image does not appear to be an avatar/portrait photo."
                };
            }

            return { valid: true, method: "canvas-heuristic", skinRatio: Number(skinRatio.toFixed(2)) };
        }

        _detectSignature(img) {
            const w = img.naturalWidth;
            const h = img.naturalHeight;
            if (!w || !h) return { valid: false, reason: "Invalid image dimensions for signature." };

            const maxDim = 180;
            const scale = Math.min(maxDim / w, maxDim / h, 1);
            const cw = Math.max(24, Math.round(w * scale));
            const ch = Math.max(24, Math.round(h * scale));

            const canvas = document.createElement("canvas");
            canvas.width = cw;
            canvas.height = ch;
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            ctx.drawImage(img, 0, 0, cw, ch);
            const { data } = ctx.getImageData(0, 0, cw, ch);

            const total = cw * ch;
            let lightOrTransparent = 0;
            let inkPixels = 0;
            let colorfulPixels = 0;

            for (let i = 0; i < data.length; i += 4) {
                const r = data[i];
                const g = data[i + 1];
                const b = data[i + 2];
                const a = data[i + 3];

                if (a < 40) {
                    lightOrTransparent++;
                    continue;
                }

                const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                const maxC = Math.max(r, g, b);
                const minC = Math.min(r, g, b);
                const saturation = maxC === 0 ? 0 : (maxC - minC) / maxC;

                if (lum >= 195 && saturation < 0.25) {
                    lightOrTransparent++;
                } else if (lum < 155) {
                    inkPixels++;
                }

                if (saturation > 0.55 && lum > 60 && lum < 210 && !(b > r + 25 && b > g + 15)) {
                    // Bright non-blue-pen colors (photos/graphics)
                    colorfulPixels++;
                }
            }

            const bgRatio = lightOrTransparent / total;
            const inkRatio = inkPixels / total;
            const colorRatio = colorfulPixels / total;

            if (bgRatio < 0.55 || inkRatio < 0.004 || inkRatio > 0.42 || colorRatio > 0.18) {
                return {
                    valid: false,
                    reason:
                        "Image does not appear to be a signature (use dark/blue ink on a clean light or transparent background)."
                };
            }

            return {
                valid: true,
                bgRatio: Number(bgRatio.toFixed(2)),
                inkRatio: Number(inkRatio.toFixed(3))
            };
        }

        async validateFile(file, config, dropzone = null) {
            if (file.size > config.maxSize) {
                throw `File "${file.name}" exceeds ${this.formatFileSize(config.maxSize)}.`;
            }

            const fileExt = file.name.includes(".") ? file.name.split(".").pop().toLowerCase() : "";

            let typeMatch = false;
            if (config.customExtensions && config.customExtensions.length > 0) {
                typeMatch = config.customExtensions.some((ext) => {
                    const cleanExt = ext.startsWith(".") ? ext.substring(1) : ext;
                    return fileExt === cleanExt.toLowerCase();
                });
            }

            if (!typeMatch) {
                for (const rawType of config.allowedTypes) {
                    const type = rawType.trim();
                    if (!type) continue;
                    if (type.endsWith("/*")) {
                        if (file.type && file.type.startsWith(type.replace("/*", "/"))) {
                            typeMatch = true;
                            break;
                        }
                    } else if (file.type && file.type === type) {
                        typeMatch = true;
                        break;
                    } else if (type.startsWith(".")) {
                        if (fileExt === type.substring(1).toLowerCase()) {
                            typeMatch = true;
                            break;
                        }
                    } else if (!type.includes("/")) {
                        // Bare extension like "png", "jpeg", "pdf"
                        if (fileExt === type.toLowerCase()) {
                            typeMatch = true;
                            break;
                        }
                    }
                }
            }

            if (!typeMatch) {
                const extText =
                    config.customExtensions && config.customExtensions.length > 0
                        ? ` or extensions: ${config.customExtensions.join(", ")}`
                        : "";
                throw `File type not allowed for "${file.name}". Allowed: ${config.allowedTypes.join(", ")}${extText}.`;
            }

            const meta = {};

            if (file.type && file.type.startsWith("image/")) {
                const needsImageCheck =
                    config.maxWidth ||
                    config.maxHeight ||
                    config.minWidth ||
                    config.minHeight ||
                    config.aspectRatio ||
                    config.isAvatar ||
                    config.isSign;

                if (needsImageCheck || true) {
                    try {
                        const img = await this._loadImage(file);
                        meta.width = img.naturalWidth;
                        meta.height = img.naturalHeight;

                        const u = config.unit || "px";
                        const d = config.dpi || 300;
                        if (config.maxWidth && img.naturalWidth > config.maxWidth) {
                            throw `Image width (${this._formatDim(img.naturalWidth, u, d)}) exceeds maximum ${this._formatDim(config.maxWidth, u, d)}.`;
                        }
                        if (config.maxHeight && img.naturalHeight > config.maxHeight) {
                            throw `Image height (${this._formatDim(img.naturalHeight, u, d)}) exceeds maximum ${this._formatDim(config.maxHeight, u, d)}.`;
                        }
                        if (config.minWidth && img.naturalWidth < config.minWidth) {
                            throw `Image width (${this._formatDim(img.naturalWidth, u, d)}) is below minimum ${this._formatDim(config.minWidth, u, d)}.`;
                        }
                        if (config.minHeight && img.naturalHeight < config.minHeight) {
                            throw `Image height (${this._formatDim(img.naturalHeight, u, d)}) is below minimum ${this._formatDim(config.minHeight, u, d)}.`;
                        }
                        if (config.aspectRatio) {
                            const actual = img.naturalWidth / img.naturalHeight;
                            if (Math.abs(actual - config.aspectRatio) > config.aspectTolerance) {
                                throw `Image aspect ratio (${actual.toFixed(2)}) does not match required ${config.aspectRatio.toFixed(2)}.`;
                            }
                        }
                        if (config.isAvatar) {
                            const avatarRes = await this._detectAvatar(img, config, dropzone);
                            if (!avatarRes.valid) throw avatarRes.reason;
                            meta.isAvatar = true;
                        }
                        if (config.isSign) {
                            const signRes = this._detectSignature(img);
                            if (!signRes.valid) throw signRes.reason;
                            meta.isSign = true;
                        }
                    } catch (err) {
                        if (typeof err === "string") throw err;
                    }
                }
            }

            return meta;
        }

        async openCamera(target = 0) {
            const dropzone = this._resolveTargetDropzone(target);
            const state = dropzone && this._state.get(dropzone);
            if (!dropzone || !state) return;

            const { config } = state;
            this._setError(dropzone, "");

            if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
                // Fallback to native mobile/device capture input when getUserMedia is unavailable
                const fallbackInput = document.createElement("input");
                fallbackInput.type = "file";
                fallbackInput.accept = "image/*";
                fallbackInput.capture = config.cameraFacing || "environment";
                fallbackInput.addEventListener("change", () => {
                    if (fallbackInput.files && fallbackInput.files.length > 0) {
                        this.handleFiles(Array.from(fallbackInput.files), dropzone);
                    }
                });
                fallbackInput.click();
                return;
            }

            let currentFacing = config.cameraFacing || "environment";
            let activeStream = null;
            let streamGeneration = 0;

            const stopStream = () => {
                if (activeStream) {
                    activeStream.getTracks().forEach((track) => track.stop());
                    activeStream = null;
                }
            };

            let dialog = document.getElementById("ic-camera-dialog");
            if (!dialog) {
                dialog = document.createElement("dialog");
                dialog.id = "ic-camera-dialog";
                dialog.className = "ic-camera-dialog";
                dialog.innerHTML = `
                    <div class="ic-camera-header">
                        <span style="display:inline-flex;align-items:center;gap:0.4rem;">${BS_CAMERA_SVG} Camera Capture</span>
                        <button type="button" class="ic-camera-btn ic-camera-close" aria-label="Close camera">Close</button>
                    </div>
                    <video autoplay playsinline muted></video>
                    <div class="ic-camera-controls">
                        <button type="button" class="ic-camera-btn ic-camera-switch">Switch Camera</button>
                        <button type="button" class="ic-camera-btn primary ic-camera-snap" style="display:inline-flex;align-items:center;gap:0.4rem;">${BS_CAMERA_SVG} Capture</button>
                    </div>
                `;
                document.body.appendChild(dialog);
            }

            const video = dialog.querySelector("video");
            const closeBtn = dialog.querySelector(".ic-camera-close");
            const switchBtn = dialog.querySelector(".ic-camera-switch");
            const snapBtn = dialog.querySelector(".ic-camera-snap");

            const startStream = async () => {
                const generation = ++streamGeneration;
                stopStream();
                try {
                    activeStream = await navigator.mediaDevices.getUserMedia({
                        video: { facingMode: currentFacing },
                        audio: false
                    });
                    if (generation !== streamGeneration) {
                        activeStream.getTracks().forEach((track) => track.stop());
                        activeStream = null;
                        return;
                    }
                    video.srcObject = activeStream;
                } catch (err) {
                    if (generation !== streamGeneration) return;
                    stopStream();
                    if (dialog.open) dialog.close();
                    this._setError(
                        dropzone,
                        `Camera access failed: ${err && err.message ? err.message : "Permission denied or no camera found."}`
                    );
                }
            };

            const onClose = () => {
                streamGeneration++;
                stopStream();
                video.srcObject = null;
                closeBtn.removeEventListener("click", handleCloseClick);
                switchBtn.removeEventListener("click", handleSwitch);
                snapBtn.removeEventListener("click", handleSnap);
                dialog.removeEventListener("click", handleBackdrop);
                dialog.removeEventListener("close", onClose);
            };

            this._cleanupFns.push(() => {
                if (dialog.open) dialog.close();
                onClose();
            });

            const handleCloseClick = () => dialog.close();
            const handleBackdrop = (e) => {
                if (e.target === dialog) dialog.close();
            };
            const handleSwitch = () => {
                currentFacing = currentFacing === "environment" ? "user" : "environment";
                startStream();
            };
            const handleSnap = () => {
                if (!video.videoWidth || !video.videoHeight) return;
                const canvas = document.createElement("canvas");
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                canvas.toBlob(
                    (blob) => {
                        if (!blob) return;
                        const ts = new Date().toISOString().replace(/[:.]/g, "-");
                        const capturedFile = new File([blob], `capture-${ts}.jpg`, {
                            type: "image/jpeg",
                            lastModified: Date.now()
                        });
                        dialog.close();
                        this.handleFiles([capturedFile], dropzone);
                    },
                    "image/jpeg",
                    0.92
                );
            };

            closeBtn.addEventListener("click", handleCloseClick);
            switchBtn.addEventListener("click", handleSwitch);
            snapBtn.addEventListener("click", handleSnap);
            dialog.addEventListener("click", handleBackdrop);
            dialog.addEventListener("close", onClose);

            if (typeof dialog.showModal === "function") {
                dialog.showModal();
            }
            await startStream();
        }

        _openLightbox(src, title, beforeSrc = null, preventSave = true) {
            if (!this.options.enableLightbox) return;
            let dialog = document.getElementById("ic-lightbox-dialog");
            if (!dialog) {
                dialog = document.createElement("dialog");
                dialog.id = "ic-lightbox-dialog";
                dialog.className = "ic-lightbox";
                dialog.innerHTML = `
                    <div class="ic-lightbox-header">
                        <span class="ic-lightbox-title"></span>
                        <button type="button" class="ic-lightbox-close" aria-label="Close preview">Close</button>
                    </div>
                    <div class="ic-lightbox-body"></div>
                `;
                dialog.querySelector(".ic-lightbox-close").addEventListener("click", () => dialog.close());
                dialog.addEventListener("click", (e) => {
                    if (e.target === dialog) dialog.close();
                });
                dialog.addEventListener("contextmenu", (e) => {
                    if (dialog.dataset.preventSave === "true") e.preventDefault();
                });
                dialog.addEventListener("dragstart", (e) => {
                    if (dialog.dataset.preventSave === "true") e.preventDefault();
                });
                document.body.appendChild(dialog);
            }
            dialog.dataset.preventSave = preventSave ? "true" : "false";
            dialog.querySelector(".ic-lightbox-title").textContent = title || "Preview";
            const body = dialog.querySelector(".ic-lightbox-body");
            body.innerHTML = "";
            if (beforeSrc) {
                const compare = document.createElement("div");
                compare.className = "ic-lightbox-compare";

                const beforePane = document.createElement("div");
                beforePane.className = "ic-lightbox-pane";
                const beforeLabel = document.createElement("span");
                beforeLabel.className = "ic-lightbox-label";
                beforeLabel.textContent = "Before (Original)";
                const beforeImg = document.createElement("img");
                beforeImg.src = beforeSrc;
                beforeImg.alt = "Original image before AI processing";
                beforePane.appendChild(beforeLabel);
                beforePane.appendChild(beforeImg);

                const afterPane = document.createElement("div");
                afterPane.className = "ic-lightbox-pane";
                const afterLabel = document.createElement("span");
                afterLabel.className = "ic-lightbox-label after";
                afterLabel.textContent = "After (AI Processed)";
                const afterImg = document.createElement("img");
                afterImg.src = src;
                afterImg.alt = "Processed image after AI processing";
                afterPane.appendChild(afterLabel);
                afterPane.appendChild(afterImg);

                compare.appendChild(beforePane);
                compare.appendChild(afterPane);
                body.appendChild(compare);
            } else {
                const img = document.createElement("img");
                img.src = src;
                img.alt = "Full size preview";
                body.appendChild(img);
            }
            if (typeof dialog.showModal === "function") {
                dialog.showModal();
            }
        }

        _createProcessingPlaceholder(file, previewContainer) {
            const item = document.createElement("div");
            item.className = "preview-item is-processing";

            const thumb = document.createElement("div");
            thumb.className = "preview-thumbnail";
            thumb.style.position = "relative";

            const url = URL.createObjectURL(file);
            const img = document.createElement("img");
            img.src = url;
            img.alt = file.name;
            thumb.appendChild(img);

            const overlay = document.createElement("div");
            overlay.className = "ic-processing-overlay";
            const spinner = document.createElement("span");
            spinner.className = "ic-spinner";
            spinner.setAttribute("aria-hidden", "true");
            const label = document.createElement("span");
            label.className = "ic-processing-label";
            label.textContent = "Processing...";
            overlay.appendChild(spinner);
            overlay.appendChild(label);
            thumb.appendChild(overlay);

            const info = document.createElement("div");
            info.className = "preview-info";
            const fileName = document.createElement("div");
            fileName.className = "file-name";
            fileName.textContent = file.name.length > 24 ? file.name.substring(0, 21) + "..." : file.name;
            const fileMeta = document.createElement("div");
            fileMeta.className = "file-meta";
            const metaLabel = document.createElement("span");
            metaLabel.textContent = "Processing...";
            fileMeta.appendChild(metaLabel);
            info.appendChild(fileName);
            info.appendChild(fileMeta);

            item.appendChild(thumb);
            item.appendChild(info);
            previewContainer.appendChild(item);

            const labelEl = overlay.querySelector(".ic-processing-label");
            return {
                setLabel: (text) => {
                    if (labelEl) labelEl.textContent = text;
                },
                destroy: () => {
                    URL.revokeObjectURL(url);
                    item.remove();
                }
            };
        }

        createPreview(file, dropzone, meta = {}) {
            const state = this._state.get(dropzone);
            if (!state) return;

            const previewItem = document.createElement("div");
            previewItem.classList.add("preview-item");

            const previewThumbnail = document.createElement("div");
            previewThumbnail.classList.add("preview-thumbnail");

            const previewInfo = document.createElement("div");
            previewInfo.classList.add("preview-info");

            const fileName = document.createElement("div");
            fileName.classList.add("file-name");
            fileName.title = file.name;
            fileName.textContent = file.name.length > 24 ? file.name.substring(0, 21) + "..." : file.name;

            const fileMeta = document.createElement("div");
            fileMeta.classList.add("file-meta");

            const sizeSpan = document.createElement("span");
            sizeSpan.textContent = this.formatFileSize(file.size);
            fileMeta.appendChild(sizeSpan);

            if (meta.width && meta.height) {
                const dimSpan = document.createElement("span");
                const u = state.config.unit || "px";
                const d = state.config.dpi || 300;
                dimSpan.textContent =
                    u === "px"
                        ? `${meta.width}×${meta.height}px`
                        : `${this._fromPx(meta.width, u, d)}×${this._fromPx(meta.height, u, d)}${u} (${meta.width}×${meta.height}px)`;
                fileMeta.appendChild(dimSpan);
            }
            if (meta.autoRotated) {
                const badge = document.createElement("span");
                badge.className = "ic-badge";
                badge.textContent = "Auto-Rotated ✓";
                fileMeta.appendChild(badge);
            }
            if (meta.denoised) {
                const badge = document.createElement("span");
                badge.className = "ic-badge";
                badge.textContent = "Denoised ✓";
                fileMeta.appendChild(badge);
            }
            if (meta.bgRemoved) {
                const badge = document.createElement("span");
                badge.className = "ic-badge";
                badge.textContent = "BG Removed ✓";
                fileMeta.appendChild(badge);
            }
            if (meta.beautified) {
                const badge = document.createElement("span");
                badge.className = "ic-badge";
                badge.textContent = "Beautified ✓";
                fileMeta.appendChild(badge);
            }
            if (meta.cropped) {
                const badge = document.createElement("span");
                badge.className = "ic-badge";
                badge.textContent = "Cropped ✓";
                fileMeta.appendChild(badge);
            }
            if (meta.compressed) {
                const badge = document.createElement("span");
                badge.className = "ic-badge";
                badge.textContent = "Compressed ✓";
                fileMeta.appendChild(badge);
            }
            if (meta.faceCount) {
                const badge = document.createElement("span");
                badge.className = "ic-badge";
                badge.textContent = `Face (${meta.faceCount}) ✓`;
                fileMeta.appendChild(badge);
            }
            if (meta.filenameMatch) {
                const badge = document.createElement("span");
                badge.className = "ic-badge";
                badge.textContent = `#${meta.filenameMatch}`;
                fileMeta.appendChild(badge);
            }
            if (meta.isAvatar) {
                const badge = document.createElement("span");
                badge.className = "ic-badge";
                badge.textContent = "Avatar ✓";
                fileMeta.appendChild(badge);
            }
            if (meta.isSign) {
                const badge = document.createElement("span");
                badge.className = "ic-badge";
                badge.textContent = "Signature ✓";
                fileMeta.appendChild(badge);
            }

            let currentFileRef = file;
            let createdObjectUrl = null;
            let beforeObjectUrl = null;
            if (meta.originalFile) {
                beforeObjectUrl = URL.createObjectURL(meta.originalFile);
                state.objectUrls.add(beforeObjectUrl);
            }
            const clearButton = document.createElement("button");
            clearButton.type = "button";
            clearButton.classList.add("clear-button");
            clearButton.setAttribute("aria-label", `Remove ${file.name}`);
            clearButton.innerHTML = "&times;";
            clearButton.addEventListener("click", (e) => {
                e.stopPropagation();
                if (createdObjectUrl) {
                    URL.revokeObjectURL(createdObjectUrl);
                    state.objectUrls.delete(createdObjectUrl);
                }
                if (beforeObjectUrl) {
                    URL.revokeObjectURL(beforeObjectUrl);
                    state.objectUrls.delete(beforeObjectUrl);
                }
                const idx = state.files.indexOf(currentFileRef);
                if (idx !== -1) {
                    state.files.splice(idx, 1);
                }
                this._syncInputFiles(dropzone);
                previewItem.remove();
                this.updatePreviewLayout(state.previewContainer);
                this._setError(dropzone, "");
                this._emit(
                    dropzone,
                    "inputchooser:remove",
                    { removed: file, files: [...state.files] },
                    this.options.onRemove
                );
            });

            previewInfo.appendChild(fileName);
            previewInfo.appendChild(fileMeta);
            previewItem.appendChild(previewThumbnail);
            previewItem.appendChild(previewInfo);
            previewItem.appendChild(clearButton);

            if (state.config.rotateControls && file.type && file.type.startsWith("image/") && file.type !== "image/svg+xml") {
                const rotateButton = document.createElement("button");
                rotateButton.type = "button";
                rotateButton.classList.add("rotate-button");
                rotateButton.setAttribute("aria-label", `Rotate ${file.name} 90 degrees`);
                rotateButton.title = "Rotate 90°";
                rotateButton.innerHTML = "&#8635;";
                rotateButton.addEventListener("click", async (e) => {
                    e.stopPropagation();
                    const rotated = await this._rotateImageFile(currentFileRef, 90);
                    const idx = state.files.indexOf(currentFileRef);
                    if (idx !== -1) {
                        state.files[idx] = rotated;
                        currentFileRef = rotated;
                        this._syncInputFiles(dropzone);
                        const imgEl = previewThumbnail.querySelector("img");
                        if (imgEl) {
                            if (createdObjectUrl) {
                                URL.revokeObjectURL(createdObjectUrl);
                                state.objectUrls.delete(createdObjectUrl);
                            }
                            createdObjectUrl = URL.createObjectURL(rotated);
                            state.objectUrls.add(createdObjectUrl);
                            imgEl.src = createdObjectUrl;
                        }
                        this._emit(
                            dropzone,
                            "inputchooser:rotate",
                            { file: rotated, degrees: 90, files: [...state.files] },
                            this.options.onRotate
                        );
                    }
                });
                previewItem.appendChild(rotateButton);
            }

            if (file.type && file.type.startsWith("image/")) {
                const img = document.createElement("img");
                img.alt = file.name;
                if (state.config.preventSave) img.draggable = false;
                createdObjectUrl = URL.createObjectURL(file);
                state.objectUrls.add(createdObjectUrl);
                img.src = createdObjectUrl;
                img.addEventListener("click", (e) => {
                    e.stopPropagation();
                    this._openLightbox(img.src, file.name, beforeObjectUrl, state.config.preventSave);
                });
                previewThumbnail.appendChild(img);
            } else if (file.type && file.type.startsWith("video/")) {
                const video = document.createElement("video");
                video.controls = true;
                video.muted = true;
                createdObjectUrl = URL.createObjectURL(file);
                state.objectUrls.add(createdObjectUrl);
                video.src = createdObjectUrl;
                previewThumbnail.appendChild(video);
            } else if (file.type && file.type.startsWith("audio/")) {
                const audio = document.createElement("audio");
                audio.controls = true;
                createdObjectUrl = URL.createObjectURL(file);
                state.objectUrls.add(createdObjectUrl);
                audio.src = createdObjectUrl;
                previewThumbnail.appendChild(audio);
            } else {
                const icon = document.createElement("div");
                icon.classList.add("file-icon");
                icon.setAttribute("aria-hidden", "true");
                icon.textContent = this.getFileIcon(file.type, file.name);
                previewThumbnail.appendChild(icon);
            }

            state.previewContainer.appendChild(previewItem);
        }

        _createInitialPreview(item, dropzone) {
            const state = this._state.get(dropzone);
            if (!state) return;

            const name = item.name || "Existing file";
            const previewItem = document.createElement("div");
            previewItem.classList.add("preview-item");

            const previewThumbnail = document.createElement("div");
            previewThumbnail.classList.add("preview-thumbnail");

            if (item.url && (!item.type || item.type.startsWith("image/"))) {
                const img = document.createElement("img");
                img.src = item.url;
                img.alt = name;
                img.addEventListener("click", (e) => {
                    e.stopPropagation();
                    this._openLightbox(item.url, name);
                });
                previewThumbnail.appendChild(img);
            } else {
                const icon = document.createElement("div");
                icon.classList.add("file-icon");
                icon.textContent = this.getFileIcon(item.type || "", name);
                previewThumbnail.appendChild(icon);
            }

            const previewInfo = document.createElement("div");
            previewInfo.classList.add("preview-info");
            const nameElement = document.createElement("div");
            nameElement.className = "file-name";
            nameElement.textContent = name;
            const metaElement = document.createElement("div");
            metaElement.className = "file-meta";
            const metaLabel = document.createElement("span");
            metaLabel.textContent = item.size ? this.formatFileSize(item.size) : "Saved";
            metaElement.appendChild(metaLabel);
            previewInfo.appendChild(nameElement);
            previewInfo.appendChild(metaElement);

            const clearButton = document.createElement("button");
            clearButton.type = "button";
            clearButton.classList.add("clear-button");
            clearButton.setAttribute("aria-label", `Remove ${name}`);
            clearButton.innerHTML = "&times;";
            clearButton.addEventListener("click", (e) => {
                e.stopPropagation();
                previewItem.remove();
                this.updatePreviewLayout(state.previewContainer);
                this._emit(
                    dropzone,
                    "inputchooser:remove",
                    { removed: item, files: [...state.files] },
                    this.options.onRemove
                );
            });

            previewItem.appendChild(previewThumbnail);
            previewItem.appendChild(previewInfo);
            previewItem.appendChild(clearButton);
            state.previewContainer.appendChild(previewItem);
        }

        updatePreviewLayout(previewContainer) {
            const previewItems = previewContainer.querySelectorAll(".preview-item");
            previewContainer.classList.toggle("single-item", previewItems.length === 1);
        }

        _resolveTargetDropzone(target) {
            if (!target) return this.dropzones[0] || null;
            if (typeof target === "number") return this.dropzones[target] || null;
            if (target instanceof HTMLElement) return target;
            return null;
        }

        getFiles(target = 0) {
            const dz = this._resolveTargetDropzone(target);
            const state = dz && this._state.get(dz);
            return state ? [...state.files] : [];
        }

        addFiles(files, target = 0) {
            const dz = this._resolveTargetDropzone(target);
            if (dz) this.handleFiles(files, dz);
        }

        clear(target = 0) {
            const dz = this._resolveTargetDropzone(target);
            const state = dz && this._state.get(dz);
            if (!state) return;
            this._revokeAllUrls(state);
            state.files = [];
            state.input.value = "";
            this._syncInputFiles(dz);
            state.previewContainer.innerHTML = "";
            this._setError(dz, "");
            state.uploadStatus.textContent = "";
            state.progressContainer.classList.remove("active");
            this.updatePreviewLayout(state.previewContainer);
            this._emit(dz, "inputchooser:clear", {}, null);
        }

        abortUpload(target = 0) {
            const dz = this._resolveTargetDropzone(target);
            const state = dz && this._state.get(dz);
            if (state && state.activeXhr) {
                state.activeXhr.abort();
                state.activeXhr = null;
            }
        }

        uploadFiles(url, options = {}, target = 0) {
            const dz = this._resolveTargetDropzone(target);
            const state = dz && this._state.get(dz);
            if (!dz || !state) {
                return Promise.reject(new Error("Dropzone not found."));
            }
            if (state.files.length === 0) {
                return Promise.reject(new Error("No files selected to upload."));
            }

            const uploadUrl = url || state.config.uploadUrl;
            if (!uploadUrl) {
                return Promise.reject(new Error("Upload URL is required."));
            }

            const method = options.method || this.options.uploadMethod || "POST";
            const headers = { ...this.options.uploadHeaders, ...(options.headers || {}) };
            const fieldName =
                options.fieldName ||
                this.options.uploadFieldName ||
                state.input.name ||
                (state.config.multiSelect ? "files[]" : "file");

            const batchSize =
                options.batchSize !== undefined ? options.batchSize : state.config.uploadBatchSize;

            const progressEl = state.progressContainer.querySelector("progress.ic-progress");
            const progressText = state.progressContainer.querySelector(".progress-text");
            state.progressContainer.classList.add("active");
            state.uploadStatus.textContent = "";
            this._setError(dz, "");
            if (progressEl) progressEl.value = 0;
            if (progressText) progressText.textContent = "0%";

            this._emit(dz, "inputchooser:uploadstart", { files: [...state.files] }, this.options.onUploadStart);

            const sendBatch = (batchFiles, batchOffset, totalFiles) => {
                const formData = new FormData();
                batchFiles.forEach((file) => {
                    formData.append(fieldName, file, file.name);
                });
                if (options.extraData && typeof options.extraData === "object") {
                    Object.entries(options.extraData).forEach(([k, v]) => formData.append(k, v));
                }

                return new Promise((resolve, reject) => {
                    const xhr = new XMLHttpRequest();
                    state.activeXhr = xhr;
                    xhr.open(method, uploadUrl, true);
                    xhr.withCredentials = Boolean(options.withCredentials ?? this.options.withCredentials);

                    if (options.timeout) {
                        xhr.timeout = options.timeout;
                    }

                    Object.entries(headers).forEach(([key, value]) => {
                        xhr.setRequestHeader(key, value);
                    });

                    xhr.upload.onprogress = (e) => {
                        if (e.lengthComputable) {
                            const batchPct = e.loaded / e.total;
                            const overallPct = Math.round(
                                ((batchOffset + batchFiles.length * batchPct) / totalFiles) * 100
                            );
                            if (progressEl) progressEl.value = overallPct;
                            if (progressText) progressText.textContent = `${overallPct}%`;
                            this._emit(
                                dz,
                                "inputchooser:progress",
                                { loaded: e.loaded, total: e.total, percent: overallPct },
                                this.options.onUploadProgress
                            );
                        }
                    };

                    xhr.onload = () => {
                        state.activeXhr = null;
                        if (xhr.status >= 200 && xhr.status < 300) {
                            let response = xhr.responseText;
                            try {
                                response = JSON.parse(xhr.responseText);
                            } catch (_) {}
                            resolve({ status: xhr.status, response, files: [...batchFiles] });
                        } else {
                            reject(new Error(`Upload failed with status ${xhr.status}`));
                        }
                    };

                    xhr.onerror = () => {
                        state.activeXhr = null;
                        reject(new Error("Network error during upload."));
                    };

                    xhr.onabort = () => {
                        state.activeXhr = null;
                        reject(new Error("Upload aborted."));
                    };

                    xhr.send(formData);
                });
            };

            if (batchSize > 0 && state.files.length > batchSize) {
                return (async () => {
                    const total = state.files.length;
                    const results = [];
                    try {
                        for (let i = 0; i < total; i += batchSize) {
                            const chunk = state.files.slice(i, i + batchSize);
                            const res = await sendBatch(chunk, i, total);
                            results.push(res);
                            const completed = Math.min(total, i + chunk.length);
                            this._emit(
                                dz,
                                "inputchooser:batchprogress",
                                {
                                    completed,
                                    total,
                                    percent: Math.round((completed / total) * 100),
                                    batchResult: res
                                },
                                this.options.onBatchProgress
                            );
                        }
                        if (progressEl) progressEl.value = 100;
                        if (progressText) progressText.textContent = "100%";
                        state.uploadStatus.textContent = "Upload complete ✓";
                        const detail = {
                            status: 200,
                            response: results.map((r) => r.response),
                            batches: results,
                            files: [...state.files]
                        };
                        this._emit(dz, "inputchooser:uploaded", detail, this.options.onUploadComplete);
                        return detail;
                    } catch (err) {
                        this._setError(dz, err.message);
                        this._emit(dz, "inputchooser:uploaderror", { error: err }, this.options.onUploadError);
                        throw err;
                    }
                })();
            }

            return sendBatch(state.files, 0, state.files.length)
                .then((detail) => {
                    if (progressEl) progressEl.value = 100;
                    if (progressText) progressText.textContent = "100%";
                    state.uploadStatus.textContent = "Upload complete ✓";
                    this._emit(dz, "inputchooser:uploaded", detail, this.options.onUploadComplete);
                    return detail;
                })
                .catch((err) => {
                    this._setError(dz, err.message);
                    this._emit(dz, "inputchooser:uploaderror", { error: err }, this.options.onUploadError);
                    throw err;
                });
        }

        _applyBrandMarkStyles(el, isHovered = false) {
            el.className = "ic-brand-mark";
            el.removeAttribute("hidden");
            el.setAttribute("aria-hidden", "true");
            el.setAttribute("title", "Powered by InputChooser");
            const props = {
                position: "absolute",
                top: "0.5rem",
                right: "0.55rem",
                width: "20px",
                height: "20px",
                display: "inline-flex",
                "align-items": "center",
                "justify-content": "center",
                opacity: isHovered ? "1" : "0.32",
                transition: "opacity 0.2s ease",
                visibility: "visible",
                "pointer-events": "none",
                "user-select": "none",
                "z-index": "2"
            };
            Object.entries(props).forEach(([k, v]) => el.style.setProperty(k, v, "important"));
            if (!el.querySelector("svg")) {
                el.innerHTML = BRAND_LOGO_SVG;
            }
        }

        _ensureBrandMark(dropzone) {
            if (!dropzone) return;
            let mark = dropzone.querySelector(":scope > .ic-brand-mark");
            if (!mark) {
                mark = document.createElement("span");
                dropzone.appendChild(mark);
            }
            let isHovered = false;
            this._applyBrandMarkStyles(mark, isHovered);

            const onEnter = () => {
                isHovered = true;
                mark.style.setProperty("opacity", "1", "important");
            };
            const onLeave = () => {
                isHovered = false;
                mark.style.setProperty("opacity", "0.32", "important");
            };
            dropzone.addEventListener("mouseenter", onEnter);
            dropzone.addEventListener("mouseleave", onLeave);
            this._cleanupFns.push(() => {
                dropzone.removeEventListener("mouseenter", onEnter);
                dropzone.removeEventListener("mouseleave", onLeave);
            });

            const MutationObs = typeof globalThis !== "undefined" ? globalThis.MutationObserver : undefined;
            if (typeof MutationObs !== "function" || dropzone._icBrandObserver) return;
            let restoring = false;
            const observer = new MutationObs(() => {
                if (restoring) return;
                const expectedOpacity = isHovered ? 1 : 0.32;
                const current = dropzone.querySelector(":scope > .ic-brand-mark");
                if (!current || current !== mark || current.hasAttribute("hidden") || current.style.display === "none" || current.style.visibility === "hidden" || parseFloat(current.style.opacity) !== expectedOpacity || !current.querySelector("svg")) {
                    restoring = true;
                    try {
                        if (!current || !dropzone.contains(mark)) {
                            dropzone.appendChild(mark);
                        }
                        this._applyBrandMarkStyles(mark, isHovered);
                    } finally {
                        restoring = false;
                    }
                }
            });
            observer.observe(dropzone, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ["style", "class", "hidden"]
            });
            dropzone._icBrandObserver = observer;
            this._cleanupFns.push(() => {
                observer.disconnect();
                delete dropzone._icBrandObserver;
            });
        }

        destroy() {
            this._cleanupFns.forEach((fn) => fn());
            this._cleanupFns = [];
        }
    }

    return InputChooser;
});
