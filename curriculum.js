const official={
  gsr:["GSR Part 7", "https://nucleus.iaea.org/sites/nss-oui/Published%20Collections/m_0fce2a40-ac12-4db9-ad3b-e4bfc93f678e/m_0fce2a40-ac12-4db9-ad3b-e4bfc93f678e__59_0.Html"],
  units:["IAEA radiation units and prefixes","https://www.iaea.org/sites/default/files/radiation0204.pdf"],
  survey:["IAEA-TECDOC-1092 · Generic procedures for monitoring","https://www-pub.iaea.org/MTCD/Publications/PDF/te_1092_web.pdf"],
  first:["IAEA Manual for First Responders","https://www-pub.iaea.org/MTCD/Publications/PDF/EPR_FirstResponder_web.pdf"],
  public:["GSG-14 · Arrangements for Public Communication","https://www-pub.iaea.org/MTCD/Publications/PDF/PUB1902_web.pdf"],
  exercise:["IAEA EPR-Exercise","https://www-pub.iaea.org/MTCD/Publications/PDF/Exercise2005_web.pdf"],
  criteria:["GSG-2 · Emergency response criteria","https://nucleus.iaea.org/sites/nss-oui/Published%20Collections/m_76287e92-e1c2-4d80-bc8a-a02e1b5a2131/m_76287e92-e1c2-4d80-bc8a-a02e1b5a2131__13_0.Html"]
};
const definitions={
  "Bq":"Becquerel, one radioactive decay per second.","Gy":"Gray, one joule of absorbed energy per kilogram.",
  "Sv":"Sievert, a radiation protection unit used for equivalent and effective dose.",
  "µSv/h":"Microsieverts per hour. This is a rate, not an accumulated dose.",
  "OIL":"Operational intervention level, a measurable criterion used under specified conditions to support a protective decision.",
  "EAL":"Emergency action level, a predefined observable criterion used for emergency classification.",
  "MSEL":"Master Sequence of Events List, the exercise control schedule for simulated events and messages.",
  "ERF":"Emergency response facility.","USIE":"Unified System for Information Exchange in Incidents and Emergencies.",
  "RANET":"Response and Assistance Network.","IEC":"IAEA Incident and Emergency Centre."
};
const define=text=>esc(text).replace(/\b(Bq|Gy|Sv|OIL|EAL|MSEL|ERF|USIE|RANET|IEC)\b/g,(word,_,at,whole)=>
  whole.slice(0,at).includes(word)?word:'<abbr title="'+esc(definitions[word])+'">'+word+'</abbr>');
const makeModule=(id,level,title,role,source,section,summary,example,error,task,visual,game)=>(
  {id,level,title,role,source:official[source]?.[0]+" · "+section,url:official[source]?.[1],summary,example,error,task,visual,game});
const foundations=[
  makeModule("atoms",0,"Atoms and radioactive material","All roles","units","Activity","An atom has a nucleus and surrounding electrons. A radioactive nucleus is unstable and can change into a different state, releasing radiation.","Imagine a tray of identical tokens. Each token represents one unstable nucleus that can change at an unpredictable time.","Radioactive material and the radiation it emits are different things.","Explain the difference between the unstable atom, the material containing it and the radiation it emits.",["Nucleus|The small core of the atom.","Radioactive material|Contains unstable nuclei.","Radiation|Energy emitted as particles or waves."]),
  makeModule("decay",0,"Decay and half-life","All roles","units","Activity","Half-life is the time for the activity of a large population of the same radionuclide to fall to half through decay.","Start with 80 units of activity. After one half-life 40 remain, then 20, then 10.","Half-life does not describe how quickly contamination moves or is removed.","Start with 120 units. Predict the activity after two half-lives and explain why this does not predict cleanup time.",["Start|120 units of activity.","One half-life|60 units.","Two half-lives|30 units."]),
  makeModule("radiation-types",0,"Radiation types and shielding","All roles","first","Radiation safety basics","Alpha and beta radiation are particles, gamma radiation is electromagnetic energy, and neutron radiation consists of electrically neutral particles. Range and shielding depend on the type, energy and material.","Compare alpha radiation outside intact skin with material that has entered the body. The exposure pathway changes the assessment.","Protective clothing can limit transfer of material. External radiation shielding requires a separate assessment.","Explain why the same barrier cannot be assumed to protect against all four types.",["Alpha|Short range externally. Internal intake can matter.","Beta|Penetrates further than alpha. Its energy matters.","Gamma|Penetrating radiation. Shielding depends on energy and material.","Neutron|Shielding needs specific materials and qualified assessment."]),
  makeModule("sources",0,"Sealed and unsealed sources","All roles","first","Radiation safety basics","A sealed source is designed to contain radioactive material. Unsealed material can spread if released or transferred.","An intact source may produce a reading nearby even though no material has transferred.","A label or a meter reading alone does not prove containment is intact.","Explain the difference between observing a radiation field and establishing whether material has moved.",["Intact containment|Material stays within its designed enclosure.","Transfer|Material can move on people, objects, air or water."]),
  makeModule("exposure",0,"Exposure and contamination","All roles","first","Radiation safety basics","Exposure means radiation reaches a person. Contamination means radioactive material is where it is unwanted, including on clothing or inside the body.","A person can receive external exposure during an X-ray. Dust deposited on clothing is a model of contamination transfer.","Leaving an external source does not remove material carried on clothing.","Explain both concepts to a beginner using one example of each.",["Lamp analogy|Light reaches a person without leaving lamp material on them.","Dust analogy|Material sticks to a sleeve and can transfer."]),
  makeModule("units",0,"Activity, dose and dose rate","All roles","units","Radiation quantities","Bq counts decays per second. Gy measures absorbed energy per kilogram. Equivalent dose in Sv accounts for radiation type. Effective dose in Sv also weights tissues. Dose rate describes how fast a dose quantity accumulates.","In a fictional steady field, 4 µSv/h for 30 minutes gives 2 µSv in that measured quantity. 1 mSv/h is 1,000 µSv/h.","Bq cannot be converted directly into a person's dose without additional information.","Sort Bq, Gy, Sv and µSv/h by meaning. Explain what can be calculated from a constant rate and elapsed time.",["Bq|Activity.","Gy|Absorbed energy per kilogram.","Sv|Equivalent or effective dose depending on context.","µSv/h|Rate. Read the prefix and the time unit."]),
  makeModule("reading-context",0,"Readiness check: Interpret a reading","All roles","survey","Measurement and reporting","A reading has meaning only with its unit, time, location, measurement purpose and method. An unmeasured area remains unknown.","A note saying 35 at 10:00 leaves out the quantity, location and instrument.","A number by itself cannot establish personal dose or whether an entire area is clear.","Explain exposure versus contamination. Distinguish Bq, Gy, Sv and dose rate. Name two things a point reading cannot establish.",["Known|A reading was recorded at 10:00.","Unknown|Quantity, unit, location, instrument and coverage.","Next question|Ask for the original field record."])
];
const monitoring=makeModule("monitoring",1,"Emergency monitoring","Radiological adviser","survey","Monitoring strategy, field records and reporting","Start with the decision, then select measurements that can inform it. Distinguish area dose-rate surveys, individual contamination checks, and environmental or ingestion sampling. Assign teams, instruments, laboratory routes, map coverage and report uncertainty. Record the time, unit, measurement geometry, instrument, background, and whether repeat measurements were comparable.","A survey team records 4 µSv/h at a fictional gate at 10:00. A second team records 40 counts per second at a bench using a contamination probe. The two findings answer different questions. The sheltered waiting point was not measured.","A blank grid cell is not a zero. A detector count is not automatically a dose rate. Use an OIL only within its specified context.","Write a survey interpretation identifying what each measurement supports, the gap that matters, the due time for clarification, and the condition that would change the decision.",["Question|What decision must the result inform?","Team and instrument|Select a suitable method for dose rate, surface contamination, air or environmental samples.","Coverage and quality|Locate gaps and document repeat measurements, uncertainty and laboratory context.","Report|Record evidence, limitations, owner and review trigger."],"survey");
function modules(){return [...foundations,...workshopModules(),...appliedModules()];}
function renderModule(m,step,reference=false){
  if(!reference){academy.position="academy/"+m.id+"/"+step;saveAcademy();}
  const adjacent=modules();
  const next=adjacent[adjacent.findIndex(item=>item.id===m.id)+1];
  const decks=register.decks.filter(d=>d.module===m.id);
  const notes='<label class="field">Study notes<textarea dir="auto" data-academy-note="'+m.id+'">'+esc(academy.notes[m.id])+'</textarea></label>';
  const learning=tag("Workshop Interpretation",define(m.summary))+
    '<div id="'+m.id+'-worked">'+tag("Fictional Scenario Assumption",define(m.example))+'</div><p><strong>Common error</strong> '+define(m.error)+'</p>'+
    tag("Official IAEA Source",'<a href="'+esc(m.url)+'">'+esc(m.source)+'</a>')+
    tag("Maldives Local Application","Verify named authority, callout route, and any transport or receiving capability relevant to this topic.");
  const refs=decks.map(d=>'<details open><summary>'+esc(d.file)+' · '+d.slides.length+' pages</summary><ol>'+
    d.slides.map(p=>'<li id="'+d.id+'-p'+p.page+'" value="'+p.page+'">'+esc(p.topic)+' <small>'+esc(p.visualOnlyPendingReview?"Visual review pending. This record identifies the source page.":"Instructional coverage for this page remains pending review.")+'</small>'+(p.teachingRoute?navButton(p.teachingRoute.slice(1),"Open related teaching section"):"")+'</li>').join("")+'</ol></details>').join("");
  const visual='<div class="academy-visual">'+m.visual.map(node=>{
    const [label,value]=node.split("|");
    return '<details open><summary>'+esc(label)+'</summary><p>'+define(value)+'</p></details>';
  }).join("")+'</div>';
  const output='<label class="field">Your decision or worked answer<textarea dir="auto" data-academy-output="'+m.id+'">'+esc(academy.outputs[m.id])+'</textarea></label>';
  const savedScores=JSON.parse(academy.outputs[m.id+"-rubric"]?.match(/^\[[0-2](,[0-2]){4}\]$/)?.[0]??"[0,0,0,0,0]");
  const score=rubric.map((criterion,i)=>'<label class="field">'+criterion+'<select data-rubric>'+
    ["0 · Missing","1 · Partial","2 · Specific and defensible"].map((label,n)=>'<option value="'+n+'" '+(savedScores[i]===n?"selected":"")+'>'+label+'</option>').join("")+'</select></label>').join("");
  const capstone=["island-brief","meridia"].includes(m.id);
  const content=[
    '<p>'+esc(m.task)+'</p>',
    learning+depthMarkup(m.id)+(m.id==="monitoring"?monitoringComparison():"")+(academy.deep?refs:""),
    visual+tag("Fictional Scenario Assumption",define(m.example)),
    '<p>'+define(m.task)+'</p>'+structuredPractice(m)+output+(m.game?navButton("academy/game/"+m.game,"Play simulation"):""),
    '<p>Review your answer against each criterion. This is a learner or instructor self-assessment.</p>'+output+
      (capstone?handoverFields(m.id,"reason")+(m.id==="island-brief"?handoverFields(m.id,"local"):"")+calibration(m.id):"")+
      (modelChecks[m.id]?'<details><summary>Compare with the model</summary><p>'+esc(modelChecks[m.id])+'</p></details>':'')+score+
      '<button data-score-rubric="'+m.id+'">Save rubric score</button><p id="academy-status" role="status">'+
      (academy.scores[m.id]===undefined?"":academy.scores[m.id]+" / 10")+'</p>'
  ][step];
  const prefix="academy/"+m.id+"/";
  const routeFor=n=>prefix+n+(reference?"/reference":"");
  main.innerHTML='<article class="panel academy-stage">'+heading(levels[m.level]+" · "+phases[step],esc(m.title))+
    '<div class="mission-stage-tabs">'+pageNav(phases.map((name,n)=>navButton(routeFor(n),name,n===step)),"Mission stages")+'</div>'+
    '<button data-academy-depth>'+(academy.deep?"Concise study view":"Deep reference view")+'</button><button data-dv-input aria-pressed="false">Thaana input</button>'+content+
    (academy.deep&&step!==1?refs:"")+notes+
    '<div class="academy-steps">'+pageNav([step?navButton(routeFor(step-1),"Back"):"",navButton("academy/search","Index"),
      step<4?navButton(routeFor(step+1),phases[step+1]):m.id==="reading-context"?navButton("academy/readiness","Take readiness check"):next?navButton("academy/"+next.id+"/0","Next mission"):navButton("academy/map","Mission map")],"Continue mission")+'</div></article>';
}
const practiceTemplates={
  exercise:[["objective","Observable exercise objective"],["format","Format and why it fits"],["scenario","Scenario and assumptions"],["msel","MSEL: time, sender, recipient and inject"],["controller","Controller action"],["output","Expected group output"]],
  evaluation:[["objective","Objective and criterion"],["observation","Time and observed evidence"],["finding","Finding against the criterion"],["cause","Contributing cause to verify"],["action","Corrective action, owner, due date and retest"]],
  integration:[["access","Joint access: two agencies request entry. Identify authority and advice."],["care","A casualty needs urgent help. Document a necessary scene change."],["uncertainty","Two reports disagree. State what would reverse your decision."],["boundaries","Police and radiological boundaries differ. Explain how to align their use."],["communications","Radio traffic is congested. Specify a decision message and receipt check."],["continuity","Staff change shift. Assign ownership and set a review time."]],
  "reading-context":[["exposure","Explain exposure versus contamination with an example."],["quantities","Distinguish Bq, Gy, Sv and dose rate."],["inference","Give two limits of inference from a single point reading."]]
};
function structuredPractice(m){
  const rows=practiceTemplates[m.id];
  if(!rows)return "";
  return '<h2>'+({exercise:"Exercise Builder",evaluation:"Observation Sheet",integration:"Six coordination mini-cases","reading-context":"Foundations readiness check"}[m.id])+'</h2>'+
    rows.map(([key,label])=>{
      const field=m.id+"-"+key;
      return '<label class="field">'+esc(label)+'<textarea dir="auto" data-academy-output="'+field+'">'+esc(academy.outputs[field])+'</textarea></label>';
    }).join("");
}
const modelChecks={
  "reading-context":"Exposure means radiation reaches a person; contamination means material is present where it is unwanted. Bq is activity, Gy absorbed dose, Sv a protection dose quantity, and µSv/h a rate. One point cannot determine area coverage or personal dose history.",
  monitoring:"A gate dose-rate result and a bench count-rate result concern different quantities and methods. Record each separately. Keep the waiting area marked unmeasured, name the team responsible for clarification, and set a review point.",
  integration:"Name the decision authority, qualified advice, protection priority, affected partners and an observable trigger for each case. Document unnecessary delay and unresolved assumptions.",
  "island-brief":"Separate observed facts from gaps. Identify who can authorize transport, who accepts reception, what fallback will be verified, and when the decision will be reviewed."
};

function monitoringComparison(){
  const pairs=register.monitoringExactTextMatches;
  const d2=register.decks.find(d=>d.id==="d2-monitoring");
  const d3=register.decks.find(d=>d.id==="d3-monitoring");
  const locations=d=>d.slides.filter(slide=>!pairs.some(pair=>pair[d.day===2?"day2":"day3"]===slide.page)).map(slide=>"p. "+slide.page+" "+slide.topic).join("; ");
  return '<details><summary>How the two monitoring decks are combined</summary><p>'+pairs.length+
    ' exact extracted-text matches share this mission. Visual equivalence remains open for review.</p><p>'+esc(d2.file)+
    ' unmatched: '+esc(locations(d2))+'</p><p>'+esc(d3.file)+' unmatched: '+esc(locations(d3))+
    '</p><ol>'+pairs.map(pair=>'<li>Day 2 p. '+pair.day2+' ↔ Day 3 p. '+pair.day3+'</li>').join("")+'</ol></details>';
}
