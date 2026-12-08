// Lipește JavaScript-ul și CSS-ul din dist/ în docs/index.html, ca aplicația să fie
// un singur fișier: se deschide cu dublu-clic (fără server) și se publică pe GitHub Pages.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
let html = readFileSync(path.join(dist, "index.html"), "utf8");

const jsTag = html.match(/<script type="module" crossorigin src="\.\/(assets\/[^"]+\.js)"><\/script>/);
const cssTag = html.match(/<link rel="stylesheet" crossorigin href="\.\/(assets\/[^"]+\.css)">/);
if (!jsTag || !cssTag) throw new Error("Nu găsesc fișierele .js/.css în dist/index.html");

const js = readFileSync(path.join(dist, jsTag[1]), "utf8");
const css = readFileSync(path.join(dist, cssTag[1]), "utf8");
if (/<\/script/i.test(js) || /<\/style/i.test(css)) throw new Error("Conținut care nu poate fi lipit în HTML");

html = html.replace(cssTag[0], () => `<style>${css}</style>`);
html = html.replace(jsTag[0], () => "");
html = html.replace("</body>", () => `  <script type="module">${js}</script>\n  </body>`);

mkdirSync(path.join(root, "docs"), { recursive: true });
writeFileSync(path.join(root, "docs", "index.html"), html);
console.log(`docs/index.html: ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
