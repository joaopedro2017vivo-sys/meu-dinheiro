// Junta src/ num único HTML. Gera:
//   dist/index.html -> demonstração (GitHub Pages, dados fictícios no navegador)
//   dist/app.html   -> versão publicada no Claude (dados na nuvem da conta)
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = (p) => readFileSync(join(raiz, "src", p), "utf8");
const js = readdirSync(join(raiz, "src/js")).filter((f) => f.endsWith(".js")).sort()
  .map((f) => `/* ===== ${f} ===== */\n` + src("js/" + f)).join("\n");
const css = src("styles.css");
const html = src("index.html");
mkdirSync(join(raiz, "dist"), { recursive: true });
for (const [arq, demo] of [["index.html", true], ["app.html", false]]) {
  const out = html.replace("/*@@CSS@@*/", () => css).replace("/*@@JS@@*/", () => js).replace("/*@@DEMO@@*/false", String(demo));
  writeFileSync(join(raiz, "dist", arq), out);
  console.log(`dist/${arq}: ${(out.length / 1024).toFixed(1)} KB`);
}
