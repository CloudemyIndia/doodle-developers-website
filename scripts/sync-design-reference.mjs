import { readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const distRoot = join(projectRoot, "dist");
const referencePath = join(projectRoot, "docs/design-ref/Doodle_Developers.html");
let html = await readFile(join(distRoot, "index.html"), "utf8");

const fontSnapshot = await readFile(join(projectRoot, "docs/previews/Doodle_Developers_Astro_Standalone.html"), "utf8");
const embeddedFonts = [...fontSnapshot.matchAll(/@font-face\s*\{[^}]+\}/g)]
  .map(([rule]) => rule)
  .join("");
if (!embeddedFonts) {
  throw new Error("Expected embedded Geist font faces in the existing design reference.");
}

html = html.replace(
  /<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com"><link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin><link href="https:\/\/fonts\.googleapis\.com\/css2\?family=Geist[^>]+>/,
  `<style>${embeddedFonts}</style>`,
);

const stylesheetLink = html.match(/<link rel="stylesheet" href="(\/_astro\/[^\"]+\.css)">/);
if (!stylesheetLink) throw new Error("Could not find the compiled Astro stylesheet.");
const stylesheet = await readFile(join(distRoot, stylesheetLink[1].slice(1)), "utf8");
html = html.replace(stylesheetLink[0], `<style>${stylesheet}</style>`);

for (const [, assetPath] of html.matchAll(/(?:src|href)="(\/(?:images\/[^\"]+|favicon\.svg))"/g)) {
  const file = await readFile(join(distRoot, assetPath.slice(1)));
  const type = assetPath.endsWith(".svg")
    ? "image/svg+xml"
    : assetPath.endsWith(".jpg")
      ? "image/jpeg"
      : "image/webp";
  html = html.replaceAll(`="${assetPath}"`, `="data:${type};base64,${file.toString("base64")}"`);
}

html = html.replaceAll('href="/"', 'href="#top"');
html = html.replaceAll('href="/services/"', 'href="https://doodledevelopers.com/services/"');
html = html.replaceAll('href="/services/#', 'href="https://doodledevelopers.com/services/#');
const entryTag = html.match(/<script type="module" src="(\/_astro\/[^\"]+)"><\/script>/);
if (!entryTag) throw new Error("Could not find the order journey entry module in the Astro build.");
const entry = await readFile(join(distRoot, entryTag[1].slice(1)), "utf8");
const rendererName = entry.match(/order-journey\.[\w-]+\.js/)?.[0];
if (!rendererName) throw new Error("Could not find the bundled order journey renderer.");
const renderer = await readFile(join(distRoot, "_astro", rendererName), "utf8");
const encodedRenderer = Buffer.from(renderer).toString("base64");
html = html.replace(entryTag[0], `<script type="module">
    const root = document.querySelector("[data-order-journey]");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (root) {
      const start = async () => {
        try {
          const binary = atob(document.getElementById("order-journey-source").textContent.trim());
          const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
          const moduleUrl = URL.createObjectURL(new Blob([bytes], { type: "text/javascript" }));
          const { mountOrderJourney } = await import(moduleUrl);
          URL.revokeObjectURL(moduleUrl);
          mountOrderJourney(root, motion);
        } catch (error) {
          console.warn("The order journey could not start.", error);
        }
      };
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) { observer.disconnect(); start(); }
      }, { rootMargin: "550px 0px" });
      observer.observe(root);
    }
  </script><script type="text/plain" id="order-journey-source">${encodedRenderer}</script>`);

html = html.replace("<title>Doodle Developers | Digital Product Engineering</title>", "<title>Doodle Developers — Homepage design reference</title>");
html = html.replace("<!DOCTYPE html>", "<!doctype html>");
html = html.replace("</body>", "<!-- Snapshot generated from the Astro homepage. Refresh with npm run build && node scripts/sync-design-reference.mjs. -->\n</body>");
await writeFile(referencePath, html);
console.log(`Updated ${referencePath} (${Buffer.byteLength(html).toLocaleString()} bytes).`);
