// Copie le site statique (../site : pages, css, js, img) dans public/, servi tel quel par Next.
import fs from "node:fs";

const site = new URL("../../site/", import.meta.url);
const pub = new URL("../public/", import.meta.url);
if (!fs.existsSync(new URL("index.html", site))) { console.log("../site absent : public/ conservé"); process.exit(0); }
fs.cpSync(site, pub, { recursive: true });
console.log("site copié dans public/");
