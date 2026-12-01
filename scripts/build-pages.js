"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const outputDirectory = path.join(root, "dist");
const publicFiles = ["index.html", "style.css", "script.js", "logo.svg", "_headers"];
const headers = [
    "/*",
    "  X-Content-Type-Options: nosniff",
    "  Referrer-Policy: strict-origin-when-cross-origin",
    "  X-Frame-Options: DENY",
    "  Permissions-Policy: camera=(), microphone=(), geolocation=()",
    "  Strict-Transport-Security: max-age=31536000",
    "  Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'none'; form-action 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
    ""
].join("\n");

if (fs.existsSync(outputDirectory)) {
    if (!fs.lstatSync(outputDirectory).isDirectory()) {
        throw new Error("The Pages output path exists and is not a directory.");
    }

    fs.readdirSync(outputDirectory).forEach(function (name) {
        const entryPath = path.join(outputDirectory, name);
        if (!publicFiles.includes(name) || !fs.lstatSync(entryPath).isFile()) {
            throw new Error("Refusing to overwrite unexpected content in the Pages output directory.");
        }
    });
} else {
    fs.mkdirSync(outputDirectory);
}

["index.html", "style.css", "script.js", "logo.svg"].forEach(function (name) {
    fs.copyFileSync(path.join(root, name), path.join(outputDirectory, name));
});
fs.writeFileSync(path.join(outputDirectory, "_headers"), headers);

console.log("Cloudflare Pages files built in dist/.");
