const academyStore="radiological-academy-v1";
const emptyAcademy=()=>({position:null,notes:{},outputs:{},scores:{},games:{},deep:false});
function normalizeAcademy(input){
  if(!input||typeof input!=="object"||Array.isArray(input))throw Error("Invalid classroom progress.");
  const obj=emptyAcademy();
  if(typeof input.position==="string"&&/^academy\/[a-z-]+\/[0-4]$/.test(input.position))obj.position=input.position;
  for(const key of ["notes","outputs","scores","games"]){
    if(input[key]&&typeof input[key]==="object"&&!Array.isArray(input[key]))obj[key]=Object.fromEntries(
      Object.entries(input[key]).filter(([k,v])=>/^[a-z0-9-]+$/.test(k)&&
        (key==="scores"?Number.isInteger(v)&&v>=0&&v<=10:typeof v==="string"&&v.length<=20000)));
  }
  obj.deep=input.deep===true;
  return obj;
}
let academy=emptyAcademy();
try{academy=normalizeAcademy(JSON.parse(localStorage.getItem(academyStore))??academy);}catch{}
function saveAcademy(){
  try{localStorage.setItem(academyStore,JSON.stringify(academy));}
  catch{const status=document.querySelector("#academy-status");if(status)status.textContent="Storage unavailable. Export to keep your work.";}
}
const levels=["Foundations","Workshop","Applied"];
const phases=["Briefing","Learn","See it","Practise","Debrief"];
const rubric=["Evidence cited","Explicit uncertainty","Responsible authority and partners","Protection priority justification","Review trigger"];
function rubricScore(values){
  return rubric.reduce((sum,_,i)=>sum+([0,1,2].includes(values[i])?values[i]:0),0);
}
function downloadAcademy(markdown){
  const json=JSON.stringify({format:1,academy,legacy:data},null,2);
  const readable=Object.entries(academy.notes).map(([key,value])=>"## "+key+"\n"+value).join("\n\n");
  const content=markdown?"# Classroom progress and notes\n\n"+readable+"\n\n"+Object.entries(academy.outputs).map(([key,value])=>"## "+key+"\n"+value).join("\n\n")+"\n\n```json\n"+json.replaceAll("`","\\u0060")+"\n```\n":json;
  const url=URL.createObjectURL(new Blob([content],{type:"text/plain;charset=utf-8"}));
  const a=document.createElement("a");a.href=url;a.download="classroom-progress."+(markdown?"md":"json");a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function parseAcademy(content){
  const match=content.match(/```json\s+([\s\S]*?)\s+```\s*$/);
  const pack=JSON.parse(match?match[1]:content);
  if(pack.format!==1)throw Error("This is not a supported classroom progress file.");
  const restored=normalizeAcademy(pack.academy);
  if(restored.games.meridia!==undefined)restored.games.meridia=checkedSolo(restored.games.meridia);
  return {academy:restored,legacy:pack.legacy};
}
const tag=(name,body)=>'<section class="academy-layer"><strong>['+name+']</strong><p>'+body+'</p></section>';
function academyHome(){
  const [,id,step]=(academy.position??"").split("/");
  const resume=modules().find(m=>m.id===id);
  main.innerHTML=panel(heading("IAEA workshop companion","Radiological Response Classroom",
    resume?"Resume "+esc(resume.title)+" · "+phases[Number(step)]: "Build your knowledge from first principles, study the workshop, then practise independent decisions.")+
    '<div class="actions"><button class="primary" data-route="'+(resume?academy.position:"academy/atoms/0")+'">'+(resume?"Continue where you left off":"Start from zero")+'</button>'+
    navButton("academy/map","Mission map")+navButton("academy/search","Search course")+navButton("academy/progress","Progress and notes")+'</div>');
}
function academyMap(){
  main.innerHTML=panel(heading("Guided path","Mission map","Choose a level. Each mission follows the same five stages.")+
    navButton("academy/search","Filter reference index")+navButton("academy/audit","Source verification")+navButton("course/0","Original workshop slides"))+
    levels.map((level,i)=>panel('<h2>'+level+'</h2><ol>'+modules().filter(m=>m.level===i).map(m=>'<li>'+navButton("academy/"+m.id+"/0",esc(m.title))+'</li>').join("")+'</ol>')).join("");
}
function fullIndex(){
  const rows=[];
  for(const m of modules()){
    const decks=register.decks.filter(d=>d.module===m.id);
    const day=decks.map(d=>d.day).join(" ");
    const files=decks.map(d=>d.file).join(" ");
    const refs=decks.map(d=>d.file+" · pp. 1–"+d.slides.length).join(" / ");
    const metadata={day,files,role:m.role??"All roles"};
    rows.push({...metadata,type:"Mission",title:m.title,body:[m.summary,m.source,m.example,m.task].join(" "),ref:refs,route:"academy/"+m.id+"/1/reference"});
    rows.push({...metadata,type:"Practice",title:m.title+" practice",body:m.task+" "+m.summary,ref:refs,route:"academy/"+m.id+"/3/reference"});
    rows.push({...metadata,type:"Worked Example",title:m.title+" worked example",body:m.example,ref:refs,route:"academy/"+m.id+"/1/"+m.id+"-worked"});
    (depthTopics[m.id]??[]).forEach(([title,body,example,task],n)=>rows.push({...metadata,type:"Mission",title,body:body+" "+example+" "+task,ref:refs,route:"academy/"+m.id+"/1/"+m.id+"-topic-"+(n+1)}));
    for(const d of decks)for(const p of d.slides)rows.push({...metadata,day:String(d.day),files:d.file,type:"Source page",title:p.topic,body:d.file,ref:d.file+" · p. "+p.page,route:(p.teachingRoute??p.route).slice(1),citationRoute:p.route.slice(1)});
  }
  for(const [title,body] of Object.entries({...terms,...definitions}))rows.push({type:"Definition",title,body,route:"terms"});
  for(let i=0;i<lessons.length;i++)for(const [n,[title,body]] of lessonSlides(i).entries())rows.push({type:"Slide",title,body:body.replace(/<[^>]+>/g," "),route:"presentation/"+i+"/"+n});
  for(const [title,url] of sources)rows.push({type:"IAEA reference",title,body:title,url,route:"refs"});
  for(const [i,[title,body]] of injects.entries())rows.push({type:"Scenario",title,body,route:"practice/"+i+"/0"});
  rows.push({type:"IAEA reference",title:"Requirements 10 and 13 · paragraph 5.69",body:"Public communication and fallback channels. 5.69",url:sources[0][1],route:"academy/communication/1/reference"});
  return rows;
}
const indexCache=[];
function searchAcademy(query="",day="",role="",file=""){
  if(!indexCache.length)indexCache.push(...fullIndex());
  const q=query.toLowerCase().trim();
  const hits=text=>q.split(/\s+/).every(token=>text.toLowerCase().includes(token));
  return indexCache.filter(r=>(!day||r.day?.split(" ").includes(day))&&(!role||r.role===role)&&(!file||r.files?.includes(file))&&
    hits(r.title+" "+r.body+" "+(r.ref??"")))
    .sort((a,b)=>Number(b.title.toLowerCase().includes(q))-Number(a.title.toLowerCase().includes(q)));
}
function searchView(){
  searchType="";
  const roles=[...new Set(modules().map(m=>m.role??"All roles"))];
  const options=(all,values)=>'<option value="">'+all+'</option>'+values.map(x=>'<option>'+esc(x)+'</option>').join("");
  main.innerHTML=panel(heading("Reference index","Search the classroom")+
    '<label class="field">Topic<input id="academy-query" type="search" placeholder="OIL, worker briefing, 5.69"></label>'+
    '<div class="academy-filters"><label>Day<select id="academy-day">'+options("All days",[1,2,3,4])+'</select></label>'+
    '<label>Role<select id="academy-role">'+options("All roles",roles)+'</select></label>'+
    '<label>Presentation<select id="academy-file">'+options("All presentations",register.decks.map(d=>d.file))+'</select></label></div>'+
    '<div id="academy-results"></div>');
  showAcademyResults();
}
function showAcademyResults(){
  const value=id=>document.querySelector("#academy-"+id).value;
  const rows=searchAcademy(value("query"),value("day"),value("role"),value("file"));
  const kinds=[...new Set(rows.map(r=>typeLabels[r.type]??r.type))];
  const chips=["",...kinds].map(type=>'<button data-search-type="'+esc(type)+'" aria-pressed="'+(type===searchType)+'">'+(type||"All types")+'</button>').join("");
  const filtered=rows.filter(r=>!searchType||(typeLabels[r.type]??r.type)===searchType);
  document.querySelector("#academy-results").innerHTML='<div class="actions">'+chips+'</div><p role="status">'+filtered.length+
    ' matches. Up to 12 per type are shown.</p>'+kinds.filter(type=>!searchType||type===searchType).map(type=>
      '<ul class="search-results">'+filtered.filter(r=>(typeLabels[r.type]??r.type)===type).slice(0,12).map(r=>
        '<li><span class="result-badge">'+esc(type)+'</span>'+navButton(r.route,esc(r.title))+
        '<p>'+resultExcerpt(r,value("query"))+'</p>'+(r.url?'<a href="'+esc(r.url)+'">Official publication</a>':"")+
        (r.ref?'<details><summary>Source citation</summary><small>'+esc(r.ref)+'</small>'+(r.citationRoute?navButton(r.citationRoute,"Open source record"):"")+'</details>':"")+'</li>').join("")+'</ul>').join("");
}
function progressView(){
  main.innerHTML=panel(heading("Your study record","Progress and notes","Export before moving devices. Import replaces the study record in this browser.")+
    '<div class="actions"><button data-academy-export="json">Export JSON</button><button data-academy-export="md">Export Markdown</button></div>'+
    '<label class="field">Import JSON or Markdown<input type="file" id="academy-import" accept=".json,.md"></label><p id="academy-status" role="status"></p>'+
    '<ul>'+modules().filter(m=>academy.notes[m.id]||academy.scores[m.id]!==undefined).map(m=>'<li>'+navButton("academy/"+m.id+"/4",esc(m.title))+
      (academy.scores[m.id]===undefined?"":" · "+academy.scores[m.id]+"/10 on rubric")+'</li>').join("")+'</ul>');
}
function academyRoute(id,step,sourcePage){
  if(id==="audit")return auditView();
  if(id==="readiness")return readinessView();
  if(id==="map")return academyMap();
  if(id==="search")return searchView();
  if(id==="progress")return progressView();
  if(id==="game")return gameView(step);
  const m=modules().find(item=>item.id===id);
  if(!m)return academyHome();
  if(m.level>0&&!sourcePage&&!passedReadiness())return readinessView();
  if(sourcePage)academy.deep=true;
  renderModule(m,/^[0-4]$/.test(step??"")?Number(step):0,Boolean(sourcePage));
  if(sourcePage)requestAnimationFrame(()=>document.getElementById(sourcePage)?.scrollIntoView({block:"center"}));
}
document.addEventListener("click",e=>{
  const button=e.target.closest("button");
  if(!button)return;
  if(button.dataset.academyExport)downloadAcademy(button.dataset.academyExport==="md");
  if(button.hasAttribute("data-academy-depth")){academy.deep=!academy.deep;saveAcademy();route(false);}
  if(button.hasAttribute("data-score-rubric")){
    const id=button.dataset.scoreRubric;
    if(["meridia","island-brief"].includes(id)&&(!completeFields(id,"reason")||
      (id==="island-brief"&&!completeFields(id,"local"))||academy.outputs[id+"-calibrated"]!=="yes")){
      document.querySelector("#academy-status").textContent="Complete the handover fields and compare your work with the examples before scoring.";return;
    }
    const values=[...document.querySelectorAll("[data-rubric]")].map(s=>Number(s.value));
    academy.scores[id]=rubricScore(values);
    academy.outputs[id+"-rubric"]=JSON.stringify(values);
    saveAcademy();route(false);
  }
});
document.addEventListener("input",e=>{
  const t=e.target;
  if(t.id==="academy-query"){searchType="";showAcademyResults();}
  for(const [attr,key] of [["academyNote","notes"],["academyOutput","outputs"]]){
    if(t.dataset[attr]){academy[key][t.dataset[attr]]=t.value;saveAcademy();}
  }
});
document.addEventListener("change",async e=>{
  const t=e.target;
  if(["academy-day","academy-role","academy-file"].includes(t.id))showAcademyResults();
  if(t.id==="academy-import"&&t.files.length){
    const status=document.querySelector("#academy-status");
    try{
      const pack=parseAcademy(await t.files[0].text());
      academy=pack.academy;
      if(pack.legacy&&typeof pack.legacy==="object"){
        for(const key of ["board","positions","assessment","done"]){
          const item=pack.legacy[key];
          if(item&&typeof item==="object"&&!Array.isArray(item))data[key]=Object.fromEntries(Object.entries(item)
            .filter(([name,value])=>/^[a-z0-9-]+$/.test(name)&&({board:typeof value==="string",positions:Number.isInteger(value)&&value>=0,done:value===true,assessment:value&&typeof value==="object"&&Object.entries(value).every(([n,k])=>/^[0-2]$/.test(n)&&[0,1,2].includes(k))}[key])));
        }
        if(Number.isInteger(pack.legacy.lastDeck)&&lessons[pack.legacy.lastDeck])data.lastDeck=pack.legacy.lastDeck;
        persist();
      }
      saveAcademy();status.textContent="Progress imported.";
    }
    catch(error){status.textContent="Import failed: "+error.message;}
  }
});
