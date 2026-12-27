// Dernière étape de `npm run build` : écrit le contenu de la page dans
// dist/index.html, pour qu'il soit lisible et affiché avant tout JavaScript.
import { readFile, rm, writeFile } from "node:fs/promises";

const page = new URL("../dist/index.html", import.meta.url);
const bundle = new URL("../node_modules/.cache/prerender/", import.meta.url);

const { render, structuredData } = await import(new URL("entry-server.js", bundle));
const content = render();
if (!content.includes("<h1")) throw new Error("Pré-rendu : la page générée est vide.");

let html = await readFile(page, "utf8");
const replace = (pattern, value) => {
  if (!pattern.test(html)) throw new Error(`Pré-rendu : ${pattern} introuvable dans index.html.`);
  html = html.replace(pattern, () => value);
};

// La feuille de style est petite : intégrée à la page, elle évite un aller-retour.
const stylesheet = /<link rel="stylesheet"[^>]*href="\/([^"]+\.css)"[^>]*>/;
const [, cssPath] = html.match(stylesheet) ?? [];
if (cssPath) {
  const css = await readFile(new URL(`../dist/${cssPath}`, import.meta.url), "utf8");
  replace(stylesheet, `<style>${css.trim()}</style>`);
}
replace(/<div id="root"><\/div>/, `<div id="root">${content}</div>`);

// Fiche de l'activité pour les moteurs de recherche, tirée de content.js.
const json = JSON.stringify(structuredData).replace(/</g, "\\u003c");
replace(/<\/head>/, `<script type="application/ld+json">${json}</script></head>`);

await writeFile(page, html);
await rm(bundle, { recursive: true });
console.log(`✓ page pré-rendue (${Math.round(html.length / 1024)} Ko)`);
