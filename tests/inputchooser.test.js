"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const InputChooser = require("../InputChooser.js");

describe("InputChooser Unit Tests", () => {
    const proto = InputChooser.prototype;

    it("exports InputChooser constructor", () => {
        assert.equal(typeof InputChooser, "function");
    });

    it("parses size expressions safely without eval", () => {
        assert.equal(proto._parseSizeExpression("100*10+24"), 1024);
        assert.equal(proto._parseSizeExpression("200"), 200);
        assert.equal(proto._parseSizeExpression("1.5mb"), 1536);
        assert.equal(proto._parseSizeExpression("500kb"), 500);
        assert.equal(proto._parseSizeExpression("(50+50)*2"), 200);
        assert.equal(proto._parseSizeExpression("alert(1)"), null);
        assert.equal(proto._parseSizeExpression(""), null);
    });

    it("converts px, mm, and cm units accurately at 300 DPI", () => {
        assert.equal(proto._toPx(100, "px", 300), 100);
        assert.equal(proto._toPx(35, "mm", 300), 413);
        assert.equal(proto._toPx(45, "mm", 300), 531);
        assert.equal(proto._toPx(3.5, "cm", 300), 413);
        assert.equal(proto._toPx(4.5, "cm", 300), 531);

        assert.equal(proto._fromPx(413, "mm", 300), 35);
        assert.equal(proto._formatDim(413, "mm", 300), "35mm (413px)");
        assert.equal(proto._formatDim(413, "px", 300), "413px");
    });

    it("parses aspect ratios", () => {
        assert.equal(proto._parseAspectRatio("1:1"), 1);
        assert.ok(Math.abs(proto._parseAspectRatio("16:9") - 16 / 9) < 0.001);
        assert.equal(proto._parseAspectRatio("1.5"), 1.5);
        assert.equal(proto._parseAspectRatio("0:0"), null);
        assert.equal(proto._parseAspectRatio(""), null);
    });

    it("resolves auto-crop presets and validates custom dimensions", () => {
        assert.deepEqual(proto._resolveCropSpec({ autoCrop: "passport" }), {
            width: 413,
            height: 531,
            mode: "cover"
        });
        assert.deepEqual(proto._resolveCropSpec({ autoCrop: "signature" }), {
            width: 600,
            height: 200,
            mode: "contain-trim"
        });
        assert.deepEqual(proto._resolveCropSpec({ autoCrop: "ticket" }), {
            width: 1200,
            height: 600,
            mode: "cover"
        });
        assert.deepEqual(
            proto._resolveCropSpec({ autoCrop: "custom", cropWidth: 300, cropHeight: 250 }),
            { width: 300, height: 250, mode: "cover" }
        );
        assert.throws(() => proto._resolveCropSpec({ autoCrop: "custom", cropWidth: null, cropHeight: 200 }));
        assert.throws(() => proto._resolveCropSpec({ autoCrop: "unknown" }));
    });

    it("builds accept string for MIME types, bare extensions, and custom extensions", () => {
        const accept = proto._buildAcceptString(["image/*", "png", ".pdf"], ["psd", ".ai"]);
        assert.ok(accept.includes("image/*"));
        assert.ok(accept.includes(".png"));
        assert.ok(accept.includes("image/png"));
        assert.ok(accept.includes(".pdf"));
        assert.ok(accept.includes(".psd"));
        assert.ok(accept.includes(".ai"));
    });

    it("formats file sizes and returns icons", () => {
        assert.equal(proto.formatFileSize(0), "0 Bytes");
        assert.equal(proto.formatFileSize(1024), "1 KB");
        assert.equal(proto.formatFileSize(1048576), "1 MB");
        assert.equal(proto.getFileIcon("application/pdf", "doc.pdf"), "📄");
        assert.equal(proto.getFileIcon("", "design.psd"), "🎨");
    });
});
