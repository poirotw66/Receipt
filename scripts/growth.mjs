import { readFileSync, readdirSync, existsSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { unzipSync, strFromU8 } from "fflate";
const day = value => {
  assert(/^\d{4}-\d\d-\d\d$/.test(value) && new Date(value).toISOString().slice(0,10)===value, "日期格式錯誤");
  return Date.parse(value)/86400000;
};
const count = value => { assert(Number.isSafeInteger(value) && value>=0, "數量必須是非負整數"); return value; };
const number = val => {
  if (val == null || !val.trim()) return null;
  assert(/^\d+$/.test(val),"無法辨認數量");
  return count(Number(val));
};
function chart(file, headers) {
  const files=unzipSync(readFileSync(file),{filter:f=>/(圖表|Chart)\.csv$/i.test(f.name) && f.originalSize < 2000000});
  const values=Object.values(files);
  assert.equal(values.length,1,"匯出檔需包含單一日期圖表");
  const lines=strFromU8(values[0]).replace(/^\uFEFF/,"").trim().split(/\r?\n/);
  const parse=line=>line.split(",").map(s=>s.replace(/^"|"$/g,""));
  const fields=parse(lines.shift()).slice(0,3).join(",");
  assert(headers.includes(fields),"不支援的匯出欄位 "+fields);
  const rows=lines.map(line=>{
    const [date,a,b]=parse(line);
    day(date);
    return {date,a:number(a),b:number(b)};
  });
  for(let i=1;i<rows.length;i++) assert(day(rows[i].date)>day(rows[i-1].date),"日期重複或未排序");
  return rows;
}
export function searchReport(dir) {
  const names=readdirSync(dir);
  const load=(kind,headers)=>{
    const prefix="https___recipe.bloss0m.com_-"+kind+"-";
    const files=names.filter(n=>n.startsWith(prefix) && /^\d{4}-\d\d-\d\d\.zip$/.test(n.slice(prefix.length)));
    assert(files.length<=1,"每次匯出請獨立放一個日期目錄");
    return files.length ? chart(join(dir,files[0]),headers) : [];
  };
  const coverage=load("Coverage",["日期,未建立索引,已建立索引","Date,Not indexed,Indexed"]);
  const performance=load("Performance-on-Search",["日期,點擊,曝光","Date,Clicks,Impressions"]);
  const latest=coverage.filter(r=>r.b!==null).at(-1);
  const before=latest && coverage.find(r=>day(latest.date)-day(r.date)===7);
  const last=performance.slice(-28);
  const complete=last.length===28 && day(last.at(-1).date)-day(last[0].date)===27 && last.every(r=>r.a!==null && r.b!==null);
  return {
    index:latest ? {date:latest.date,indexed:latest.b,notIndexed:latest.a,change7d:before?.b==null?null:latest.b-before.b}:null,
    search28d:complete ? {from:last[0].date,to:last.at(-1).date,clicks:last.reduce((s,r)=>s+r.a,0),
      impressions:last.reduce((s,r)=>s+r.b,0)}:null
  };
}
export function metrics(input) {
  assert.equal(input.site,"https://recipe.bloss0m.com/");
  if(input.observed) {
    day(input.observed);
    assert.equal(input.period,"過去 7 天");
    assert(!input.ads,"廣告需要確切日期");
  } else assert(day(input.end)>=day(input.start));
  const output={...(input.observed ? {observed:input.observed,period:input.period} : {from:input.start,to:input.end}),ga4:null,ads:null};
  if(input.ga4) {
    const g=input.ga4;
    const rates={};
    for(const [key,top,bottom] of [["recommendationSessionRate","suggestionClickSessions","suggestionViewSessions"],
      ["cookingSessionRate","completedCookSessions","cookSessions"]]) {
      if(g[top]==null && g[bottom]==null) { rates[key]=null; continue; }
      const n=count(g[top]),d=count(g[bottom]);
      assert(n<=d,"分子必須取自同一批工作階段");
      rates[key]=d?n/d:null;
    }
    const stats={};
    for(const name of ["views","activeUsers","events","returningUsers","directSessions","organicSearchSessions"]) {
      stats[name]=g[name]==null?null:count(g[name]);
    }
    output.ga4={...stats,...rates};
  }
  if(input.ads) {
    const {currency,pageViews,earnings}=input.ads;
    assert(/^[A-Z]{3}$/.test(currency) && Number.isFinite(earnings));
    output.ads={currency,pageViews:count(pageViews),earnings,pageRPM:pageViews ? earnings*1000/pageViews:null};
  }
  return output;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const date=process.argv[2];
  day(date);
  const dir=resolve(".local-reports",date);
  const source=join(dir,"metrics.json");
  const actual=existsSync(source)?metrics(JSON.parse(readFileSync(source,"utf8"))):null;
  const result={exportDate:date,...searchReport(dir),actual,
    next:!actual?.ads?.pageViews?"缺少有效 AdSense 瀏覽資料，維持現有設定，不估算收益。":"對照同期間回訪、料理完成率及頁面 RPM，人工評估版位。"};
  const json=JSON.stringify(result,null,2);
  writeFileSync(join(dir,"growth.json"),json+"\n");
  console.log(json);
}
