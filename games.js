const games={
 alert:["Build the Alert","A harbor worker reports a labeled object and a meter alarm. Dispatch requests a verified location. The normal channel drops.",[
   ["Call record","The caller can confirm the east gate and time. They cannot identify the material."],
   ["Channel card","In this exercise, dispatch is the designated recipient and the duty telephone is the backup."]],[
   ["Select the first report",["East gate, time, observed label and alarm; material unknown","Confirmed radioactive release at the harbor"],0,"Dispatch can route the observation and request clarification."],
   ["Primary channel fails",["Wait without recording the issue","Use duty telephone and obtain acknowledgment"],1,"The backup delivers the same report and confirms receipt."]]],
 survey:["Inspect the Survey Map","A fictional survey has two records and a blank waiting area. Inspect the grid before interpreting it.",[
   ["Gate","4 µSv/h, 10:00, dose-rate instrument."],["Bench","40 counts per second, 10:05, contamination probe."],["Waiting area","No record. Coverage is unknown."]],[
   ["Can the gate and bench numbers be compared directly?",["Yes, both are radiation numbers","No, the quantities and methods differ"],1,"The two records answer different measurement questions."],
   ["What should the board say about the waiting area?",["No measurement; request suitable assessment and retain uncertainty","Clear because the grid cell is blank"],0,"The decision log keeps the coverage gap visible."]]],
 site:["Set Up the Response Site","Place the site functions using the fictional map. Wind is west to east; safety suitability in this game is based on the stated fictional assessment.",[
   ["West yard","Assessment cleared it for staff functions. Radio coverage is good."],
   ["South approach","Open alternate route with space for separated traffic."],
   ["East road","The fictional assessment permits temporary staging in a signed pull-off. A later update blocks access to it."],
   ["Clinic lane","Clear approach with separate reception access."]],[]],
 press:["Run a Press Desk","A rumor claims the whole island is affected. Data access is unreliable. The designated approval role must clear both language versions.",[
   ["Confirmed","Assessment is taking place at the marked loading area; the rest of the island has not been assessed in this exercise."],
   ["Update","The verified affected area is revised to the marked east loading gate only. Mobile data is unavailable."]],[
   ["Choose the release route",["Publish an unapproved draft immediately","Obtain approval and use the prearranged backup channels"],1,"The same approved instruction can reach people without mobile data."],
   ["New information arrives",["Correct the affected area in both language versions","Silently edit one version"],0,"An explicit correction maintains consistency across channels."]]],
 island:["Inter-island handover","A transfer is being considered. Weather delays the normal route and the receiving capability is unconfirmed.",[
   ["Transport update","The first route is delayed. The alternate requires approval."],["Receiving record","No acceptance or monitoring capability has been confirmed."]],[
   ["Who owns the next action?",["Request confirmation from the designated transport authority and receiving lead","Assume the boat and hospital are ready"],0,"The planning record now has a verification owner."],
   ["What changes the decision?",["Elapsed time alone","Route approval, confirmed receiving capability, or a change in urgency"],1,"The handover includes observable triggers."]]]
};
function gameState(id){
  try{return JSON.parse(academy.games[id]??"{}");}catch{return {};}
}
function saveGame(id,patch){
  academy.games[id]=JSON.stringify({...gameState(id),...patch});saveAcademy();
}
function decisionsMarkup(id,questions,state){
  const answers=state.answers??{};
  return questions.map(([prompt,options,correct,consequence],i)=>{
    if(i>0&&answers[i-1]===undefined)return "";
    const changed=i>0&&answers[0]!==questions[0][2];
    const nextPrompt=changed?({
      alert:"Dispatch asks for a correction. The primary channel now fails. How do you contact the receiving team?",
      survey:"The briefing combined unlike readings. How do you record the unmeasured waiting area?",
      press:"The unapproved statement has circulated. How do you issue an authorized correction?",
      island:"Dispatch has no confirmed route or reception. What must change before proceeding?"
    }[id]??prompt):prompt;
    return '<section class="callout"><h2>'+esc(nextPrompt)+'</h2><div class="options">'+options.map((option,n)=>
      '<button data-game="'+id+'" data-game-question="'+i+'" data-game-option="'+n+'" aria-pressed="'+(answers[i]===n)+'">'+esc(option)+'</button>').join("")+
      '</div>'+(answers[i]===undefined?"":'<p role="status">'+(esc(branchFeedback[id]?.[i]?.[answers[i]]??consequence))+'</p>')+'</section>';
  }).join("");
}
const siteFunctions=["Command","Staging","Reception"];
const siteAreas=["West yard","South approach","East road","Clinic lane"];
function siteMarkup(state){
  const positions=state.positions??{};
  const update=state.blocked===true;

  return '<div class="academy-visual site-board" aria-label="Fictional response site">'+siteAreas.map(area=>
    '<section class="callout" data-drop-area="'+area+'"><strong>'+area+'</strong><p>'+
    siteFunctions.filter((_,i)=>positions[i]===area).join(", ")+'</p><button data-site-drop="'+area+'" '+(state.picked===undefined?"disabled":"")+'>Place here</button></section>').join("")+'</div>'+
    '<p>Select a function and tap a location, drag it, or use the menus below.</p><div class="actions">'+
    siteFunctions.map((name,i)=>'<button class="site-piece" draggable="true" data-site-drag="'+i+'" data-site-pick="'+i+'" aria-pressed="'+(state.picked===i)+'">'+name+'</button>').join("")+'</div>'+
    '<p>'+ (update?"Update: East road is blocked. Reconfigure staging and brief all teams.":"Place three functions, then reveal the route update.")+
    '</p>'+siteFunctions.map((f,i)=>'<label class="field">'+f+'<select data-site-place="'+i+'"><option>Choose location</option>'+
      siteAreas.map(a=>'<option '+(positions[i]===a?"selected":"")+'>'+a+'</option>').join("")+'</select></label>').join("")+
    '<button data-site-commit>'+(update?"Commit revised layout":"Commit initial layout")+'</button>'+
    (state.siteFeedback?'<p role="status">'+esc(state.siteFeedback)+'</p>':'')+
    "";
}
function gameView(id){
  if(id==="meridia")return meridiaView();
  if(!games[id])return academyMap();
  const [title,brief,evidence,questions]=games[id];
  const state=gameState(id);
  const fields={
    alert:[["alert-report","Location, time, observation, uncertainty and recipient"],["alert-receipt","Acknowledgment or escalation record"]],
    survey:[["survey-request","Request missing evidence and explain why it matters"]],
    site:[["site-log","Revised routes and who needs the update"]],
    press:[["press-initial","Initial holding statement"],["press-rumor","Rumor response and approval route"],
      ["press-english","Revised English update"],["press-dhivehi","Revised Dhivehi update"]],
    island:[["island-output","Inter-island handover with verification owners"]]
  }[id];
  const fieldsMarkup=fields.map(([key,label])=>'<label class="field">'+label+
    '<textarea '+(key.endsWith("dhivehi")?'lang="dv" dir="rtl" data-native-direction="rtl" ':'dir="auto" ')+'data-academy-output="'+key+'">'+esc(academy.outputs[key])+'</textarea></label>').join("");
  const score=questions.map(([,,correct],i)=>state.answers?.[i]===correct);
  const stars=id==="site"?(state.solved?"Layout and adaptation ★":"Review the placement"):score.map((pass,i)=>pass?"★ "+["Evidence use","Decision justification"][i]:"☆ Replay "+["evidence use","decision justification"][i]).join(" · ");
  const module=modules().find(m=>m.game===id);
  main.innerHTML='<article class="panel academy-stage">'+heading("Decision simulation",title)+
    tag("Fictional Scenario Assumption",brief)+'<button data-dv-input aria-pressed="false">Thaana input</button><h2>Inspect evidence</h2><div class="academy-visual">'+evidence.map(([label,value])=>
    '<details><summary>'+esc(label)+'</summary><p>'+esc(value)+'</p></details>').join("")+'</div>'+
    (id==="site"?siteMarkup(state):decisionsMarkup(id,questions,state)+branchMarkup(id,state))+'<h2>Record your output</h2>'+fieldsMarkup+
    '<div class="mission-debrief"><strong>Debrief</strong><p>'+esc(stars)+'</p><p>Use the mission rubric to review your written justification.</p></div>'+
    pageNav([navButton("academy/"+module.id+"/4","Open mission rubric"),navButton("academy/map","Mission map")],"Simulation navigation")+'</article>';
}
function meridiaView(){
  const state=gameState("meridia");
  const n=Math.min(2,state.stage??0);
  const [title,situation,model,gaps]=injects[n];
  const release=state.until??0;
  const waiting=release>Date.now();
  main.innerHTML='<article class="panel academy-stage">'+heading("Solo capstone","MERIDIA · "+title)+
    '<button data-dv-input aria-pressed="false">Thaana input</button><label class="field">Your role<select id="solo-role" '+(state.commit0?"disabled":"")+'><option>Choose role</option>'+
    Object.keys(soloRoles).map(r=>'<option '+(r===state.role?"selected":"")+'>'+r+'</option>').join("")+'</select></label>'+
    '<label class="field"><span>Optional delay between updates</span><select id="solo-delay"><option value="0">No clock</option><option value="60" '+(state.delay===60?"selected":"")+'>60 seconds</option></select></label>'+
    '<p>Update '+(n+1)+' / 3</p>'+
    (waiting?'<p id="solo-countdown" role="status">The next inject opens when the countdown ends.</p><button data-solo-refresh>Check release</button>':
    tag("Fictional Scenario Assumption",esc(situation))+roleEvidence(state,n)+
    handoverFields("meridia-"+n,"reason")+
    '<label>Verification status <select id="solo-verified"><option value="pending">Still unresolved</option><option value="recorded" '+(state["resolved"+n]===true?"selected":"")+'>Verification recorded in evidence above</option></select></label>'+
    '<button data-solo-commit="'+n+'">Commit decision</button>'+
    (state["commit"+n]?'<section class="callout"><h2>Compare with the model</h2><ul>'+model.map(([a,b])=>'<li>'+esc(a)+' · '+esc(b)+'</li>').join("")+
      '</ul><p>'+esc(gaps)+'</p><p>Next update tests whether your log carries the decision forward.</p></section>'+
      (n<2?'<button data-solo-next>Receive next inject</button>':'<label class="field">Final handover<textarea dir="auto" data-academy-output="meridia">'+esc(academy.outputs.meridia)+'</textarea></label>'+navButton("academy/meridia/4","Capstone debrief")):""))+
    '<details><summary>Decision log</summary><ol>'+injects.map((_,i)=>state["commit"+i]?'<li>'+esc(state["commit"+i])+'</li>':"").join("")+'</ol></details>'+
    navButton("practice","Open facilitated MERIDIA")+'<p id="academy-status" role="status"></p></article>';
}
document.addEventListener("click",e=>{
  const b=e.target.closest("button");
  if(!b)return;
  if(b.dataset.gameQuestion!==undefined){
    const id=b.dataset.game,n=Number(b.dataset.gameQuestion),choice=Number(b.dataset.gameOption);
    const previous=gameState(id).answers??{};
    saveGame(id,{answers:n===0&&previous[0]!==choice?{0:choice}:{...previous,[n]:choice},recovered:false});gameView(id);
    document.querySelector('[data-game-question="'+n+'"][data-game-option="'+choice+'"]')?.focus();
  }
  if(b.dataset.sitePick!==undefined){saveGame("site",{picked:Number(b.dataset.sitePick)});gameView("site");return;}
  if(b.dataset.siteDrop&&siteAreas.includes(b.dataset.siteDrop)){
    const state=gameState("site");
    if([0,1,2].includes(state.picked))saveGame("site",{picked:undefined,positions:{...state.positions,[state.picked]:b.dataset.siteDrop}});
    gameView("site");return;
  }
  if(b.hasAttribute("data-site-commit")){
    const {positions={},blocked}=gameState("site");
    const expected=blocked?["West yard","South approach","Clinic lane"]:["West yard","East road","Clinic lane"];
    const correct=expected.every((place,i)=>place===positions[i]);
    if(!blocked&&!correct&&siteFunctions.every((_,i)=>siteAreas.includes(positions[i]))){
      saveGame("site",{blocked:true,siteFeedback:"The initial layout did not preserve the assessed routes. East road has closed; relocate the affected functions and confirm the clinic route."});
      gameView("site");return;
    }
    saveGame("site",correct?(blocked?{solved:true,siteFeedback:"The alternate route keeps reception separate."}:
      {blocked:true,siteFeedback:"Road closure reported. Move staging without changing the clinic route."}):
      {siteFeedback:"Review the available routes and the separation between command, staging and reception."});
    gameView("site");
  }
  if(b.dataset.soloCommit!==undefined){
    const n=Number(b.dataset.soloCommit), state=gameState("meridia"), key="meridia-"+n;
    if(!completeFields(key,"reason")||!soloRoles[state.role]){document.querySelector("#academy-status").textContent="Choose a role and complete all five decision fields.";return;}
    saveGame("meridia",{["commit"+n]:decisionSnapshot(key),["resolved"+n]:document.querySelector("#solo-verified").value==="recorded"});meridiaView();
  }
  if(b.hasAttribute("data-solo-next")){
    const state=gameState("meridia");
    const {stage=0,delay=0}=state;
    if(!state["commit"+stage])return;
    saveGame("meridia",{stage:Math.min(2,stage+1),until:Date.now()+delay*1000});meridiaView();
  }
  if(b.hasAttribute("data-solo-refresh"))meridiaView();
});
document.addEventListener("change",e=>{
  const t=e.target;
  if(t.dataset.sitePlace!==undefined)saveGame("site",{positions:{...gameState("site").positions,[t.dataset.sitePlace]:t.value}});
  if(t.id==="solo-role")saveGame("meridia",{role:t.value==="Choose role"?"":t.value});
  if(t.id==="solo-delay")saveGame("meridia",{delay:Number(t.value)});
});

document.addEventListener("dragstart",e=>{
  const piece=e.target.closest("[data-site-drag]");
  if(piece)e.dataTransfer.setData("text/plain",piece.dataset.siteDrag);
});
document.addEventListener("dragover",e=>{if(e.target.closest("[data-drop-area]"))e.preventDefault();});
document.addEventListener("drop",e=>{
  const area=e.target.closest("[data-drop-area]");
  const slot=e.dataTransfer.getData("text/plain");
  if(!area||!/^([0-2])$/.test(slot))return;
  e.preventDefault();
  saveGame("site",{positions:{...gameState("site").positions,[slot]:area.dataset.dropArea}});
  gameView("site");
});
setInterval(()=>{
  const clock=document.querySelector("#solo-countdown");
  if(!clock)return;
  const remaining=Math.ceil(((gameState("meridia").until??0)-Date.now())/1000);
  if(remaining<=0)meridiaView();
  else if(clock.textContent!=="Next update in "+remaining+" seconds.")clock.textContent="Next update in "+remaining+" seconds.";
},1000);
