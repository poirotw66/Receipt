import assert from "node:assert/strict";
import {readFileSync,mkdtempSync,writeFileSync,unlinkSync,rmdirSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {strToU8,zipSync} from "fflate";
import {createHash} from "node:crypto";
import {metrics,searchReport} from "./growth.mjs";
import {review} from "./review-trial.mjs";

const dates={site:"https://recipe.bloss0m.com/",start:"2026-12-01",end:"2026-12-07"};
assert.equal(metrics(dates).ads,null);
const sample={...dates,ga4:{views:20,suggestionViewSessions:10,suggestionClickSessions:2,cookSessions:0,completedCookSessions:0},
  ads:{currency:"TWD",pageViews:100,earnings:2}};
assert.equal(metrics(sample).ga4.recommendationSessionRate,.2);
assert.equal(metrics(sample).ga4.cookingSessionRate,null);
assert.equal(metrics(sample).ads.pageRPM,20);
assert.equal(metrics({...sample,ads:{...sample.ads,pageViews:0}}).ads.pageRPM,null);
assert.throws(()=>metrics({...sample,ga4:{suggestionViewSessions:1,suggestionClickSessions:2}}));
assert.throws(()=>metrics({...sample,site:"https://example.com"}));
const dir=mkdtempSync(join(tmpdir(),"bloom-report-"));
const file=join(dir,"https___recipe.bloss0m.com_-Coverage-2026-12-10.zip");
try {
  assert.equal(searchReport(dir).index,null);
  writeFileSync(file,zipSync({"圖表.csv":strToU8("日期,未建立索引,已建立索引,曝光\n2026-12-01,10,0,0\n2026-12-08,9,1,1")}));
  assert.equal(searchReport(dir).index.change7d,1);
  assert.equal(searchReport(dir).search28d,null);
} finally { unlinkSync(file);rmdirSync(dir); }

// Synthetic fixtures stay in memory and cannot count as real kitchen tests.
const slug="bento-stir-fried-cabbage";
const images=["og-default.jpg","site-icon-512.png"].map(s=>readFileSync("public/images/"+s));
const hashes=images.map(image=>createHash("sha256").update(image).digest("hex"));
const data={slug,date:"2026-12-12",version:"2026-12-12",hashes,review:"pending",publicationConsent:false};
const notes=["/recipes/"+slug+"/","厚梗需要另外加水嗎？","試做日期　2026-12-12","食譜版本 2026-12-12",
  ...["鍋具、內徑與火力","實際份數與成品重量","備料時間","步驟 1 耗時與變動","總耗時（含等待）","觀察結果、口感與遇到的問題","這次如何調整、下次想改什麼"].map(x=>x+"　test")];
const pack=(info,lines=notes)=>zipSync({"review.json":strToU8(JSON.stringify(info)),"notes.txt":strToU8(lines.join("\n")),
  "process.jpeg":new Uint8Array(images[0]),"finished.png":new Uint8Array(images[1])},{level:0});
assert.equal((await review(pack(data))).publicationConsent,false);
await assert.rejects(review(pack({...data,hashes:[hashes[0],hashes[0]]})));
await assert.rejects(review(pack({...data,hashes:hashes.slice().reverse()})));
await assert.rejects(review(pack(data,notes.slice(0,-1))));
await assert.rejects(review(pack({...data,publicationConsent:true})));
images[0]=readFileSync("public/images/recipes/"+slug+".webp");
hashes[0]=createHash("sha256").update(images[0]).digest("hex");
await assert.rejects(review(pack(data)),/示意圖/);
console.log("Search imports, session rates, ad RPM and private kitchen archive checks passed.");
