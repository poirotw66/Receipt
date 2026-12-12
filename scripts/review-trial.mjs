import { readFileSync, statSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { unzipSync, strFromU8 } from "fflate";
import sharp from "sharp";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
const trials=JSON.parse(readFileSync(new URL("../src/data/kitchen-trials.json",import.meta.url),"utf8"));
const covers = new URL("../public/images/recipes/", import.meta.url);
const coverHashes = new Set(readdirSync(covers).filter(name=>name.endsWith(".webp"))
  .map(name=>createHash("sha256").update(readFileSync(new URL(name,covers))).digest("hex")));
export async function review(zip) {
  const files=unzipSync(zip,{filter:f=>{
    assert(f.compression===0 && f.originalSize<=12*1024*1024,"只接受網站產生的未壓縮原照包");
    return true;
  }});
  assert.equal(Object.keys(files).length,4);
  const {slug,date,version,hashes,review,publicationConsent}=JSON.parse(strFromU8(files["review.json"]));
  assert.equal(review,"pending");
  assert.equal(publicationConsent,false);
  assert(Object.hasOwn(trials,slug));
  const today=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Taipei"}).format(new Date());
  for(const value of [date,version]) assert(/^\d{4}-\d\d-\d\d$/.test(value) && value<=today && new Date(value).toISOString().slice(0,10)===value);
  const notes=strFromU8(files["notes.txt"]);
  assert(notes.includes("/recipes/"+slug+"/") && notes.includes(trials[slug][0]) && notes.includes("試做日期　"+date) && notes.includes("食譜版本 "+version));
  for(const name of ["鍋具、內徑與火力","實際份數與成品重量","備料時間","步驟 1 耗時與變動","總耗時（含等待）","觀察結果、口感與遇到的問題","這次如何調整、下次想改什麼"]){
    assert(notes.split(/\r?\n/).some(line=>line.startsWith(name+"　") && line.slice(name.length).trim()),"缺少紀錄 "+name);
  }
  assert(hashes[0]!==hashes[1],"過程和成品原照重複");
  const images=[];
  for(const [i,stage] of ["process","finished"].entries()){
    const key=Object.keys(files).find(k=>k.startsWith(stage+"."));
    assert(key);
    const bytes=files[key];
    assert.equal(createHash("sha256").update(bytes).digest("hex"),hashes[i],"原照與紀錄不符");
    assert(!coverHashes.has(hashes[i]),"本站料理示意圖不能充當試做原照");
    const meta=await sharp(bytes).metadata();
    assert(["jpeg","png","webp"].includes(meta.format) && key===stage+"."+meta.format);
    images.push({stage,width:meta.width,height:meta.height,hasMetadata:!!(meta.exif||meta.xmp||meta.iptc)});
  }
  return {slug,date,version,images,publicationConsent:false,status:"待人工確認原創性、照片內容、各步實秤與耗時、刊登同意、移除個資。不可直接刊登。"};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const file=process.argv[2];
  assert(file && statSync(file).size<26*1024*1024,"請提供本機試做 ZIP");
  console.log(await review(readFileSync(file)));
}
