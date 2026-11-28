const depthTopics={
 workers:[
 ["Classify the assignment","Identify the emergency worker category and any helper status from the approved arrangements. The assignment, expected duties and protection arrangements determine the briefing and supervision.","A trained survey worker and a driver supporting logistics receive different assignments. The driver is not assigned a survey simply because both are near the scene.","Write separate duty, authorization, monitoring and supervision entries for the two roles."],
 ["Authorize, monitor and review","An authorized task needs a named supervisor, a defined objective and a plan for individual monitoring. A reference level helps plan and optimize protection. A task-specific turn-back criterion is a condition for withdrawing or reassessing under approved arrangements.","A worker returns with an unreadable dosimeter record. Preserve the assignment, times, available readings and equipment records, then refer the discrepancy to the designated specialists.","Describe how the task is authorized, what triggers review, and what evidence supports exposure reconstruction and follow-up."]],
 facilities:[
 ["Choose functions and routes","Command needs communications and oversight. Staging needs suitable access and separation from affected flows. Reception needs access to urgent care and an arrangement that limits contamination transfer.","Lay out command, staging and patient reception. Draw separate movement lines for personnel, patients, supplies and affected equipment. A shared road is a dependency.","Identify an alternative access route and explain who must be informed before relocating staging."],
 ["Adapt the layout","Keep clean and potentially contaminated routes identifiable. Document control points, handovers and the basis for reassessing the layout as the situation changes.","A survey changes the area assessment after the initial layout. Use the updated qualified assessment to select relocation options and coordinate with transport and reception.","Write the change notice with the affected route, authority, effective time, recipients and acknowledgment."]],
 hazards:[
 ["Compare the planning categories","Category I includes postulated off-site severe effects; II includes postulated off-site protective action without the Category I basis; III concerns primarily on-site protective action; IV includes emergencies that can occur at unpredictable locations; V covers areas affected by planning zones or distances from relevant facilities in another State.","Illustrative cases include a power reactor, some research reactors, an irradiator, an event involving a source in transport and a cross-border planning area. Category assignment follows the documented assessment.","For each category, identify one planning question about staffing, equipment, facilities or coordination."],
 ["Turn the assessment into a capability","For each credible scenario, identify the population, information needs, response functions, communications and resources required. Test the sequence that mobilizes those resources.","A transport incident could occur away from trained survey staff. The plan identifies a dispatcher, specialist request route and fallback transport.","Draft a measurable exercise objective that checks who requests assistance, how it is acknowledged and when the delay is reviewed."]],
 interfaces:[
 ["Coordinate protective action and evidence","Report security-relevant observations through designated channels without treating a suspicion as proof. Coordinate lifesaving needs, radiological advice and evidence preservation.","A casualty needs to move before a scene can be fully documented. The team records what changed, the reason, the person responsible and who received the update.","Write a notification that distinguishes observed facts, immediate protective needs, uncertainty and recipients."],
 ["Share information by purpose","Identify what each partner needs to act, who may release it, and who resolves a disagreement. Maintain an actionable public message and an appropriate record for investigative partners.","Medical staff need identification of the care implications while the public information team needs confirmed protective instructions.","Produce a handover that separates evidence, authorized recipients, public instructions and escalation triggers."]],
 evaluation:[
 ["Separate observation from inference","Record observable performance against a defined criterion. A finding states the gap; the cause remains provisional until checked against additional evidence.","Objective: receipt within 10 minutes. Observation: receipt at 14 minutes. Finding: target missed by four minutes. Possible cause: outdated roster; verify against logs and interviews.","Fill out an observation sheet, citing times and records before proposing a cause."],
 ["Test the corrective action","Assign the action, owner, deadline and success criterion. A retest should reproduce the relevant failure conditions and measure the same outcome.","The communications lead updates the roster and retests the backup channel during a simulated primary outage.","Specify what evidence you would accept as proof that the corrective action worked."]],
 monitoring:[
 ["Read the entire survey record","Identify the quantity, instrument and method, exact location, time, units, background and record owner. Keep unlike quantities separate.","Gate at 10:00: 4 µSv/h, dose-rate meter, fixed measurement position. Bench at 10:05: 40 counts/s, contamination probe. Background and geometry for the bench were not recorded.","Explain why the two numbers cannot be compared directly and list the missing information you would request."],
 ["Check spatial and temporal coverage","A blank location has no recorded measurement. An older reading describes the conditions at its measured time; a change in conditions can make it insufficient for a new decision.","The waiting area has no reading, and the gate was last measured before a route change. Assign separate decisions about spatial coverage and repeat measurement.","Write a recommendation with the evidence, uncertainty, responsible team, protection rationale and review trigger."]]
};
function depthMarkup(id){
 const topics=depthTopics[id];
 return topics?topics.map(([title,explanation,worked,task],n)=>'<section id="'+id+'-topic-'+(n+1)+'" class="callout"><h2>'+esc(title)+'</h2>'+
  tag("Workshop Interpretation",define(explanation))+tag("Fictional Scenario Assumption",define(worked))+
  '<p><strong>Practice</strong> '+define(task)+'</p></section>').join(""):"";
}
const readinessItems=[
 ["Someone was near an intact source. Dust containing radioactive material is then found on their clothing. Which distinction is correct?",["The first can be exposure; the dust is contamination.","Both observations prove contamination."],0,"exposure","Review when material is present and when radiation reaches someone."],
 ["Match Bq, Gy, Sv and µSv/h.",["Dose rate, activity, absorbed dose, effective dose","Activity, absorbed dose, protection dose quantity, dose rate"],1,"units","Review which unit describes decay, energy per kilogram, a protection quantity and a rate."],
 ["What can one point reading establish?",["The result at that place and time with its measurement context","The dose history of everyone and safety of unmeasured areas"],0,"reading-context","Review location, time, instrument, method and limits of inference."]
];
function passedReadiness(){return readinessItems.every((q,i)=>academy.outputs["readiness-"+i]===String(q[2]));}
function readinessView(){
 main.innerHTML=panel(heading("Foundations","Readiness check","Answer all three questions to enter guided Workshop and Applied study. You can browse the Reference Index at any time.")+
 readinessItems.map(([prompt,options,answer,id,feedback],i)=>{
  const selected=academy.outputs["readiness-"+i];
  return '<fieldset class="assessment-question"><legend>'+esc(prompt)+'</legend>'+options.map((label,n)=>
   '<button data-ready="'+i+'" data-choice="'+n+'" aria-pressed="'+(selected===String(n))+'">'+esc(label)+'</button>').join("")+
   (selected!==undefined&&selected!==String(answer)?'<p>'+esc(feedback)+'</p>'+navButton("academy/"+id+"/1","Review "+modules().find(m=>m.id===id).title):"")+'</fieldset>';
 }).join("")+pageNav([passedReadiness()?navButton("academy/monitoring/0","Start guided Emergency Monitoring"):"",
  navButton("academy/search","Open Reference Index")],"Readiness navigation"));
}
function auditView(){
 const pages=register.decks.flatMap(d=>d.slides);
 const confirmed=pages.filter(p=>p.explanationVerified&&p.visualOrWorkedExampleVerified&&p.practiceTaskVerified&&!p.visualOnlyPendingReview).length;
 main.innerHTML=panel(heading("Source coverage","Verification audit",confirmed+" of "+pages.length+" pages fully verified. "+pages.filter(p=>p.visualOnlyPendingReview).length+" visual-review candidates.")+
 register.decks.map(d=>'<details><summary>'+esc(d.file)+'</summary><ul>'+d.slides.map(p=>
 '<li>'+navButton(p.route.slice(1),p.page+" · "+esc(p.topic))+' · '+(p.visualOnlyPendingReview?"Visual review pending":"Instructional review pending")+'</li>').join("")+'</ul></details>').join(""));
}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-ready]");
 if(!b)return;
 academy.outputs["readiness-"+b.dataset.ready]=b.dataset.choice;saveAcademy();readinessView();
 main.querySelector('[data-ready="'+b.dataset.ready+'"][data-choice="'+b.dataset.choice+'"]')?.focus();
});
const branchFeedback={
 alert:[
 ["Dispatch received the observed location and uncertainty.","The report labels the event a confirmed release without evidence. Dispatch requests a correction, delaying routing."],
 ["No acknowledgment arrives. The receiving team has no dispatch record and the handover fails.","The backup delivers the same report and records receipt."]],
 survey:[
 ["Combining unlike quantities obscures which locations were assessed for dose rate and which for surface contamination.","The gate and bench records remain separate and interpretable."],
 ["The missing survey is assigned to the qualified team and the uncertainty stays visible.","The waiting area is treated as clear without evidence. The next inject reports a positive screening result there."]],
 press:[
 ["An unapproved message spreads before partners can verify it. Rumor reports increase.","A coordinated set of instructions reaches the audience through the backup route."],
 ["The correction names the changed area and updates both versions.","Two versions now describe different areas. Recipients ask which instruction is authoritative."]],
 island:[
 ["The designated leads can establish whether the transfer route and receiving capability are available.","The team reaches dispatch without a confirmed route or accepting facility."],
 ["Elapsed time alone does not resolve the transport or reception dependency.","The handover defines observable review triggers."]]
};
const recoveries={
 alert:["Failed handover","Use the designated backup, repeat verified facts, get acknowledgment and log the failed delivery."],
 survey:["Coverage follow-up","Keep the waiting area marked unmeasured, request qualified assessment and notify the decision owner."],
 press:["Public correction","Verify the revised fact, secure approval, reconcile the Dhivehi and English instructions, and distribute the correction through the channels used."],
 island:["Transfer recovery","Record both dependencies and obtain authorization and acceptance before recording the arrangement as ready."]
};
function branchMarkup(id,state){
 const answers=state.answers??{}, questions=games[id][3];
 const first=answers[0], second=answers[1];
 const failed=questions.some(([,,correct],i)=>answers[i]!==undefined&&answers[i]!==correct);
 const [label,action]=recoveries[id];
 const recovery=state.recovered===true;
 return (first!==undefined&&first!==questions[0][2]?'<div class="callout"><strong>Changed situation</strong><p>'+esc(branchFeedback[id][0][first])+'</p><p>Account for this unresolved issue in your next decision.</p></div>':"")+
 (second!==undefined&&failed?'<section class="callout"><h2>'+label+'</h2><p>'+esc(action)+'</p>'+
  '<label class="field">Recovery record<textarea dir="auto" data-academy-output="'+id+'-recovery">'+esc(academy.outputs[id+"-recovery"])+'</textarea></label>'+
  '<button data-recover="'+id+'">Record recovery</button><p id="recovery-status" role="status">'+(recovery?"Recovery recorded. Compare it with the action above.":"")+'</p></section>':"");
}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-recover]");
 if(!b)return;
 const id=b.dataset.recover;
 if(!academy.outputs[id+"-recovery"]?.trim()){document.querySelector("#recovery-status").textContent="Write a recovery record first.";return;}
 saveGame(id,{recovered:true});gameView(id);
});
const soloRoles={
 "Incident Commander / On-Scene Coordinator":["Dispatch has two different location descriptions.","Set common objectives and confirm decision ownership.","Request a single validated location and acknowledgment from dispatch."],
 "Radiation Protection Officer":["A worker returned without a usable exposure record.","Advise on worker protection and arrange dose-record follow-up.","Request the task log, entry and exit times, and instrument records."],
 "Monitoring Team Lead":["The waiting area is absent from the field survey map.","Own the survey plan and reporting of coverage gaps.","Request an updated access map and assessment priorities from command."],
 "Public Information Officer":["Two circulating messages give different affected areas.","Coordinate an approved correction and alternate distribution.","Request the verified area and release authority from incident command."],
 "Medical / Reception Lead":["The receiving facility has not confirmed acceptance or monitoring capability.","Verify reception and route information with the transfer team.","Request confirmed acceptance, arrival route and required precautions."]
};
const localFlags=["National and atoll authorities","Sea and air transport","Receiving medical and decontamination capabilities"];
function handoverFields(id,kind){
 const labels=kind==="local"?localFlags:rubric;
 return labels.map((label,i)=>{
  const key=id+"-"+kind+"-"+i;
  return '<label class="field">'+(kind==="local"?"[Maldives Local Application] Requires verification · ":"")+esc(label)+
   '<textarea dir="auto" data-academy-output="'+key+'">'+esc(academy.outputs[key])+'</textarea></label>';
 }).join("");
}
function completeFields(id,kind){
 return (kind==="local"?localFlags:rubric).every((_,i)=>academy.outputs[id+"-"+kind+"-"+i]?.trim());
}
function calibration(id){
 const scenario=id==="meridia"?"the initial alert, worker record and receiving confirmation":"the conflicting reports, weather delay and receiving confirmation";
 return '<section><h2>Calibrate your handover</h2><div class="academy-visual">'+[
  ["Weak · 0/10","Proceed now. The team should be ready. No evidence, owner or review point is given."],
  ["Partial · 4/10","The route is delayed and reception is uncertain. Ask coordination to check. This identifies a problem, but leaves the protection rationale, acceptance evidence and review trigger incomplete."],
  ["Defensible · 10/10","Cite "+scenario+". Record missing evidence separately. Name who authorizes the action and who confirms reception. Justify the protection priority and identify a confirmed change that triggers review."]
 ].map(([label,example])=>'<div class="callout"><strong>'+label+'</strong><p>'+example+'</p></div>').join("")+
 '</div><label><input type="checkbox" id="calibration-confirm" '+(academy.outputs[id+"-calibrated"]==="yes"?"checked":"")+'> I compared my handover with the examples and applied the five criteria.</label></section>';
}
function roleEvidence(state,n){
 const role=soloRoles[state.role];
 if(!role)return "";
 return tag("Fictional Scenario Assumption",esc(role[0]))+'<p><strong>Your responsibility</strong> '+esc(role[1])+'</p>'+
 '<details><summary>Cross-check with another role</summary><p>'+esc(role[2])+'</p></details>'+
 (n>0&&state["resolved"+(n-1)]===false?'<div class="callout"><strong>Carry-over issue</strong><p>'+
  (n===1?"Your earlier verification is unresolved. The next team cannot use it to confirm its assignment.":"The transfer or follow-up remains provisional. The receiving team asks who owns verification and when it will be reviewed.")+'</p></div>':"");
}
function decisionSnapshot(id){
 return rubric.map((label,i)=>label+" — "+academy.outputs[id+"-reason-"+i]).join("\n");
}
document.addEventListener("change",e=>{
 if(e.target.id!=="calibration-confirm")return;
 const id=location.hash.split("/")[1];
 academy.outputs[id+"-calibrated"]=e.target.checked?"yes":"no";saveAcademy();
});
const typeLabels={Mission:"Lesson Explanation",Practice:"Practice Activity","Worked Example":"Worked Example",
 "IAEA reference":"IAEA Official Reference","Source page":"Source PDF Page",Scenario:"Practice Activity"};
let searchType="";
function resultExcerpt(row,query){
 const value=[row.title,row.body,row.ref].filter(Boolean).join(" · ").replace(/\s+/g," ");
 const q=query.trim();
 const lower=value.toLowerCase(), phrase=q.toLowerCase();
 const match=q&&(lower.includes(phrase)?q:q.split(/\s+/).find(token=>lower.includes(token.toLowerCase())));
 const cursor=match?lower.indexOf(match.toLowerCase()):-1;
 const start=Math.max(0,cursor-42);
 const excerpt=value.slice(start,start+146), at=cursor-start;
 const content=cursor<0?esc(excerpt):esc(excerpt.slice(0,at))+"<mark>"+esc(excerpt.slice(at,at+match.length))+"</mark>"+esc(excerpt.slice(at+match.length));
 return (start?"…":"")+content+(start+excerpt.length<value.length?"…":"");
}
function checkedSolo(record){
 if(record===undefined)return;
 let state;
 try{state=JSON.parse(record);}catch{throw Error("The MERIDIA save record is damaged.");}
 if(!state||Array.isArray(state)||typeof state!=="object")throw Error("Invalid MERIDIA save record.");
 const roles={"Medical lead":"Medical / Reception Lead","Radiological adviser":"Radiation Protection Officer",
  "Incident coordination":"Incident Commander / On-Scene Coordinator","Public information":"Public Information Officer",
  "Security liaison":"Incident Commander / On-Scene Coordinator"};
 if(state.role&&Object.hasOwn(roles,state.role))state.role=roles[state.role];
 if((state.role!==undefined&&state.role!==""&&!Object.hasOwn(soloRoles,state.role))||
    (state.stage!==undefined&&![0,1,2].includes(state.stage))||
    (state.delay!==undefined&&![0,60].includes(state.delay))||
    (state.until!==undefined&&(!Number.isSafeInteger(state.until)||state.until<0))||
    [0,1,2].some(n=>(state["commit"+n]!==undefined&&typeof state["commit"+n]!=="string")||
      (state["resolved"+n]!==undefined&&typeof state["resolved"+n]!=="boolean")))throw Error("Invalid MERIDIA role, stage or decision log.");
 return JSON.stringify(state);
}
document.addEventListener("click",e=>{
 const type=e.target.closest("[data-search-type]");
 if(type){searchType=type.dataset.searchType;showAcademyResults();return;}
 const direction=e.target.closest("[data-dv-input]");
 if(!direction)return;
 const active=document.querySelector(".academy-stage").classList.toggle("thaana-input");
 document.querySelectorAll(".academy-stage textarea").forEach(area=>{
  area.dir=active?"rtl":area.dataset.nativeDirection??"auto";
  if(active)area.lang="dv";else if(!area.dataset.nativeDirection)area.removeAttribute("lang");
 });
 direction.setAttribute("aria-pressed",String(active));
});
