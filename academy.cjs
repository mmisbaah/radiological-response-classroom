const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const root=__dirname;
const entry=fs.readFileSync(path.join(root,"index.html"),"utf8");
const scripts=Array.from(entry.matchAll(/<script defer src="([^"]+)"><\/script>/g),match=>match[1]);
assert.equal(scripts.length,8);
const html=fs.readFileSync(path.join(root,"classroom.css"),"utf8");
const main={innerHTML:"",focus(){},addEventListener(){},querySelector(){return null},classList:{remove(){},contains(){return false}}};
const location={hash:""};
const result={innerHTML:""};
const elements=Object.fromEntries(["query","day","role","file"].map(k=>["#academy-"+k,{value:""}]));
elements["#academy-results"]=result;
elements["#solo-verified"]={value:"pending"};
elements["#recovery-status"]={textContent:""};
const listeners={};
const ctx=vm.createContext({location,document:{querySelector:s=>s==="#main"?main:elements[s],querySelectorAll:()=>[],addEventListener(type, fn){(listeners[type]??=[]).push(fn)}},window:{addEventListener(){},scrollTo(){}},requestAnimationFrame(){},setInterval(){},localStorage:{getItem(){return null},setItem(){}}});
const run=code=>vm.runInContext(code,ctx);
const go=path=>{location.hash="#"+path;run("route()");return main.innerHTML};
for(const asset of scripts)run(fs.readFileSync(path.join(root,asset),"utf8"));
assert.match(go(""),/Start from zero/);
assert.match(go("academy/monitoring/0"),/Readiness check/);
assert.match(go("academy/monitoring/1/reference"),/Read the entire survey record/);
run('academy.outputs["readiness-0"]="1"');
assert.match(go("academy/readiness"),/academy\/exposure\/1/);
run('readinessItems.forEach((q,i)=>academy.outputs["readiness-"+i]=String(q[2]))');
assert.equal(run("passedReadiness()"),true);
for(const id of ["atoms","decay","radiation-types","sources","exposure","units","reading-context","monitoring"]){
  for(let step=0;step<5;step++)assert.match(go("academy/"+id+"/"+step),/academy-stage/);
}
assert.match(go(""),/Emergency monitoring · Debrief/);
assert.match(go("academy/units/1"),/abbr title="Becquerel/);
assert.equal(run("rubricScore([2, 1, 0, 2, 1])"),6);
assert.equal(run('searchAcademy("OIL").some(r=>r.route.startsWith("academy/monitoring/1"))'),true);
assert.equal(run("register.monitoringExactTextMatches.length"),31);
console.log("Foundations and monitoring pilot routes, resume, OIL search and rubric passed.");

assert.equal(run("register.decks.length"),23);
assert.equal(run("register.decks.reduce((n,d)=>n+d.slides.length,0)"),651);
assert.equal(run("register.decks.every(d=>modules().some(m=>m.id===d.module))"),true);
assert.equal(run("new Set(modules().map(m=>m.id)).size"),31);
assert.equal(run('fullIndex().filter(r=>r.type==="Source page").length'),651);
for(const id of JSON.parse(run("JSON.stringify(modules().map(m=>m.id))"))){
  for(let step=0;step<5;step++)assert.match(go("academy/"+id+"/"+step),/academy-stage/);
  const learn=go("academy/"+id+"/1");
  for(const tag of ["Official IAEA Source","Workshop Interpretation","Fictional Scenario Assumption","Maldives Local Application"])
    assert.ok(learn.includes(tag));
}
assert.ok(run('searchAcademy("5.69").some(r=>r.type==="IAEA reference")'));
assert.ok(run('searchAcademy("worker briefing").some(r=>r.type==="Practice")'));
assert.ok(run('searchAcademy("OIL").some(r=>r.type==="Definition")'));
assert.ok(run('searchAcademy("", "3").some(r=>r.type==="Source page"&&r.title.includes("Monitoring"))'));
assert.match(html,/@media\(max-width:600px\)\{\.academy-filters,\.academy-visual\{grid-template-columns:1fr\}/);
run('academy.notes.atoms="My notes"; academy.outputs.atoms="My output"; academy.scores.atoms=8;');
assert.equal(run('parseAcademy(JSON.stringify({format:1,academy})).academy.notes.atoms'),"My notes");
ctx.markdown = "# Notes"+String.fromCharCode(10,96,96,96)+"json"+String.fromCharCode(10)+run("JSON.stringify({format:1,academy})")+String.fromCharCode(10,96,96,96);
assert.equal(run("parseAcademy(markdown).academy.scores.atoms"),8);
assert.throws(()=>run('parseAcademy("{}")'));
assert.equal(run('normalizeAcademy({scores:{atoms:11}}).scores.atoms'),undefined);
for(const id of ["alert","survey","site","press","island","meridia"])
  assert.match(go("academy/game/"+id),/academy-stage/);
const click=(dataset={},names=[])=>{
  const button={dataset,hasAttribute:name=>names.includes(name)};
  for(const fn of listeners.click)fn({target:{closest:selector=>selector==="button"||selector.replace(/^\[data-([^\]]+)\]$/,"data-$1")&&Object.keys(dataset).some(key=>selector==="[data-"+key.replace(/[A-Z]/g,c=>"-"+c.toLowerCase())+"]")?button:null}});
};
click({game:"alert",gameQuestion:"0",gameOption:"0"});
assert.match(main.innerHTML,/Dispatch received/);
assert.match(main.innerHTML,/Primary channel fails/);
click({game:"alert",gameQuestion:"1",gameOption:"0"});
assert.match(main.innerHTML,/Failed handover/);
run('academy.outputs["alert-recovery"]="Backup confirmed receipt";');
click({recover:"alert"});
assert.match(main.innerHTML,/Recovery recorded/);
run('saveGame("site",{positions:{0:"West yard",1:"East road",2:"Clinic lane"}})');
click({},["data-site-commit"]);
assert.match(main.innerHTML,/Road closure reported/);
run('saveGame("site",{positions:{0:"West yard",1:"South approach",2:"Clinic lane"}})');
click({},["data-site-commit"]);
assert.match(main.innerHTML,/alternate route keeps reception separate/);
run('saveGame("meridia",{role:"Medical / Reception Lead"});rubric.forEach((_,i)=>academy.outputs["meridia-0-reason-"+i]="ދިވެހި");');
click({soloCommit:"0"},["data-solo-commit"]);
assert.match(main.innerHTML,/Compare with the model/);
click({},["data-solo-next"]);
assert.match(main.innerHTML,/Access and evidence/);
assert.match(main.innerHTML,/Carry-over issue/);
assert.equal(run('JSON.parse(parseAcademy(JSON.stringify({format:1,academy})).academy.games.meridia).stage'),1);
assert.match(run('JSON.parse(parseAcademy(JSON.stringify({format:1,academy})).academy.games.meridia).commit0'),/ދިވެހި/);
assert.throws(()=>run('checkedSolo("{\"stage\":99}")'));
assert.match(go("academy/island-brief/4"),/Weak · 0\/10/);
assert.match(main.innerHTML,/Receiving medical and decontamination capabilities/);
assert.match(run('resultExcerpt({title:"Dose rate",body:"Survey evidence"},"rate")'),/<mark>rate<\/mark>/);
elements["#academy-query"].value="5.69";
go("academy/search");
assert.match(result.innerHTML,/IAEA Official Reference/);
assert.match(result.innerHTML,/<mark>5.69<\/mark>/);
const routes=JSON.parse(run('JSON.stringify(register.decks.flatMap(d=>d.slides.map(p=>p.route)))'));
for(const path of routes)assert.ok(go(path.slice(1)).includes('id="'+path.split("/").at(-1)+'"'));

assert.match(go("practice/instructor"),/Expected group outputs/);
const counts=JSON.parse(run("JSON.stringify(lessons.map((_,i)=>lessonSlides(i).length))"));
assert.equal(counts.reduce((a,b)=>a+b,0),328);
for(let i=0;i<counts.length;i++)for(let n=0;n<counts[i];n++)assert.match(go("presentation/"+i+"/"+n),/Lesson presentation/);
console.log("651 page routes, 31 modules, source tags, search, responsive CSS, progress round trip, games, instructor and 328 slides passed.");


for(const [id,incorrect,follow] of [
 ["survey",0,/briefing combined unlike readings/],
 ["press",0,/unapproved statement has circulated/],
 ["island",1,/Dispatch has no confirmed route/]
]){
 go("academy/game/"+id);
 click({game:id,gameQuestion:"0",gameOption:String(incorrect)});
 assert.match(main.innerHTML,follow);
}
go("academy/game/site");
click({sitePick:"0"});
click({siteDrop:"West yard"});
assert.equal(run('gameState("site").positions[0]'),"West yard");
console.log("Survey, press and island decision branches and tap-to-place handlers passed.");
const teaching=JSON.parse(run('JSON.stringify(register.decks.flatMap(d=>d.slides.filter(p=>p.teachingRoute).map(p=>p.teachingRoute)))'));
for(const link of teaching)assert.ok(go(link.slice(1)).includes('id="'+link.split("/").at(-1)+'"'));
console.log(teaching.length+" priority source-to-teaching links resolve.");
