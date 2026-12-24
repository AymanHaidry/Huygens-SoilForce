import {readFileSync,existsSync} from "node:fs";
import assert from "node:assert/strict";
const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
for(const file of ["web/app.mjs","web/cloud.mjs","web/config.example.js"])assert.ok(existsSync(new URL("../"+file,import.meta.url)),file+" exists");
for(const id of ["world","weather","pause","speed","reset","cloudTitle","cloudStatus","vialCapture","vialGallery","companionCreate","companionRevoke","historyChart"])assert.ok(html.includes('id="'+id+'"'),"missing UI id: "+id);
assert.ok(html.includes('src="./web/app.mjs"'));
assert.ok(html.includes('src="./web/cloud.mjs"'));
assert.ok(!html.includes("nanofossil_refined"));
console.log("Nanofossil page structure checks passed.");
