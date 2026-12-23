// Copies the libraries and fonts the game uses into web/vendor, so it needs no internet and no build step.
// Run `npm run vendor` after changing a version in package.json, then commit what changed.
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..'), nm = path.join(root, 'node_modules'), out = path.join(root, 'web/vendor');
fs.rmSync(out, { recursive: true, force: true });
const copy = (from, to) => { const t = path.join(out, to); fs.mkdirSync(path.dirname(t), { recursive: true }); fs.copyFileSync(path.join(nm, from), t); };
copy('three/build/three.module.min.js', 'three/three.module.min.js'); copy('three/LICENSE', 'three/LICENSE');
for (const f of ['geometries/RoundedBoxGeometry.js', 'utils/BufferGeometryUtils.js']) copy('three/examples/jsm/' + f, 'three/addons/' + f);
fs.mkdirSync(path.join(out, 'planck'), { recursive: true });
fs.writeFileSync(path.join(out, 'planck/planck.mjs'), fs.readFileSync(path.join(nm, 'planck/dist/planck.mjs'), 'utf8').replace(/\n?\/\/# sourceMappingURL=.*\s*$/, '\n'));
for (const f of ['LICENSE.txt', 'LICENSE', 'LICENSE.md']) if (fs.existsSync(path.join(nm, 'planck', f))) { copy('planck/' + f, 'planck/LICENSE'); break; }
let css = '/* Made by tools/vendor.mjs */\n';
for (const [pkg, name, weights] of [['figtree', 'Figtree', [400, 500, 600, 700]], ['zilla-slab', 'Zilla Slab', [500, 600, 700]], ['montserrat', 'Montserrat', [700, 800]]]) {
  copy(`@fontsource/${pkg}/LICENSE`, `fonts/${pkg}-LICENSE.txt`);
  for (const w of weights) for (const [set, range] of [['latin-ext', 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'], ['latin', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD']]) {
    const f = `${pkg}-${set}-${w}-normal.woff2`; copy(`@fontsource/${pkg}/files/${f}`, 'fonts/' + f);
    css += `@font-face{font-family:"${name}";font-style:normal;font-weight:${w};font-display:swap;src:url(${f}) format("woff2");unicode-range:${range}}\n`;
  }
}
fs.writeFileSync(path.join(out, 'fonts/fonts.css'), css);
const size = d => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0); console.log('web/vendor', (size(out) / 1024).toFixed(0) + ' KB');
