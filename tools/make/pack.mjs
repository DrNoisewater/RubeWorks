// Turns the lists from grow.mjs into web/js/recipes.js: node tools/make/pack.mjs <files>
import fs from 'fs'; const f=process.argv.slice(2), L=[...new Set(f.flatMap(p=>fs.readFileSync(p,'utf8').trim().split('\n')))].map(JSON.parse);
const s=L.map(c=>c.map((v,i)=>(i===c.length-1?v-3000:v).toString(36).padStart(2,'0')).join(''));
fs.writeFileSync('web/js/recipes.js','// Grown and tested offline: two base-36 digits per module. invent.js turns each line back into a machine.\nexport const RECIPES = `'+s.join('\n')+'`.split(\'\\n\');\n'); console.log(s.length);
