"use strict";
const sources = [
["IAEA GSR Part 7 · Requirements for preparedness and response","https://nucleus.iaea.org/sites/nss-oui/Published%20Collections/m_0fce2a40-ac12-4db9-ad3b-e4bfc93f678e/m_0fce2a40-ac12-4db9-ad3b-e4bfc93f678e__27_0.Html"],
["IAEA · Manual for First Responders to a Radiological Emergency","https://www-pub.iaea.org/MTCD/Publications/PDF/EPR_FirstResponder_web.pdf"],
["IAEA GSG-14 · Public communication arrangements","https://www-pub.iaea.org/MTCD/Publications/PDF/PUB1902_web.pdf"],
["IAEA · Unified System for Information Exchange in Incidents and Emergencies","https://nucleus.iaea.org/Pages/usie.aspx"],
["IAEA · Response and Assistance Network","https://www-pub.iaea.org/MTCD/Publications/PDF/EPR-RANET2018web.pdf"],
["IAEA GSG-11 · Termination of an emergency","https://www-pub.iaea.org/MTCD/Publications/PDF/PUB1796_web.pdf"],
["CDC · Self-decontamination","https://www.cdc.gov/radiation-emergencies/prevention/self-decontaminate.html"],
["IAEA · Radiation units and prefixes","https://www.iaea.org/sites/default/files/radiation0204.pdf"]
];
sources.push(
["IAEA NSS No. 37-G · National framework for nuclear security response","https://www-pub.iaea.org/MTCD/Publications/PDF/P1876_web.pdf"],
["IAEA GSG-2 · Emergency response criteria","https://nucleus.iaea.org/sites/nss-oui/Published%20Collections/m_76287e92-e1c2-4d80-bc8a-a02e1b5a2131/m_76287e92-e1c2-4d80-bc8a-a02e1b5a2131__5_0.Html"],
["IAEA-TECDOC-1092 · Emergency monitoring procedures","https://www-pub.iaea.org/MTCD/Publications/PDF/te_1092_web.pdf"],
["IAEA · Generic Procedures for Medical Response","https://inis.iaea.org/records/qj7hq-cj649"],
["IAEA NSS No. 22-G · Radiological crime scene management","https://nucleus.iaea.org/sites/nss-oui/Published%20Collections/m_963f1432-389a-4071-a14e-d9f2d87cc657/m_963f1432-389a-4071-a14e-d9f2d87cc657__9_0.Html"],
["IAEA EPR–Exercise · Prepare, conduct and evaluate exercises","https://www-pub.iaea.org/MTCD/Publications/PDF/Exercise2005_web.pdf"],
["IAEA · Fukushima Daiichi emergency preparedness and response lessons","https://www-pub.iaea.org/MTCD/Publications/PDF/IAEA-REP-EPR_web.pdf"]
);
const lessons = [
["Foundations","Radiation from scratch","Start with radiation, radioactive material and contamination.",[
["What is radiation?","Radiation is energy travelling as waves or particles. Ionizing radiation can remove electrons from atoms. Alpha and beta radiation are particles. Gamma rays and X-rays are waves. How radiation reaches a person and how far it penetrates depend on its type, energy and surroundings."],
["Exposure and contamination","Exposure means radiation reaches you, like light from a lamp. Contamination means radioactive material is somewhere it should not be, like powder on a sleeve. A sealed source can expose people even when its material stays contained. Internal contamination can occur when radioactive material is inhaled, swallowed or enters a wound."],
["Read the unit before interpreting the number","Becquerel (Bq) describes activity, or decays per second. Gray (Gy) describes energy absorbed per kilogram. Sievert (Sv) is used for radiation protection quantities that account for radiation type and, for effective dose, tissues affected. A reading in microsieverts per hour describes a rate at a place and time. The activity of a source alone does not tell you a person's dose."]
],"A meter reading near an intact source may show radiation in the area. A contamination survey answers a separate question about radioactive material on a surface.",["After an ordinary medical X-ray, what happened?","You were exposed to X-rays.","Radioactive powder was deposited on your skin.","Your clothes became a sealed source.",0,"The machine exposes you while it operates. An ordinary X-ray does not deposit radioactive material."],[1,7]],
["Day 1","Why we prepare and who does what","Understand the purpose of emergency preparedness and response (EPR).",[
["The goals of response","Regain control, save lives, treat injuries, reduce radiation risks and keep the public informed. Plans also address disruption, protection of property and the environment, and the eventual return to normal activities."],
["Roles and interfaces","An operator or source owner provides information about the material and event. Incident command coordinates field response. Radiological specialists interpret measurements and advise on safeguards. Health teams manage medical care. Police investigate possible crimes. Public information staff coordinate warnings. The plan identifies who has authority for each decision."],
["Safety, security and international support","A missing source is both a potential radiation hazard and a security concern. Share necessary safety information while following evidence and information-handling arrangements. The IAEA Incident and Emergency Centre supports international coordination. USIE is an official information exchange channel for designated users. RANET helps arrange specialist assistance requested through authorized State channels."]
],"For a Maldives planning discussion, confirm the designated national contact, who covers it after hours and which competent authority can approve a request for assistance.",["A field officer identifies a need for overseas specialist support. What next?","Post an official international notification personally.","Report the gap through command and the authorized national route.","Wait until recovery ends.",1,"Field officers can describe the gap, urgency and support needed. The authorized national channel handles the official request."],[0,3,4]],
["Day 2","Hazards, plans and activation","Turn plausible emergencies into plans people can use.",[
["Build a planning basis","A hazard assessment asks what events could happen, who might be affected and what capabilities would be needed. Consider sources in hospitals, industry and transport as well as emergencies originating abroad. The IAEA uses five emergency preparedness categories for planning. Category IV includes activities that could lead to an emergency in an unforeseeable location. Category V addresses areas in a State affected by planning zones or distances of facilities in another State."],
["Recognize, notify, activate","Recognize a missing source report, credible radiation alarm, damaged labelled package or other warning sign. Notify the designated dispatcher or authority and state the location, time, observations, people at risk and support required. Activation calls out the roles and facilities needed under the plan."],
["Plan, procedure and response facilities","A plan establishes responsibilities and coordination. A procedure tells a specific role what to do and record. Separate field command, emergency coordination, medical reception and public information as the plan requires. The command post and staging area need safe locations, access and communications. The incident boundary may change with qualified assessment."]
],"For an island harbour, test who receives the first call, who can request a qualified survey and where personnel stage while that team is in transit.",["What makes a reporting procedure usable?","A list of all known radiation sources worldwide.","A named recipient, backup channel and minimum report fields.","A single phone number without backup.",1,"An actionable procedure tells the caller who needs the report and what to do if the first channel fails."],[0,1]],
["Day 2","First response and worker protection","Recognize the priorities and know when specialists are needed.",[
["First priorities","Report promptly, control access from a safe position, alert incident command and get radiological support. Coordinate urgent lifesaving care with trained responders under the emergency plan. Notify the receiving hospital early if contamination is possible."],
["Protect responders and helpers","Before a task, clarify who authorizes it, what training and instruments are needed, who tracks exposures and where the exit and reassessment points are. Time, distance and suitable shielding help reduce external dose. Protective clothing can help limit contamination. It generally provides little protection against penetrating gamma radiation."],
["Brief, track and follow up","A dosimeter helps track an individual's exposure. Record assignment, entry and exit and relevant readings. Brief helpers, match tasks to their training, and keep spontaneous volunteers in assigned safe roles. Use approved task-specific guidance and qualified advice for operational limits and worker follow-up."]
],"The same perimeter cannot be applied to every incident. The plan, scene conditions and technical measurements guide initial access control and its revision.",["A colleague says gloves make a gamma radiation field safe. How should you respond?","Gloves can help with contamination control, and gamma protection needs separate measures.","Gloves shield all penetrating radiation.","A dosimeter provides shielding.",0,"PPE and dosimetry serve different purposes. An authorized task also needs an assessment of external dose and suitable controls."],[0,1]],
["Day 2–3","Emergency monitoring","Understand what a reading can tell the incident team.",[
["Define the measurement question","An area survey estimates dose rate at a point. A contamination survey looks for radioactive material on people, equipment or surfaces. Sampling can help assess environmental material through laboratory analysis. The question determines the instrument and method."],
["Readings need context","Record the time, exact location, instrument, unit, background and survey geometry where relevant. A count per second is specific to the detector and measurement setup. It cannot be substituted directly for a dose rate."],
["Use results to revise decisions","The radiological team interprets readings, uncertainty and coverage. A survey map helps command review access, protection and follow-up. An unmeasured area, a single reading or an unsuitable instrument leaves uncertainty."]
],"Training arithmetic: a steady 4 µSv/h for half an hour gives 2 µSv in the quantity being estimated. Real incident readings can change with location and time, and a personal dose assessment requires suitable data.",["What is missing from the report 'the reading was 35'?","Nothing if it sounds urgent.","Units, location, time and measurement context.","Only the name of the officer.",1,"The number is ambiguous without its unit and context. Clarify the instrument and what was measured before drawing conclusions."],[1,7]],
["Day 3","Contamination, care and evidence","Follow the path from scene control to hospital and forensic coordination.",[
["Limit transfer and protect care","Radioactive material can transfer on clothing, footwear or equipment. Use a managed route for entry, exit and monitoring. Alert the hospital to possible contamination and immediate clinical needs. Urgent lifesaving care takes priority while the team applies feasible precautions."],
["What decontamination means","Decontamination removes radioactive material. For public self-decontamination when advised, careful removal of outer clothing and gentle washing can reduce material on the body. Specialist staff decide how to assess wounds, internal contamination, affected equipment and waste."],
["Radiological and forensic teams","Preserve the scene where feasible. Police and radiological advisers agree safe access and handling before moving potential evidence, subject to urgent protective needs. Record what moved, when, where, why, by whom and who next took custody. Chain of custody is the documented history of control over an item."]
],"When handing a patient over, distinguish symptoms, possible exposure and confirmed measurements. Each piece of information affects a different part of care.",["A seriously injured patient may have contamination. What should the receiving team prioritize?","Defer urgent care until all surveys are complete.","Urgent care with feasible contamination precautions and early notification.","Assume the symptoms prove radiation injury.",1,"Life-threatening injuries need urgent care. Clinical assessment and radiological characterization can proceed with coordinated precautions."],[0,1,6]],
["Day 3","Drills, exercises and evaluation","Practise decisions and turn findings into changes.",[
["Pick the format for the objective","A drill rehearses a specific skill such as notification or instrument checks. A tabletop uses discussion and timed updates, called injects, to examine decisions. A functional or field exercise can test coordination and real-time performance with more simulation or deployment."],
["Evaluate what people actually did","Set observable objectives before play. Record times, actions and decision evidence during the exercise. Debrief participant experience and compare execution with the objective. Identify contributing causes before choosing corrective actions."],
["Close the loop","Assign an owner, target date and evidence of completion for each improvement. Retest the capability. If the hospital was informed late, test an updated notification procedure and record elapsed time from dispatch to confirmed receipt."]
],"Example objective: an island responder sends a complete initial report through a backup channel and receives confirmation during a simulated primary-channel failure.",["Which is an actionable improvement?","Improve coordination as soon as possible.","Name the plan owner, revise the call tree by an agreed date and retest receipt.","Hold another exercise with no objectives.",1,"A specific change, owner, date and retest lets the team verify the capability improved."],[0]],
["Day 4","Public warnings and trust","Give clear, coordinated information that people can act on.",[
["Requirement 10 and paragraph 5.69","Requirement 10 calls for arrangements to promptly warn people who are or may be affected and give protective instructions. Paragraph 5.69 under Requirement 13 calls for useful, timely, accurate, clear and suitable information even when usual channels fail or are overloaded."],
["Write the first update","State what is confirmed, what is still under assessment, what people in the affected area should do and when or where the next update will come. Coordinate approval in advance. Use plain language and plan for different languages, accessibility needs and backup channels."],
["Respond when trust is low","Acknowledge concerns and show how information was checked. Update earlier statements openly when evidence changes. Use established local channels or trusted partners to relay the same verified instructions. Track questions and rumours, correct material errors and keep updates predictable."]
],"Draft a Dhivehi-first alert for an island exercise and an English version for visitors. Identify how the same instruction reaches people if mobile data is unavailable.",["Which first statement is most useful?","There is zero risk, so no further statement is needed.","A possible hazard is being assessed near the loading area. Keep clear of the marked area. We will update at 16:00.","A rumour says the whole island is contaminated.",1,"It identifies the place, gives a practical instruction and states when verified information will follow."],[0,2]],
["Day 4","Integrated response and recovery","Use one operating picture across agencies and through handover.",[
["Coordinate across disciplines","Keep confirmed information, gaps, priority decisions and review triggers in one common picture. Name a lead for each decision and agree who has authority over access, patient movement, public warnings and evidence. Record unresolved conflicts and escalate them promptly."],
["Transition when conditions support it","A secured source removes one immediate problem. Consider remaining contamination, monitoring coverage, medical follow-up, evidence custody, waste arrangements and criteria for access. The competent authority reviews the evidence and records retained controls and recovery ownership."],
["Learn from case studies","The Goiânia accident illustrates how an abandoned source can reach the public and how contamination can affect people, healthcare and communities. The broader planning lesson is to link source control, medical readiness, monitoring and communications before a crisis."]
],"The MERIDIA exercise lets you practise balancing healthcare, access, evidence and public confidence on one continuing board.",["What should happen when the source is secured?","Lift every restriction automatically.","Review the evidence, document the handover and retain justified controls.","Wait for the criminal case to close before planning recovery.",1,"Residual hazards and longer-term responsibilities may remain. Transition is a documented decision with review criteria."],[0,5]],
["Apply it","Prepare for an island response","Translate international guidance into questions for your unit and partner agencies.",[
["Confirm the actual national arrangements","Verify the designated lead authorities, the 24-hour alert route, the national radiation adviser, the IAEA contact point and who approves public messages. Confirm which decisions can be taken locally and which must be escalated. Record the names and backups in controlled plans."],
["Check response across water and between islands","Identify the nearest trained survey team, suitable instruments, laboratory route, receiving hospital and transport alternatives. Agree what can be done locally before help arrives and who approves movement of patients, samples or evidence."],
["Test one coordination problem","Walk through a fictional suspect-source report at a harbour. Give one person responsibility for the initial report, then simulate a communications failure and a hospital requesting information. Record the delay, cause and corrective action."]
],"Use this lesson to build a local verification list. The agencies and authorities in the exercise are generic roles for training purposes.",["What should you verify before assigning an actual response duty?","The approved authority, contact route and backup for the duty.","Which agency is named in the fictional case.","Who has the most senior rank in any organization.",0,"A real task depends on the approved national and local arrangements, resources and assigned authority."],[0,1,3,4]]
];
lessons[0][3].push(["Where the material goes","A source may remain sealed or release material into air, water or onto surfaces. Half-life describes decay, while environmental movement and cleanup also affect how long contamination remains. Health effects depend on dose, the organs affected and how quickly the dose is received. Symptoms alone do not identify radiation injury."]);
lessons[1][3].push(["Set up coordination before the emergency","The workshop pairs GSR Part 7 with nuclear security guidance. A national coordinating mechanism brings plans together. The regulator, source operator, emergency services and security authorities coordinate notification, activation, scene access and recovery handover. Develop arrangements for accidental and deliberate events, and agree how to share actionable information that may be sensitive."]);
lessons[2][3].push(["Understand the decision tools","An emergency action level (EAL) is a predefined indicator used to classify an emergency or activate arrangements in the relevant plan. An operational intervention level (OIL) is a measurable value used to support a protective action decision in defined conditions. For example, an operator may activate arrangements on observing a defined facility condition, while authorities may later use a field monitoring result to review protection."]);
lessons[3][3].push(["Keep urgent work moving together","Notification, access control, medical coordination and specialist mobilization can proceed concurrently. A unified command and control structure gives participating organizations common objectives, a shared communications plan and a common log. Operations delivers tasks, planning maintains the picture, logistics supplies people and equipment, and administration tracks records and costs."]);
lessons[4][3].push(["Early surveys and specialist follow-up","A rapid survey helps find where more work is needed. Later monitoring can use repeated measurements, air samples or laboratory analysis. Mapping coverage and uncertainty lets others see which areas were checked, when measurements were taken and which conclusions are still provisional."]);
lessons[5][3].push(["Set up a controlled route","Think through reception, triage, monitoring, decontamination and release or referral. Assign trained personnel to keep clean and potentially contaminated movement separate. Arrange privacy, clean clothing, family support, records and an approved method for managing contaminated items and waste."]);
lessons[6][3].push(["Different exercise jobs","Players respond as they would under the plan. Controllers introduce events and manage exercise timing. Evaluators record observable performance against criteria. A short immediate debrief captures impressions. The formal evaluation checks those impressions against observations and assigns follow-up."]);
lessons[7][3].push(["Four parts of a holding statement","The workshop uses the 4 W model: what we know, what we are doing and asking people to do, how we show we care, and when we will be back with an update. Prepare and test message templates and fallback channels before an emergency."]);
lessons[8][3][2]=["Learn from past emergencies","The workshop used Fukushima Daiichi to discuss early decisions under uncertainty, individual monitoring and dialogue with communities. Other recurring lessons included delayed recognition, fragmented alerts, worker protection, psychosocial effects and unclear recovery ownership. Translate each lesson into an exercise objective or an assigned plan improvement."];
lessons[8][3].push(["Six coordination problems to test","Practise joint access decisions, urgent care with evidence preservation, decisions under uncertainty, alignment of radiological and security boundaries, communications under pressure, and sustained operations across shift changes. Use an agreed reporting format, confirmed receipt and a handover log to preserve continuity."]);
const injects = [
["Hospital and media","Three people independently arrive at hospital. Their exposure and contamination status are unknown. A journalist asks whether the city is at risk.",[
["Assess and triage patients with feasible contamination precautions","Hospital medical lead"],
["Agree safe patient flow and link the hospital with radiological specialists","Hospital incident lead"],
["Give a coordinated initial statement and a time for the next update","Public information lead"]
],"Check patient histories, monitoring results and possible transfer. Reassess if contamination is confirmed beyond the scene or new affected patients arrive."],
["Access and evidence","Contamination remains localized. Restrictions affect nearby businesses. Police find an item of potential evidential interest with unknown contamination status.",[
["Review access restrictions using boundary surveys and agree reopening criteria","Incident authority"],
["Agree supervised safe handling and custody before moving the item","Police or forensic lead, with radiological advice"],
["Explain the restrictions and review process to affected businesses","Business liaison lead"]
],"Verify the boundary survey and the object's assessment. Reassess if findings extend beyond the boundary, identify a hazardous item or change the investigation."],
["Recovery handover","The source has been secured. Specialists are still assessing residual contamination and police are continuing the investigation.",[
["Review readiness for recovery and specify controls that stay in force","Incident coordination authority"],
["Continue health and environmental monitoring and document follow-up","Designated health or environmental lead"],
["Document handover of residual hazards, recovery tasks and evidence custody","Transition coordinator"]
],"Confirm residual survey coverage, release criteria, waste arrangements and follow-up ownership. Reassess if a survey finding changes or source control is lost."]
];
const terms = {
"Activity (Bq)":"The number of radioactive decays per second. One becquerel equals one decay per second.",
"Absorbed dose (Gy)":"Radiation energy deposited per kilogram of material.",
"Chain of custody":"The documented history of who controlled an item, when it changed hands and under what conditions.",
"Contamination":"Unwanted radioactive material on or inside a person, object or place.",
"Decontamination":"Removing radioactive material from a person, object or place.",
"Dose rate":"Dose per unit of time, such as microsieverts per hour.",
"Dosimeter":"An instrument used to measure or estimate personal radiation exposure in a specified quantity.",
"EOC":"Emergency operations centre. It supports coordination, information sharing and resources beyond the immediate scene.",
"EPR":"Emergency preparedness and response.",
"EAL":"Emergency action level. A predefined, observable condition used in emergency classification or activation arrangements.",
"Exposure":"Being subjected to radiation from a source outside or inside the body.",
"Half-life":"Time needed for half of the radioactive atoms of a particular radionuclide to decay.",
"IEC":"The IAEA Incident and Emergency Centre.",
"Incident command":"The designated arrangements for directing and coordinating the response at an incident.",
"Inject":"New information introduced during an exercise to test how participants respond.",
"Operational intervention level (OIL)":"A predetermined measurable level used to help decide whether a corresponding protective or response action is warranted in specified circumstances.",
"RANET":"The IAEA Response and Assistance Network for international specialist assistance.",
"Radiological assessor":"A specialist who assesses radiation hazards and advises on protective and response actions.",
"Sealed source":"Radioactive material enclosed or bonded so it stays contained under its intended conditions of use.",
"Sievert (Sv)":"Unit for equivalent dose, effective dose and certain operational radiation protection quantities.",
"Survey":"A systematic measurement or assessment, such as checking the dose rate across an area.",
"Trigger":"An observable finding or condition that prompts review or a change in action.",
"USIE":"Unified System for Information Exchange in Incidents and Emergencies, an official IAEA information exchange portal."
};
const main = document.querySelector("#main");
const key = "radiological-classroom-v1";
let data = {done:{},board:{},current:0,stage:0,positions:{},assessment:{},exercise:{}};
try {const stored = JSON.parse(localStorage.getItem(key)); if(stored) data={...data,...stored};} catch {}
const toolkit = [
["standards","GSR Part 7","Requirements","What must the emergency system be able to do?",[
["Read first","Requirement 1 covers an integrated emergency management system. Requirement 4 connects hazard assessment to planning. Requirement 7 covers recognition, notification and activation. Requirement 11 covers emergency workers and helpers. Requirement 19 covers analysing emergencies and improving arrangements."],
["Public communication","Requirement 10 covers prompt warnings and protective instructions for people who may be affected. Requirement 13 covers communication throughout the emergency. Paragraph 5.69 requires arrangements to keep useful and reliable information flowing even if usual channels are damaged or overloaded."],
["Workshop application","For the missing-source scenario, trace each requirement to a capability: a 24-hour reporting channel, an activation authority, a trained radiation adviser, arrangements for workers, and a way to warn people promptly."]
],0],
["command","NSS No. 37-G","Security coordination","How do security and emergency response authorities work together?",[
["Read first","A national framework assigns roles, decision authority and coordination arrangements. The security response and radiological response can run concurrently, with joint decisions on access and agreed ways to share sensitive information."],
["Workshop application","A missing source may create a hazard before its disappearance is understood. Keep the police investigation, radiation assessment and public protection coordinated, identify who approves access, and note who resolves disagreements."]
],8],
["first","EPR–First Responders","Scene action","What should the first teams organize while technical help is on the way?",[
["Read first","Use the role-based action guides to see what incident command, police, medical teams and other responders need to coordinate. The supporting instructions explain scene setup, personnel protection, public monitoring and decontamination."],
["What to take from it","Identify hazards, notify command, manage access, coordinate lifesaving care and request technical support. Prepare safe routes for responders and patients and confirm how the receiving hospital will be alerted. Work through these priorities in parallel where feasible."],
["Workshop application","When an unverified container is reported, record what is known, who may be at risk and which specialist capabilities are needed. Apply the approved local plan and reassess the boundary as qualified information becomes available."]
],1],
["criteria","GSG-2","Protective decisions","How does an observation or measurement lead to an action?",[
["Read first","A generic criterion gives a radiation-protection basis for action. An emergency action level (EAL) is a predefined observable indicator used for emergency classification or activation in the applicable plan. An operational intervention level (OIL) is a measurable trigger that corresponds to a generic criterion."],
["Workshop application","A missing-source report may trigger notification and preplanned response actions. To review a boundary after a survey, the specialist checks whether the correct quantity and instrument were used and whether the approved operational criterion applies to this scenario. Different survey questions require different criteria."],
["Reading note","GSG-2 was written to support GS-R-2, which GSR Part 7 superseded. Read it alongside GSR Part 7 and use the criteria adopted in the applicable plan."]
],9],
["monitoring","IAEA-TECDOC-1092","Monitoring","What should a measurement team report so someone can make a decision?",[
["Read first","Start with the decision the measurement will support. Area dose rate, surface contamination and the activity concentration in a sample answer different questions. A useful record includes the place, time, instrument, reading, units and the conditions in which it was taken."],
["Workshop application","If one measurement near a container is elevated, record what was actually measured and where. Ask the radiological team what a boundary survey needs to cover and which gaps remain. Plot surveyed locations so command can see the limits of the evidence."],
["Reading note","Use this technical reference to understand monitoring design and information flow. Field teams use current approved methods, instruments and criteria."]
],10],
["medical","IAEA Generic Procedures for Medical Response","Patient care","What does the receiving hospital need to know?",[
["Read first","Plan early notification, triage, patient movement, contamination control and specialist consultation. Share urgent clinical needs, suspected contamination or exposure, any verified readings and actions already taken. Preserve uncertainty in the handover."],
["Workshop application","In MERIDIA, three people arrive independently. The hospital assesses them and provides urgent care while it coordinates contamination precautions and assessment. Symptoms, contamination checks and exposure history answer different clinical questions."]
],11],
["evidence","NSS No. 22-G","Evidence","How can teams preserve evidence while protecting people?",[
["Read first","Coordinate scene access between law enforcement and the radiological team. Life safety takes priority. When an item must be moved, document its location and condition where feasible and preserve the record of its custody."],
["Workshop application","If an item may be contaminated, agree who can authorize access, assess the item and accept custody. Record the decisions and identify the receiving team before transfer."]
],12],
["exercise","EPR–Exercise","Exercises","How do you tell whether response arrangements work?",[
["Read first","Define what performance you want to see, build a scenario and injects to test it, then capture objective evidence. Debrief, assign each corrective action an owner and due date, and verify implementation in a later exercise."],
["Workshop application","For an island tabletop, test whether a complete report reaches the agreed recipient through a backup route and receives confirmation. Record elapsed time, omissions and why they happened."]
],13],
["public","GSG-14","Public information","What information will help people take the right action?",[
["Read first","Plan audiences, approval, trusted relays and backup channels before an emergency. The workshop’s four-part message covers what we know, what we are doing, how we show we care and when we will update. Translate technical findings into specific action without guessing about unmeasured areas."],
["Workshop application","For the hospital inject, explain that authorities are assessing an incident, give any verified instructions that apply to affected people, acknowledge concerns and specify the next update. Where trust is low, provide the basis for the instruction and use established local channels to relay it."]
],2],
["international","USIE and RANET","International coordination","Which tool shares urgent information and which helps mobilize assistance?",[
["USIE","Designated contact points use the IAEA’s portal to exchange urgent incident and emergency information. Confirm the authorized national route and backup arrangements in advance."],
["RANET","This IAEA network supports specialized assistance on request. Through command, describe the incident, the capability gap, the urgency and the assistance needed so the authorized State channel can act."],
["Workshop application","If an island lacks the required survey or laboratory capacity, report the gap through command. Verify who can approve an international request and who liaises with the IAEA Incident and Emergency Centre."]
],3,4],
["recovery","GSG-11 and Fukushima lessons","Recovery","What needs to be in place before the emergency phase can end?",[
["Read first","Review remaining hazards, justified restrictions, medical follow-up, waste arrangements, public communication and responsibility for longer-term work. The competent authority determines when the applicable termination conditions have been met."],
["Workshop application","In the final MERIDIA inject, source security is confirmed while residual contamination remains under assessment. Record the criteria for revising access, the organization receiving each follow-up task and the trigger for reopening the decision."],
["Learn from experience","The IAEA Fukushima review helps explain why decisions under uncertainty, communications with affected communities and a planned transition matter. Convert those lessons into a specific preparedness action you can test."]
],5,14]
];
const lessonTools=[["criteria"],["standards","command","international"],["standards","criteria"],["first","standards","command"],["monitoring","criteria"],["first","medical","evidence"],["exercise"],["public","standards"],["command","recovery"],["international","exercise","command"]];
const injectTools=[["medical","public"],["monitoring","evidence"],["recovery"]];
function toolLinks(ids){
  return '<div class="actions">'+ids.map(id=>'<button data-tool="'+id+'">'+toolkit.find(item=>item[0]===id)[1]+'</button>').join("")+'</div>';
}
let saved = true;
const esc = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const doneCount = () => lessons.filter((_,i)=>data.done[i]).length;
function persist(){
  try{localStorage.setItem(key,JSON.stringify(data));saved=true;}
  catch{saved=false;}
  const status=document.querySelector("#save-status");
  if(status)status.textContent=saved?"Saved in this browser.":"Browser storage unavailable. Download your report to keep your work.";
}
const groups=[["facts","Situation","Record confirmed facts, unknowns and what changed."],["coord","Coordination","Name the parties, what they exchange and the reason for changes. Mark each link established (solid) or proposed (dashed)."],["gaps","Gaps and triggers","Write what you still need to know and which observable finding would change a decision."]];
const decisionFields=[["action","Action"],["lead","Accountable lead"],["support","Support"],["reason","Reason"],["evidence","Evidence used"],["open","Open issue or dependency"],["review","Review trigger"]];
const finalFields=[["interface","Unresolved response–security interface","Name the competing needs, interim arrangement and escalation route."],["improve1","Improvement 1","State a change and who should own it."],["improve2","Improvement 2","State a second practical change."]];
const field=(key,label,help="")=>'<label class="field">'+label+(help?'<span>'+help+'</span>':'')+'<textarea data-note="'+key+'">'+esc(data.board[key])+'</textarea></label>';
const navButton=(route,label,active=false)=>'<button data-route="'+route+'"'+(active?' aria-current="page"':'')+'>'+label+'</button>';
const pageNav=(items,label)=>'<nav class="actions page-nav" aria-label="'+label+'">'+items.join("")+'</nav>';
const heading=(label,title,description="")=>'<p class="eyebrow">'+label+'</p><h1>'+title+'</h1>'+(description?'<p>'+description+'</p>':'');
const panel=content=>'<section class="panel">'+content+'</section>';
const courseGroups=[
  ["Foundations",[0]],["Day 1",[1]],["Day 2",[2,3,4]],["Day 3",[4,5,6]],["Day 4",[7,8]],["Apply it",[9]]
];
const missionBriefs=[
  "Tell exposure and contamination apart.","Decide who owns each part of a response.",
  "Turn an initial report into a coordinated response.","Brief workers and helpers before an assignment.",
  "Read survey evidence and spot what is missing.","Prepare a handover for care and evidence teams.",
  "Turn an exercise finding into a change you can test.","Draft a public update people can act on.",
  "Assign ownership for the move into recovery.","Connect transport, specialists and a receiving team."
];
function missionScore(i){
  return assessment(i).filter((question,n)=>data.assessment[i]?.[n]===question[2]).length;
}
function home(){
  const scores=lessons.map((_,i)=>missionScore(i));
  const cleared=scores.filter(score=>score===3).length;
  const stars=scores.reduce((total,score)=>total+score,0);
  const next=scores.findIndex(score=>score<3);
  const active=next<0?0:next;
  const resume=data.lastDeck;
  main.innerHTML='<section class="panel mission-hero">'+heading("IAEA workshop companion","Radiological Response Classroom",
    "Choose a mission, explore the lesson, then test your decisions. Use what you learn in the MERIDIA tabletop.")+
    '<div class="mission-stats"><span><strong>'+cleared+' / '+lessons.length+'</strong> missions mastered</span>'+
    '<span><strong>'+stars+' / '+(lessons.length*3)+'</strong> mastery stars</span></div>'+
    '<progress class="progress" max="'+(lessons.length*3)+'" value="'+stars+'" aria-label="Mastery stars"></progress>'+
    pageNav([resume===undefined?navButton("lesson/"+active+"/0","Start "+lessons[active][1]):resumeDeck(resume),
      next<0?navButton("practice","Play MERIDIA tabletop"):""],"Continue learning")+'</section>'+
    '<section aria-labelledby="mission-map-title"><div class="section-head"><h2 id="mission-map-title">Mission map</h2>'+
    navButton("course/0","Browse by workshop day")+'</div><ol class="mission-map">'+
    lessons.map(([,title,,sections],i)=>{
      const score=scores[i], started=score>0||data.positions[i]!==undefined||Object.keys(data.assessment[i]??{}).length>0;
      const status=score===3?"Mastered":started?"In progress":data.done[i]?"Earlier check passed":"Ready";
      const challenge="lesson/"+i+"/"+(sections.length+1);
      return '<li class="card mission-card'+(i===next?' mission-next':'')+'"><span class="mission-status">'+
        (i===next?'Suggested next · ':'')+status+'</span><h3>'+title+'</h3><p>'+missionBriefs[i]+'</p>'+
        '<span class="mission-stars" aria-label="'+score+' of 3 mastery stars"><span aria-hidden="true">'+
        '★'.repeat(score)+'☆'.repeat(3-score)+'</span> '+score+' / 3</span>'+
        pageNav([navButton("lesson/"+i+"/0","Learn"),resumeDeck(i),navButton(challenge,score===3?"Review challenge":"Play challenge")],"Mission actions")+
        '</li>';
    }).join("")+'</ol></section>'+
    '<div class="split">'+[["practice","MERIDIA tabletop","Work through three incident updates and build a response report."],
      ["toolkit","Reference toolkit","Find the guidance behind a decision."],["terms","Glossary","Look up unfamiliar terms."]]
      .map(([path,title,description])=>panel('<h2>'+title+'</h2><p>'+description+'</p>'+navButton(path,"Open "+title))).join("")+'</div>';
}
function course(group){
  const [day,ids]=courseGroups[group];
  main.innerHTML=panel(heading("Course",day)+pageNav(courseGroups.map(([label],i)=>navButton("course/"+i,label,i===group)),"Workshop days"))+
    '<div class="grid">'+ids.map(i=>{const [,title,description]=lessons[i];return panel('<h2>'+title+'</h2><p>'+description+'</p>'+(data.done[i]?'<p class="muted">Check passed</p>':'')+pageNav([navButton("lesson/"+i+"/0","Open lesson"),resumeDeck(i)],"Lesson formats"));}).join("")+'</div>';
}
const lessonExamples = [
[
["Think of a speaker sending sound across a room. Energy travels from the speaker to your ears. Radiation also carries energy, although it is physically different from sound. Some radiation comes from nature, while machines such as X-ray equipment can produce it when switched on.","The source is where the energy comes from. The radiation is the energy travelling away."],
["Imagine standing beside a lamp, then getting flour on your sleeve. The light stops reaching you when you walk away. The flour travels with you. A radioactive substance on clothing can travel with it, while radiation from an external source reaches you without having to transfer any material.","A person can be exposed without being contaminated. Radioactive material inside the body can continue to expose the person."],
["Imagine a hose. How fast the tap is running and how much water ends up in a bucket are different questions. In radiation, becquerels describe how quickly atoms decay. Grays describe energy absorbed. Sieverts describe certain radiation protection quantities. A rate adds a time unit, such as per hour.","Read the unit before comparing two numbers. Activity alone does not tell you the dose a person received."],
["Imagine a jar with 16 tokens. If half the original unstable atoms remain after one half-life, about eight tokens are left in this picture. After another half-life, about four remain. That picture tracks decay. Wind, water, movement and cleanup can also change where material is found.","Radioactive decay and movement through the environment are different processes."]
],
[
["Think of a fire drill. Before the alarm, people practise where to go and who checks the rooms. During a real incident, they use that plan, help people in danger and adjust as more becomes known. Afterwards, they decide how to return safely.","Preparedness builds the ability to act. Response uses that ability. Recovery manages what comes afterwards."],
["Imagine a missing package at a harbour. The owner explains what is missing. The radiation specialist explains what the readings mean. The hospital prepares to receive patients. Police investigate the loss. Incident command brings those facts together so teams can act on one picture.","A handoff transfers information or responsibility. Ask who sends it, who receives it, and how they confirm receipt."],
["There can be two urgent questions at once: how to protect people, and what happened to the source. A missing item can call for safety action before its disappearance is explained. If specialized help is needed, field teams describe the gap to their authorized national route.","USIE supports official information exchange. RANET supports arranging specialist help on request."],
["A plan can look fine on paper until two teams both think the other one is making the call. Practise who reports first, who can authorize access, and who can approve information for the public. Agree which details teams need to share promptly and which require controlled handling.","Set the handoffs and backup contacts before an emergency."]
],
[
["Picture three cases: a missing package in transit, an incident inside a facility, and a release abroad. Each creates different demands for people, instruments and communications. Compare plausible cases before you decide which resources to prepare.","Hazard assessment asks what could happen, who could be affected and what capabilities you would need."],
["A useful first message is like giving directions to someone who has never been there. Give the place, time, what you saw, who may need help and how to reach you. Ask for confirmation that the message was received. Use the backup route if the plan calls for it.","Recognize the sign, notify the right person, then activate the actions the plan assigns."],
["A school emergency plan names who leads and where people gather. A teacher’s procedure lists what to do, whom to contact and what to record. An emergency command post coordinates decisions, while a staging area organizes resources waiting for an assignment.","A plan assigns responsibilities. A procedure helps someone carry them out."],
["Imagine a facility has agreed in advance that a particular equipment condition starts its emergency procedure. That is the type of sign an EAL can use. Later, a suitable field measurement can help experts judge whether a protection measure is needed using an approved OIL.","An EAL helps classify or activate. An OIL connects a suitable measurement to a response decision under specified conditions."]
],
[
["If a suspicious labelled package is reported, the first report gives the location and observed facts. Command can request trained help while arranging safe access control and alerting the receiving hospital if people may need care.","Start several protective actions in parallel. Each team needs one clear task and a way to report back."],
["Imagine the difference between a raincoat and a wall. A raincoat keeps material off your clothes. A suitable barrier may reduce radiation reaching you. Responders use approved measures for the hazard, including time, distance and suitable shielding for external radiation.","Protective clothing helps control contamination. A dosimeter tracks exposure. Their jobs are different."],
["Before a job, the team needs to know its task, who authorized it, where to report and when to stop or reassess. During the job, command keeps track of people and their assignments. Afterwards, supervisors record readings and arrange follow-up as appropriate.","Brief before, track during and review after. Give helpers roles appropriate to their training."],
["Imagine a shared scoreboard that shows who is doing what. One team manages access, another coordinates care, and another requests specialists. The shared log shows what each team has reported and what needs a decision next.","Unified coordination connects work happening at the same time."]
],
[
["Imagine choosing between a thermometer and a rain gauge. Both give numbers, but they answer different questions. A dose-rate meter, a contamination survey and a laboratory sample also answer different questions.","Choose the question first. Then a qualified team chooses the measurement method."],
["A message that says only “35” is missing its meaning. Was it a dose rate or detector counts? Where and when was it measured? What instrument was used? Those details help another team decide whether a comparison is valid.","Send the number together with the unit, time, place, instrument and relevant conditions."],
["Think of a map with some squares coloured and others empty. An empty square means nobody has reported a measurement there. A reading at the gate describes the gate at that time. It cannot establish conditions on every neighbouring street.","Show what was measured and where gaps remain. Qualified specialists assess what the results mean."],
["A first pass can show where extra checks would help. A later survey can cover more locations or repeat checks. Sampling and laboratory analysis can answer questions a quick field reading cannot.","As evidence improves, command can reconsider earlier decisions and record why they changed."]
],
[
["Imagine muddy shoes leaving footprints across a clean floor. Contamination can also move on clothing and equipment. Teams use controlled routes, notify the hospital and apply feasible contamination precautions while urgent patient care goes ahead.","Protect people from transfer while keeping urgent care moving."],
["Think of getting dust off clothing and skin. When public instructions call for it, carefully removing outer clothing and washing gently can remove material from the surface. Specialists manage questions such as wounds, internal contamination and contaminated waste.","Removing material can reduce further exposure from that material. It cannot undo dose already received."],
["Imagine passing an important envelope between teams. Each handoff is recorded so everyone knows where it came from and who holds it now. At a radiological scene, police and radiation specialists coordinate safe access and continuity of evidence.","Record changes where practical. Lifesaving actions take priority."],
["Picture separate lanes with signs so arriving patients, departing patients, clean supplies and potentially contaminated items do not mix unnecessarily. Assign people to manage each lane, with privacy, records and supplies planned in advance.","Agree where people go next and who receives them."]
],
[
["A drill is like practising one pass in a sport. A tabletop is like talking through a match situation and deciding what you would do. A field exercise lets teams practise actions and coordination more directly.","Choose the exercise that tests the skill you want to learn about."],
["Imagine you want to know whether a backup message got through. “It felt slow” is a useful observation. A timestamp, a copy of the message and acknowledgment from the receiver show where the delay occurred.","Decide what counts as success before the exercise. Collect evidence during it."],
["Suppose a call was never acknowledged because no one had the backup number. An improvement should name who updates the contact list, when they will do it, and how a retest proves the new route works.","An improvement needs an owner, a due date and a check."],
["Players make decisions. Controllers supply fresh information, called injects. Evaluators record what happened. A short discussion immediately afterwards captures observations, and the formal review checks them against the exercise objectives.","Different roles help an exercise reveal problems without coaching players through them."]
],
[
["Imagine an island alert about one marked area. People nearby need a clear instruction quickly. They also need reliable updates as facts change, including if the usual mobile channel goes down. Plan an alternate channel ahead of time.","Requirement 10 covers prompt warnings and protective instructions. Paragraph 5.69 addresses useful, reliable information even when normal channels may fail."],
["A simple update could say: “Teams are checking a possible radiation hazard at the loading area. Please keep clear of the marked area. We will update again at 16:00.” This tells people where, what to do and when they will hear more.","State what you know, acknowledge uncertainty and give an action people can follow."],
["If people do not trust the official account, show how the information was checked and what remains unknown. Ask local channels to relay the same verified instruction. Correct mistakes openly and keep the next update predictable.","A trusted relay can help more people hear the message. Trust may still take time to rebuild."],
["A useful first statement answers four questions: what do we know, what are we doing, how do we show we care, and when will we be back? In an exercise, see whether people can repeat the action after hearing the message once.","Practise the four parts before the pressure of a real event."]
],
[
["Think of teams writing on one shared board. Put confirmed facts in one column, unknowns in another, and decisions in a third. Give each decision an owner and a condition that would make the team revisit it.","A shared picture helps people separate evidence from assumptions."],
["Finding and securing the source is a milestone. The team may still need to check affected areas, follow up with patients and decide who manages waste, evidence and access. The handover names who owns each remaining task.","Each remaining hazard or action needs a decision, an owner and a review trigger."],
["A case study is like replaying a difficult match. Ask what people knew at the time, what they learned later and what would help the next team act sooner. The workshop used Fukushima Daiichi to examine early decisions, monitoring and dialogue with communities.","Turn a lesson from the past into a specific action your team can practise."],
["One team may need space to care for people while another needs to protect evidence. The coordination task is to agree priorities, share essential facts, document changes and confirm that the next shift understands what remains open.","Make competing needs visible and agree who can resolve them."]
],
[
["For a fictional harbour report, write three labels: first caller, decision authority and backup contact. Fill them using your approved arrangements when you verify them locally. Check who can request a radiation specialist and who approves a public update.","Confirm roles and call routes before relying on them."],
["Imagine the trained survey team and receiving hospital are on different islands. A transport delay can affect each one differently. Map which support is local, what must travel, what approved alternatives exist and who can authorize each transfer.","Build the plan around transport time, available people and backup communications."],
["Try a short exercise: a harbour report arrives, the main channel fails, and the hospital asks for a confirmed update. Give the exercise one goal, such as getting a complete message through the backup channel and receiving acknowledgment.","Record what happened and agree who will fix any gap you find."]
]
];

const visualLessons = [
["Explore radioactive decay","Choose how many half-lives have passed. The squares show the share of original unstable atoms remaining in a simple model.","decay",[
["At the start","All 16 squares represent the original unstable atoms. This is a model of decay, not a prediction about 16 individual atoms."],
["One half-life","About half of the original unstable atoms remain. A large sample roughly follows this pattern."],
["Two half-lives","Half of the remaining half is one quarter of the original amount."],
["Three half-lives","About one eighth of the original unstable atoms remain. Elapsed clock time depends on which radioactive material is involved."]]],
["Who needs to talk to whom?","Select a role in the fictional harbour response to see what it contributes.","hub",[
["Source owner","Reports what is missing and supplies relevant records to the authorities."],
["Radiation specialist","Explains what survey readings show, what remains unknown and which decisions need technical advice."],
["Health team","Reports patient needs and prepares receiving teams for possible contamination."],
["Police","Investigates the loss and coordinates evidence needs while protective work continues."]]],
["From first sign to action","Select a step to see how a report turns into a coordinated response.","flow",[
["Recognize","A credible report says a labelled package is missing. Record the time, place and exact observations."],
["Notify","Use the designated contact and confirm receipt. Follow the approved backup route if needed."],
["Activate","The authorized decision maker starts the parts of the plan that fit the situation."],
["Review","New evidence may change priorities, access controls or which resources are needed."]]],
["Three different jobs","Explore why these layers of worker protection serve different purposes.","compare",[
["Reduce external dose","Approved measures may use time, distance and suitable shielding. The plan and specialist advice guide their use."],
["Limit contamination","Protective clothing and controlled movement help reduce transfer of radioactive material."],
["Track exposure","A dosimeter helps record exposure. The supervisor connects the record to the person and task."]]],
["Survey coverage map","Select a location. The map shows which questions have been checked and where evidence is missing.","map",[
["Gate · measured","A dose-rate reading answers a question about the gate at the recorded time and under the recorded conditions."],
["Loading area · measured","A surface survey looks for material on the surveyed surface. Its results cannot replace an area dose-rate reading."],
["Waiting area · unmeasured","There is no reading for this area. A blank on the map is an evidence gap."],
["Access road · unmeasured","Check whether this route is relevant to the decision and ask the technical team what coverage is needed."]]],
["Two tasks at the same time","Follow what the teams are trying to protect as a patient moves into care.","flow",[
["Alert the hospital","Send the urgent clinical need and any confirmed facts or concerns about possible contamination."],
["Provide urgent care","Trained teams address life-threatening needs with feasible contamination precautions."],
["Control transfer","Use approved routes and monitoring to reduce spread and separate potentially contaminated items."],
["Document handover","Share what was done, what was observed, who received the patient and what remains unknown."]]],
["Make an improvement stick","Select each point in the exercise cycle.","cycle",[
["Set an objective","Decide what action you want to test and what would show that it worked."],
["Observe the test","Record when the backup call was made, what it said and whether receipt was confirmed."],
["Assign the fix","Give one person responsibility for updating the call route by a stated date."],
["Retest","Run the same check and compare the evidence. If the problem remains, revise the fix."]]],
["Build a first public update","Tap each part to see what it adds. The example is for a fictional exercise.","compare",[
["What we know","A possible hazard near the loading area is being assessed. The extent is still being checked."],
["What we are doing","Teams are checking the area. Please keep clear of the marked area."],
["How we show we care","We understand the closure affects travel and work. We will share verified information as it becomes available."],
["When we will be back","The next update is at 16:00. Use the designated backup local channel if the main channel is down."]]],
["Read the shared decision board","Select a column to see what belongs there.","compare",[
["Confirmed","The source has been secured. Some survey results are available."],
["Still unknown","The extent of any remaining contamination is still being assessed."],
["Decision and owner","The incident authority reviews restrictions with technical advice and names the team that will manage follow-up."],
["Review trigger","New survey results, changing conditions or an agreed deadline prompt a fresh review."]]],
["Follow an island support route","Select a point to see what to verify in approved local arrangements.","map",[
["Incident island","Who receives the first report, coordinates immediate local actions and confirms receipt?"],
["Specialist team","Where are trained people and suitable instruments? Who can request them?"],
["Receiving hospital","Who confirms the handover and, if needed, an approved alternative transport route?"],
["Backup coordination","Which authorized contact or channel takes over if the first route cannot be reached?"]]]
];
function lessonVisual(i,choice=0){
  const [title,prompt,kind,items]=visualLessons[i];
  const decay=kind==="decay"?'<div class="decay-grid" role="img" aria-label="'+(16>>choice)+' of 16 squares filled">'+Array.from({length:16},(_,n)=>'<span '+(n<(16>>choice)?'class="remaining"':'')+'></span>').join("")+'</div>':"";
  return '<h3>'+title+'</h3><p>'+prompt+'</p>'+decay+
    (kind==="hub"?'<div class="visual-hub">Incident command coordinates reports</div>':"")+
    '<div class="visual-nodes visual-'+kind+'" role="group" aria-label="'+title+'">'+items.map(([label],n)=>'<button data-visual-lesson="'+i+'" data-visual-choice="'+n+'" aria-pressed="'+(n===choice)+'">'+
      (kind==="flow"||kind==="cycle"?'<span aria-hidden="true">'+(n+1)+'</span> ':"")+label+'</button>').join("")+
    '</div><div class="callout visual-detail" role="status"><strong>'+items[choice][0]+'</strong><p>'+items[choice][1]+'</p></div>';
}

const presentationPractice = [
[
["Two people, two different questions","A patient has an ordinary X-ray. Someone else has dust containing radioactive material on a jacket. Who may carry radioactive material away?","The person with material on the jacket may carry it away. The ordinary X-ray exposes the patient while the beam is on and leaves no radioactive material behind."],
["Activity and dose tell different stories","Two sources have the same activity. One is shielded and farther away. Does the same activity mean the same dose to someone nearby?","No. Activity counts decays each second. The type and energy of radiation, shielding, distance and time affect how much reaches a person."],
["Read the meter’s time unit","In a classroom example, a rate stays at 6 microsieverts per hour for half an hour. What does the simple calculation give?","6 × 0.5 = 3 microsieverts for the quantity being estimated. A changing rate or a moving person needs more information for a useful estimate."],
["Decay versus cleanup","A survey team returns after one half-life. Does that guarantee that a contaminated surface is ready to use?","A half-life describes radioactive decay. The starting amount, possible movement of material, new measurements and applicable criteria still matter."]
],
[
["Before, during and after","A harbour prepares a duty roster, responds to a report and later reviews who missed the alert. Where does each task fit?","The roster is preparedness. Acting on the report is response. The review turns experience into improvements for future preparedness."],
["Make a handoff complete","A responder reports a possible hazard to a supervisor. The supervisor thinks someone else has contacted the hospital. What is missing?","Name who contacts the hospital, say what information they must send and record when the hospital acknowledges the message."],
["Protect and investigate together","Police need to understand how a source went missing. Health teams need help caring for patients. Must one team wait for the other to finish?","The work can run in parallel. Incident coordination agrees who leads each task, what information to share, and how to resolve access or evidence conflicts."],
["Ask for a capability","An island team has a basic survey result but cannot analyse environmental samples. What should it tell command?","Describe the gap, what needs to be analysed, how soon the answer is needed and which decision it informs. Official channels handle international requests."]
],
[
["Plan for where an event can start","A closed facility has a known location. A missing transport package may turn up somewhere unexpected. How does this change planning?","The facility can plan around its site and relevant nearby areas. A transport scenario needs arrangements that can be activated wherever the package is reported."],
["Write the first notification","The only message received is “something happened at the port.” What information should the receiver ask for?","Ask for the exact location, time, observed facts, people needing help, immediate actions, assistance requested and a way to call back."],
["Separate a plan from a procedure","A plan says the duty officer alerts the hospital. What would a procedure add?","It gives the duty officer the contact, backup channel, required message fields and method for recording receipt."],
["Read two different triggers","A facility reports an agreed emergency condition. Later, a field measurement arrives. Are these the same kind of trigger?","An EAL can classify or activate based on a predefined sign. An OIL links a suitable measurement to a response decision under approved arrangements."]
],
[
["Separate facts from labels","A caller says “I saw a package with a radiation label.” Which part of that is established?","The caller reports seeing a label. The package contents, condition and radiation hazard remain unknown until an authorized assessment."],
["Compare three jobs","Which helps track exposure: protective clothing, suitable shielding or a dosimeter?","A dosimeter tracks exposure. Protective clothing helps limit contamination transfer. Suitable shielding can reduce the external radiation reaching a worker."],
["Brief a helper","A volunteer offers to assist before specialists arrive. What should the supervisor decide first?","Use the approved plan to choose a safe task that fits the volunteer’s training. State who supervises it, where to report and when to stop."],
["Keep priorities moving","A team awaits a radiation specialist and an injured person may need care. Name three tasks that can be coordinated in parallel.","Report and confirm the facts, organize access control from a safe position, and coordinate urgent care and hospital notification through the approved plan."]
],
[
["Choose the right measurement","Command asks how the radiation field varies along a route. Someone offers one surface contamination result. What is missing?","A surface result concerns material on a surveyed surface. Ask the radiological team what area dose-rate measurements are needed to describe the route."],
["Turn a number into a report","You receive “35 at 10:00.” What else is needed before that number can guide a decision?","Add the unit, exact location, type of measurement, instrument and relevant conditions. Include who recorded it and how to contact them."],
["Read a blank map square","Surveyors checked the gate and the loading area. Nobody surveyed the waiting area. What can the board say about it?","Mark it unmeasured. Ask whether it matters for the next decision and who will check it. A blank does not establish low or high radiation."],
["Explain why a decision changed","The technical team adds new measurements after the original review. What should the incident log record?","Record the new evidence, which decision it changed, who authorized the change and when the team will review it again."]
],
[
["Track possible transfer","A worker’s boots may have carried material beyond the loading area. Does a boot print prove contamination?","It suggests a possible route. Report it as a hypothesis, share it with specialists and let suitable measurements check it."],
["Put urgent care first","An injured person reaches hospital before their contamination status is known. What should teams coordinate?","Provide urgent lifesaving care with feasible precautions. Tell the receiving team what is known, what remains uncertain and what care is needed."],
["Write a patient handover","A patient was near the loading area but has no confirmed measurement. How would you report that uncertainty?","State the clinical need first. Then say where the patient was, what precautions were used and that the radiological assessment is still pending."],
["Document a necessary change","Lifesaving work changes the location of an item of potential evidential interest. What should be recorded when practical?","Record what moved, where it was before and after, why it moved, who handled it and who accepted custody."]
],
[
["Pick the smallest useful exercise","You need to test whether a night-duty contact answers the backup number. Which exercise format fits?","A focused drill can test a single call and acknowledgment. A tabletop is useful when you also want to test several teams’ decisions."],
["Write an observable objective","“Improve communications” is hard to measure. How could you turn that aim into an exercise objective?","Have the duty officer send the required report fields through the backup channel and log when the recipient acknowledges them."],
["Give players something to decide","The main channel fails during an exercise. What should the controller do, and what should the evaluator do?","The controller provides that simulated information. The evaluator records the choice, timing and outcome without coaching the players."],
["Retest the fix","A drill found that a backup number was outdated. What would show that the problem was fixed?","Assign someone to correct the list by an agreed date. Repeat the call drill and confirm that the intended recipient actually acknowledges it."]
],
[
["Draft a short first warning","The loading area is being checked. The extent of the hazard is unknown. What message could the exercise spokesperson give?","“Teams are checking a possible hazard at the loading area. Please keep clear of the marked area. We will update again at 16:00.”"],
["Map the message to the audience","Residents, travellers and people without mobile data may hear warnings differently. How could the plan account for them?","Plan appropriate languages and accessible formats. Agree which channels and trusted local messengers will repeat the same approved instruction."],
["Correct an earlier statement","An earlier alert described a larger restricted area. New evidence changes the boundary. What does the update need to say?","State what changed, why, who is affected and which instructions still apply. Use the same channels that carried the earlier message."],
["Respond to a sceptical audience","People say they do not believe the official message. What can the spokesperson do now?","Acknowledge the concern, explain how facts were checked, say what remains unknown and keep the next update predictable. Use established local channels to relay the verified message."]
],
[
["Build the shared picture","Police confirm the source is secured, but radiation specialists are still checking surrounding areas. What goes on the board?","Record source security as confirmed. Record the extent of residual contamination as unknown. Assign the technical review and its reporting time."],
["Compare milestones","Are securing the source, lifting a restriction and ending the emergency phase the same decision?","Each has a different purpose. A restriction review needs relevant evidence and approved criteria. Formal transition also requires authority and named follow-up responsibilities."],
["Write a recovery handover","A restriction remains after the shift changes. What does the next team need to know?","Give its purpose and boundary, the evidence behind it, who can change it, what information is pending and when it will be reviewed."],
["Turn a case into a test","The Fukushima case study raised the need for dialogue with affected people. How could you test that lesson?","Simulate an updated access decision. Check whether the message explains the evidence and remaining restrictions and gives people a way to ask questions."]
],
[
["Draw the first call route","A report arrives at night on an island. Write down the first recipient, the backup and who can take the decision.","Use approved local arrangements to fill each role. Have the receiver confirm the report so you know the route works in practice."],
["Map what must travel","The survey team, hospital and incident site are on different islands. What belongs on a logistics board?","Record people and equipment needed, their locations, travel time, approved alternatives and who can authorize each movement."],
["Simulate a delayed boat","Weather delays specialists. Which decisions should your exercise team discuss?","Identify what can safely be done locally, which tasks require specialist advice, what information can be shared remotely and who reviews the plan if the delay continues."],
["Write a readiness question","Your team wants a practical question for an interagency meeting. What would reveal an actionable gap?","Ask who is authorized to request radiation assessment after hours, how the request is acknowledged, and who takes over if the first contact is unavailable."]
]
];
const presentationCases = [
[
["The sealed source","A detector responds near an intact sealed source in a training example.","The detector indicates radiation at its location. The example gives no evidence that radioactive material escaped.","What would you ask to distinguish exposure from contamination?","Ask whether material was transferred and what a suitable contamination survey found. An external radiation reading cannot answer that question by itself.","When reading a report, record exposure and contamination as separate questions."],
["The jacket and the flashlight","A flashlight shines on a jacket. Later, a little flour sticks to the fabric.","The light reaches the jacket from outside. The flour is material and can move with the jacket.","Which part of the analogy represents contamination?","The flour on the fabric. The flashlight represents energy reaching the jacket from a source elsewhere.","Use this distinction to explain why a person can be exposed without carrying radioactive material."],
["Same rate, different time","Two classroom examples use a constant rate of 8 microsieverts per hour. One lasts 15 minutes and the other 30 minutes.","Both rates are the same. One duration is a quarter of an hour and the other is half an hour.","How do the estimated amounts compare?","At a constant rate, rate multiplied by duration gives 2 and 4 microsieverts respectively for the quantity being estimated.","A rate needs a time period before it can describe an accumulated amount."],
["A fading marker","A training model starts with 32 unstable atoms represented by squares. Use an idealized half-life pattern.","After one half-life the model shows about 16 squares. After two it shows about 8.","Why might an outdoor reading fall faster or slower than the simple model?","Radioactive decay changes activity, while weather, cleanup and movement change where material is located and what the instrument measures.","Use current measurements and local criteria for decisions about access."]
],
[
["The unanswered call","An island duty officer reports a missing industrial source. The first contact does not answer.","The report exists. Receipt and activation are still unconfirmed.","What should the duty officer establish before assuming help is coming?","Use the approved backup route, ask for confirmation and record who accepted the report.","Readiness means having a tested contact route, including after hours."],
["Three teams, three jobs","A hospital asks for patient information, police ask about evidence and radiation specialists ask for survey locations.","Each organization needs different information. Coordination needs someone to track all three requests.","How could a shared log keep the response moving?","Assign a lead and deadline to each request. Record essential facts, uncertainties and whether the receiver acknowledged the handoff.","A shared log helps teams work together while keeping roles clear."],
["The source owner’s report","A source owner supplies an inventory record and the last confirmed time the item was present.","The record identifies the reported item. The cause of its disappearance and present location are unknown.","Which teams need which parts of that information?","Coordination needs the time and location history. Technical advisers need relevant source details. Investigators need the records through approved channels.","Share what each team needs for its task and follow applicable information-handling arrangements."],
["Help from outside","An island incident team can conduct an initial survey but lacks the capacity for a required analysis.","The team knows its capability gap. The authorized route and scope of support still need to be confirmed.","How would you describe the request to national coordination?","State the analysis needed, why it matters, the time window, available local support and a liaison.","A clear statement of need helps the authorized channel decide what assistance to request."]
],
[
["Find a gap before a report","An exercise plan assumes every incident occurs at a known facility. A labelled package is reported away from any facility.","The event may occur away from local site arrangements. The first receiving authority is unclear.","Which planning question now matters most?","Identify who receives a report from anywhere in the country and who can mobilize technical support.","Hazard assessment gives planners scenarios to test their arrangements against."],
["From a harbour report to activation","A harbour worker reports unusual markings. The incident coordinator later starts the relevant response arrangements.","The report and formal activation are separate events. The hazard is still being checked.","Which step takes the story from observation to assigned work?","Activation starts agreed actions under the plan. Notification makes sure the designated recipient has the report.","Log the time and owner of each step separately."],
["Make a procedure usable at night","A duty card says “notify health authorities.” A new officer has never used the plan.","The plan names a responsibility. The contact and message are missing from the procedure.","What would make that card usable in a hurry?","Add the approved primary and backup contacts, the message fields, and the method for logging acknowledgment.","Practise it with a new officer and check where they get stuck."],
["Two triggers in one exercise","A facility reports an agreed equipment condition. A survey team later reports a measured field result.","One is an observed condition. The other is a numerical result whose applicability depends on method and context.","When might each trigger be used?","An emergency action level can trigger classification or activation. An operational intervention level links a suitable measurement to a protective decision under the plan.","Ask specialists which criterion and measurement method apply."]
],
[
["A report from the gate","A worker at a safe position reports seeing a suspicious label and a person who may be injured.","The label is reported. The contents and radiation conditions are unconfirmed.","What should the first message include?","Send the exact location, observations, possible casualty, other obvious hazards and a callback. Coordinate urgent help through the plan.","Do not turn a caller’s observation into a confirmed identification."],
["What the meter does","A team member thinks wearing a dosimeter makes a task safer by blocking radiation.","The dosimeter helps record exposure. A protective barrier has a different job.","Which questions belong in a task briefing?","Ask who authorized the task, how exposure and contamination are controlled, how it is tracked and when to stop or reassess.","Review protection and monitoring as separate parts of the same briefing."],
["A useful helper role","A volunteer offers to help coordinate people outside the restricted area.","The volunteer’s training and supervision have not been established.","What should the task lead decide?","Choose a safe task suitable for the volunteer’s training, name a supervisor and explain where to report and when to stop.","Log the assignment and make sure the helper knows what to do if conditions change."],
["The late specialist","The specialist team is delayed while responders coordinate urgent care and access control.","Command has an initial report but no technical survey yet.","What can command organize while waiting?","Coordinate reporting, safe access control and urgent medical support through the approved plan. Request updated specialist arrival and advice.","Give each team a task, a contact and a time to report back."]
],
[
["Two readings, one label","A board lists two numbers as “radiation.” One is a dose rate and the other is detector counts.","The readings represent different quantities. No comparison is justified from their numerical size alone.","How would you repair the board entry?","Give each reading its quantity, unit, location, time, instrument and relevant method. Ask technical staff what each result supports.","A clearly labelled number prevents the wrong result being used for a decision."],
["The empty corner","Three locations on a map have readings. The corner nearest the public queue is blank.","The blank means no result was documented there. It gives no evidence of conditions in that corner.","What should coordination ask next?","Ask whether the location matters for the public decision and what qualified assessment is needed to fill the gap.","Make gaps visible on shared maps."],
["A sample leaves the island","A laboratory asks for the history of a sample collected during an exercise.","The sample has a number. It still needs a traceable location, time and custody record.","What could the team send to make the result useful?","Provide the sample identifier, where and when it was taken, its relevant collection context and the decision it supports.","Keep the result linked to its sample and original question."],
["A decision changes","New field measurements arrive after authorities reviewed an access restriction.","The review needs relevant, reliable evidence. The old decision’s reasons remain part of the record.","What should the decision log say if the restriction changes?","Record the new evidence, what changed, who approved it and when the decision will be reviewed again.","Tell everyone who must apply the new decision, including gate staff."]
],
[
["Two possible paths","A worker may have walked from an affected area to a vehicle. Their footwear has not been assessed.","A route of possible transfer exists. Transfer itself is unconfirmed.","How should the receiving team describe the route?","Record the movement as a fact and the transfer as a possibility. Ask specialists what monitoring can resolve it.","Keep movement history separate from survey findings."],
["A patient needs immediate care","A person with a serious injury may have contamination but has no survey result yet.","The urgent clinical problem is known. Radiological status is uncertain.","What should be shared with the hospital right away?","Report urgent injuries, the possible concern, care given and precautions used. Coordinate lifesaving care without waiting for survey confirmation.","Early notice helps the receiving team prepare feasible precautions."],
["An item is moved for safety","During urgent care, a team moves an item that investigators later ask about.","There was a safety reason for moving it. The investigation still needs a record.","What makes the record useful?","Document the item, original and later locations, time, reason, person who handled it and who received it, where practical.","Preserve a clear history without delaying lifesaving work."],
["The clean route","The hospital needs a way to move patients while keeping clean supplies separate from potentially contaminated items.","Different traffic streams use the same receiving area unless the plan separates them.","What should the exercise team agree before patients arrive?","Define where patients, staff, clean supplies and potentially contaminated items move and who manages each point.","Check each handoff from arrival to discharge or referral."]
],
[
["One call, one objective","A team wants to practise a backup call when its usual channel fails.","The skill is narrow and observable. Completion requires receipt, not just an attempted call.","What would the objective say?","Send the required report fields using the approved backup and record confirmed receipt during the exercise.","Choose evidence that matches the objective."],
["What the controller knows","The controller has instructions to introduce a new transport delay. Players have made a plan based on normal travel.","An inject is simulated information. Players need a fair chance to act on it.","What should the evaluator watch?","Record how players recognized the delay, changed assignments, updated other teams and logged decisions.","Keep the role of supplying events separate from evaluating the response."],
["Find the cause","A report reached the wrong person. One participant says the team needs to communicate better.","The error is visible. Its cause is still uncertain.","What evidence could help explain it?","Compare the contacts used, call timestamps, messages and acknowledgment. Ask how the team selected the recipient.","Fix the specific cause, such as a bad contact or unclear responsibility."],
["Prove a change","A new contact list was circulated after an exercise, but nobody checked it.","The list has been updated. Real acknowledgment on the backup route is still untested.","How could a follow-up drill demonstrate improvement?","Run the same task using the revised list. Record who answered, what they received and whether the result met the original objective.","Assign an owner and date for the retest."]
],
[
["Write for the harbour","A possible hazard is being assessed near a loading area. The nearby public needs clear instructions.","The location is known. The extent and cause of the hazard are still being checked.","What should the first approved message include?","Identify the area, give the action that applies, acknowledge what remains unknown and state where or when to expect an update.","A warning should give people something they can do immediately."],
["Mobile data drops","The approved message is ready but mobile data is unreliable on one island.","The instruction remains valid. One means of delivery is failing.","How could the team reach the same audience?","Use the approved backup channel and established local relays. Coordinate them so the instruction and update time stay consistent.","Practise fallback channels before an incident."],
["A harbour rumour spreads","People hear that the entire island is affected. The technical team has results from a much smaller area.","The survey covers specified places. Areas outside that coverage should be described accurately.","What would a careful correction say?","Explain the verified extent of the survey and where current instructions apply. State what is still being checked and when to expect an update.","Show the basis for the message and avoid promises the evidence cannot support."],
["An update changes instructions","An access boundary changes after a technical review.","Some people may act on the earlier message unless the change reaches them.","How can the spokesperson make the change clear?","Say which area changed, why, when it takes effect, what people should do and where to get help. Repeat it through the channels used earlier.","Log the approved version and when it was issued."]
],
[
["The shared board at shift change","The outgoing team has confirmed source security and is waiting for environmental results.","The source status is known. The environmental decision is still open.","What does the incoming team need at handover?","Give confirmed facts, pending results, current decisions, responsible people and deadlines or review triggers.","A useful board distinguishes information from decisions and tasks."],
["The gate remains closed","A business asks why access is restricted after the source is secured.","The immediate source risk has changed. Conditions affecting access still need review.","What should coordination explain to the business?","Explain which authority reviews access, which evidence matters, the current restriction and the next review point.","Give affected people a reliable way to receive updates."],
["A longer-term task needs a home","Environmental monitoring will continue after the urgent phase.","The task remains necessary. Responsibility for delivery must be identified.","How should the transition decision record it?","Name the receiving organization, the work it accepts, the evidence and records transferred and when progress is reviewed.","A handover is complete when responsibility is accepted and understood."],
["A case study becomes a readiness check","A previous emergency showed that residents had difficulty understanding changing access restrictions.","The lesson concerns communication during transition. An improvement is still needed.","What would you test locally?","Simulate a boundary change and check whether a sample audience can explain where it applies, why it changed and whom to ask.","Use the exercise findings to revise the message and repeat the check."]
],
[
["Map the first hour","A harbour report arrives after normal working hours. The specialist team is on another island.","The first receiver, backup and activation authority need to be clear before the exercise starts.","Which checks would you put on an island readiness sheet?","Identify the approved duty contact, backup, authority to request specialists and how receipt is confirmed.","Use verified local arrangements when filling in named roles."],
["A transport option falls through","A boat needed for an authorized movement becomes unavailable during the exercise.","The planned link has failed. An alternative has not been authorized.","What decisions need an owner?","Identify who checks alternatives, who can approve them, who informs the receiving team and when the decision will be reviewed.","Record the impact on patients, samples and equipment separately."],
["A bilingual warning","An island has residents and visitors using different languages. The exercise warning must reach both.","The approved instruction is the same, but the delivery needs of the audiences differ.","How would you check both messages?","Ask a reader from each audience to repeat the action, location and next update time. Check whether backup channels reach both groups.","Translate the instruction carefully and test whether it is understood."],
["A plan you can defend","After the tabletop, three teams agree that specialist contact arrangements need work.","The gap is known. There is no verified corrective action yet.","What would make the improvement ready for sign-off?","Name the owner, document the revised approved contact route, confirm how it works out of hours and show evidence from a retest.","Keep the evidence with the updated plan and repeat the exercise when arrangements change."]
]
];
function caseSlides(i){
  return presentationCases[i].flatMap(([title,scene,evidence,question,answer,transfer])=>[
    [title,"<p>"+scene+"</p>","Case briefing"],
    [title+" · Read the evidence","<p>"+evidence+"</p>","Case evidence"],
    [title+" · Make a decision","<p>"+question+"</p><details><summary>Reveal the explanation</summary><p>"+answer+"</p></details>","Case decision"],
    [title+" · Apply the lesson","<div class='callout'><p>"+transfer+"</p></div>","Case takeaway"]
  ]);
}

function lessonSlides(i){
  const [,title,description,topics]=lessons[i];
  return [
    [title,"<p>"+description+"</p><ul>"+topics.map(([topic])=>"<li>"+topic+"</li>").join("")+"</ul>","Overview"],
    ...topics.flatMap(([topic,explanation],n)=>{
      const [example,takeaway]=lessonExamples[i][n];
      return [[topic,"<p>"+explanation+"</p>","Key concept"],
        ["Picture it · "+topic,"<p>"+example+"</p><div class='callout'><strong>Remember</strong><p>"+takeaway+"</p></div>","Example"]];
    }),
    ["Explore the visual",(diagrams[i]?inspectDiagram(i):"")+'<section class="lesson-visual" id="lesson-visual">'+lessonVisual(i)+"</section>","Interactive"],
    ...presentationPractice[i].map(([topic,question,answer])=>[topic,"<p>"+question+"</p><details><summary>Show the explanation</summary><p>"+answer+"</p></details>","Work through it"]),
    ["Apply it to the workshop","<p>"+lessons[i][4]+"</p><h3>Guides inside the classroom</h3>"+toolLinks(lessonTools[i]),"Application"],
    ...caseSlides(i),
    ["Key takeaways","<ul>"+lessonExamples[i].map(([,takeaway])=>"<li>"+takeaway+"</li>").join("")+"</ul>","Recap"],
    ["Check your understanding",'<section id="lesson-assessment">'+renderAssessment(i)+'</section>',"Quiz"]
  ];
}
const slideArt = [
  ["Radiation and material","beam","Source","Radiation","Person or object"],
  ["One response, several teams","team","Report","Coordination","Assigned action"],
  ["From observation to action","plan","Recognize","Notify","Activate"],
  ["Protect the people doing the work","shield","Assess the task","Control exposure","Track exposure"],
  ["From measurement to decision","meter","Question","Measurement","Interpretation"],
  ["Care, transfer and evidence","care","Urgent care","Safe handover","Document"],
  ["Practise, observe and improve","repeat","Set an objective","Observe","Retest"],
  ["A warning people can use","message","What is known","What to do","Next update"],
  ["From response to recovery","board","Review evidence","Assign ownership","Set a review point"],
  ["Connect island capabilities","boat","Incident island","Specialist support","Receiving team"]
];
const visualIcons={
  beam:'<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="10" ry="5"/><ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(120 12 12)"/>',
  team:'<circle cx="12" cy="6" r="3"/><path d="M7 21v-4a5 5 0 0110 0v4M2 19v-3a4 4 0 014-4m16 7v-3a4 4 0 00-4-4"/>',
  plan:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 10h6m-6 4h6m-6 4h4"/>',
  shield:'<path d="M12 2l8 4v6c0 5-3 8-8 10-5-2-8-5-8-10V6zM8 12l3 3 5-6"/>',
  meter:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8v5H8zM9 17h6"/>',
  care:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M9 5V3h6v2M12 9v7m-3-3.5h6"/>',
  repeat:'<path d="M20 9a8 8 0 00-13-4L3 9m0-5v5h5m-4 6a8 8 0 0013 4l4-4m0 5v-5h-5"/>',
  message:'<path d="M3 4h18v12H9l-6 5zM7 8h10M7 12h7"/>',
  board:'<rect x="3" y="3" width="18" height="16" rx="2"/><path d="M6 8h12M6 12h8M8 19l-1 3m9-3 1 3"/>',
  boat:'<path d="M2 15h20l-4 5H6zM7 15V8h10v7m-7-7V4h4v4M3 23c2-2 4-2 6 0m6 0c2-2 4-2 6 0"/>',
  eye:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/>',
  check:'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
  book:'<path d="M12 5C9 3 6 3 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1zm0 0v15"/>',
  question:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 016 0c0 2-3 2-3 4m0 3h.01"/>'
};
function slideIcon(name){
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+visualIcons[name]+'</svg>';
}
const lessonDrawings=[
  ['<circle cx="73" cy="59" r="18" fill="#f2b64f"/><path d="M98 44l102-25v80L98 73z" fill="#ffda82" opacity=".68"/><path d="M199 24l26-9 26 9 38 32-20 22-18-14v48h-52V64l-18 14-20-22z" fill="#175d77"/><g fill="#f2b64f"><circle cx="239" cy="56" r="5"/><circle cx="225" cy="73" r="4"/><circle cx="240" cy="86" r="4"/></g>','Light reaches a jacket from outside. Material on the jacket can travel with it.'],
  ['<circle cx="160" cy="61" r="26" fill="#17675b"/><g fill="#f4b850"><circle cx="54" cy="30" r="17"/><circle cx="267" cy="30" r="17"/><circle cx="54" cy="100" r="17"/><circle cx="267" cy="100" r="17"/></g><path d="M71 34l63 19m52 0 64-19M71 95l63-24m52 0 64 24" stroke="#2f7285" stroke-width="5"/>','Different teams share updates through a common coordination point.'],
  ['<path d="M54 62h212" stroke="#6d9cab" stroke-width="7"/><g fill="#17675b"><circle cx="54" cy="62" r="24"/><circle cx="160" cy="62" r="24"/><circle cx="266" cy="62" r="24"/></g><g fill="#fff" font-size="23" font-weight="700" text-anchor="middle"><text x="54" y="70">1</text><text x="160" y="70">2</text><text x="266" y="70">3</text></g>','Three stages connect an observation to an assigned response.'],
  ['<circle cx="70" cy="65" r="17" fill="#f1b346"/><path d="M94 43l50-12m-50 34h50m-50 22 50 12" stroke="#efb34e" stroke-width="5"/><rect x="148" y="14" width="22" height="102" rx="4" fill="#13566c"/><path d="M177 51l41-8m-41 22h41m-41 15 41 8" stroke="#c8a56b" stroke-width="3" stroke-dasharray="6 6"/><circle cx="248" cy="44" r="13" fill="#17675b"/><path d="M248 58v35m-22-22h44m-22 22-16 19m16-19 16 19" stroke="#17675b" stroke-width="7"/>','Suitable shielding can reduce external radiation reaching a person.'],
  ['<path d="M35 29h250v74H35zM35 65h250M117 29v74m82-74v74" fill="none" stroke="#79a0ad" stroke-width="3"/><g fill="#17675b"><circle cx="76" cy="47" r="8"/><circle cx="160" cy="83" r="8"/><circle cx="241" cy="47" r="8"/></g><circle cx="241" cy="83" r="8" fill="none" stroke="#a36916" stroke-width="3" stroke-dasharray="3 3"/>','A blank or unmeasured location is an evidence gap.'],
  ['<path d="M36 52h250m-250 38h250" stroke="#85aeba" stroke-width="14" stroke-linecap="round"/><circle cx="88" cy="52" r="17" fill="#17675b"/><circle cx="176" cy="90" r="17" fill="#aa6c20"/><rect x="241" y="25" width="49" height="42" rx="8" fill="#175d77"/><path d="M265 35v22m-11-11h22" stroke="#fff" stroke-width="5"/>','Separate routes can help keep care moving and limit transfer.'],
  ['<path d="M203 27a47 47 0 10 4 72M194 16l17 13-18 13" stroke="#17675b" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="160" cy="65" r="16" fill="#f3bf65"/>','A retest shows whether an exercise improvement worked.'],
  ['<rect x="51" y="23" width="218" height="87" rx="14" fill="#17675b"/><path d="M84 45h154M84 65h118M84 85h79" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cx="240" cy="86" r="10" fill="#f3bf65"/>','A public update states what is known, what to do and when to expect more.'],
  ['<rect x="37" y="20" width="246" height="92" rx="9" fill="#175d77"/><path d="M119 20v92m82-92v92" stroke="#91c2cc" stroke-width="3"/><g fill="#f3bf65"><rect x="54" y="41" width="48" height="15" rx="4"/><rect x="136" y="61" width="48" height="15" rx="4"/><rect x="218" y="81" width="48" height="15" rx="4"/></g>','A shared board distinguishes evidence, responsibility and review.'],
  ['<path d="M30 74q23-47 68-26l22 25zM209 79q24-54 65-33l24 33z" fill="#73b797"/><path d="M103 72q55-47 112 4" fill="none" stroke="#175d77" stroke-width="4" stroke-dasharray="7 6"/><path d="M141 86h45l-8 12h-29zM152 85V73h19v12" fill="#a66e1e"/><path d="M27 105h267" stroke="#83bbc7" stroke-width="4"/>','An island response may depend on transport links and a confirmed receiving team.']
];
function presentationVisual(i,kind,slide){
  const [label,icon,...steps]=slideArt[i];
  if(kind==="Interactive")return "";
  if(kind==="Overview"||(i===0&&slide===3)){
    const [drawing,caption]=lessonDrawings[i];
    const illustration = '<figure class="visual-illustration"><svg viewBox="0 0 320 130" role="img" aria-label="'+esc(caption)+'"><rect width="320" height="130" rx="15" fill="#e6f3f4"/>'+drawing+'</svg><figcaption>'+esc(caption)+'</figcaption></figure>';
    const photo = kind==="Overview" ? lessonPhoto(i) : "";
    return photo ? '<div class="visual-pair">'+illustration+photo+'</div>' : illustration;
  }
  if(kind.startsWith("Case ")){
    const phases=[["Case briefing","Situation","book"],["Case evidence","Evidence","eye"],["Case decision","Decision","question"],["Case takeaway","Takeaway","check"]];
    return '<ol class="visual-stages" aria-label="Case workflow">'+phases.map(([stage,title,symbol])=>'<li '+(stage===kind?'aria-current="step"':'')+'>'+slideIcon(symbol)+'<span>'+title+'</span></li>').join("")+'</ol>';
  }
  if(kind==="Recap"||kind==="Application"){
    return '<ol class="visual-stages" aria-label="'+esc(label)+'">'+steps.map((step,n)=>'<li>'+slideIcon([icon,"eye","check"][n])+'<span>'+esc(step)+'</span></li>').join("")+'</ol>';
  }
  const mark={Quiz:"question",Example:"eye","Key concept":icon,"Work through it":"plan"}[kind]||icon;
  return '<span class="slide-symbol">'+slideIcon(mark)+'</span>';
}
const lessonPhotos = {"1":["data:image/jpeg;base64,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","Emergency personnel wearing high-visibility vests and hard hats","Emergency response personnel · IAEA workshop, Protection of Emergency Workers and Helpers"],"3":["data:image/jpeg;base64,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","An emergency worker in protective clothing speaking into a radio","Emergency worker in protective clothing · IAEA workshop, Protection of Emergency Workers and Helpers"],"4":["data:image/jpeg;base64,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","A worker using a portable instrument beside a radiation warning sign","Radiation survey in the field · IAEA workshop, Protection of Emergency Workers and Helpers"]};
function lessonPhoto(i){
  const photo=lessonPhotos[i];
  return photo ? '<figure class="visual-illustration workshop-photo"><img src="'+photo[0]+'" alt="'+esc(photo[1])+'" decoding="async"><figcaption>'+esc(photo[2])+'</figcaption></figure>' : "";
}

const diagrams = {
  0: ["Exposure and contamination", [
    ["Outside source","Radiation reaches the person while the source material stays in place.","☀"],
    ["Material on clothing","Radioactive material on clothing can move to objects the clothing touches.","✦"],
    ["After leaving","Leaving the area ends exposure from that external source. Material carried on clothing can remain present.","⇥"]]],
  4: ["Read the survey map", [
    ["Gate","A result can be interpreted when the location, time, units and measurement type are recorded.","●"],
    ["Access road","Check whether the method and conditions match before comparing two readings.","●"],
    ["Waiting area","No result is recorded here. Treat this location as an information gap.","?"],
    ["Control point","Record who will clarify the missing information and when the decision will be reviewed.","◆"]]],
  9: ["Island-to-island handover", [
    ["Incident island","Summarize what happened, what was observed and what remains uncertain.","◉"],
    ["Transport team","Confirm who is travelling, the estimated arrival time and how updates will be relayed.","⛴"],
    ["Receiving team","Confirm acceptance, the arrival point, and the named contact responsible for the handover.","✚"]]]
};
function inspectDiagram(i){
  const [title,nodes]=diagrams[i];
  const [drawing,caption]=lessonDrawings[i];
  return '<section class="inspection"><h2>'+title+'</h2><figure class="visual-illustration">'+
    '<svg viewBox="0 0 320 130" role="img" aria-label="'+esc(caption)+'"><rect width="320" height="130" rx="15" fill="#e6f3f4"/>'+drawing+'</svg>'+
    '<figcaption>'+esc(caption)+'</figcaption></figure><div class="inspection-map '+(i===4?'survey-map':'')+'">'+
    nodes.map(([label,info,icon])=>'<details><summary><span aria-hidden="true">'+icon+'</span>'+label+'</summary><p>'+info+'</p></details>').join("")+'</div></section>';
}

const sourceSections=[
  ["Radiation quantities and units",7],["GSR Part 7 · Requirement 1",0],
  ["GSR Part 7 · Requirements 4 and 7",0],["GSR Part 7 · Requirement 11",0],
  ["Monitoring and assessment · GSG-2",null,"criteria"],["Medical response · IAEA first responder manual",1],
  ["Exercises and evaluation · EPR-Exercise",null,"exercise"],
  ["GSR Part 7 · Requirements 10 and 13, paragraph 5.69",0],
  ["Termination and transition · GSG-11",5],["International assistance · USIE and RANET",null,"international"]
];
function slideContext(i,kind){
  if(kind.startsWith("Case "))return '<p class="muted">Fictional classroom scenario.</p>';
  if(!["Key concept","Application","Recap"].includes(kind))return "";
  const [title,source,tool]=sourceSections[i];
  const reference=source===null?toolLinks([tool])+'<ul>'+toolkit.find(item=>item[0]===tool).slice(5).map(n=>sourceLink(sources[n])).join("")+'</ul>':'<ul>'+sourceLink(sources[source])+'</ul>';
  return '<details class="source-context"><summary>Source and context</summary><p>'+title+'</p>'+reference+
    (i===7?'<ul>'+sourceLink(sources[2])+'</ul>':'')+
    (i===9?'<p>Maldives discussion: confirm the local contacts, transport arrangements and approval authority.</p>':'')+'</details>';
}

const scenarioQuestions=[
  [["A worker walks past a sealed source. The source stays in place. What does this establish?","External exposure is possible","The worker necessarily carries material","The worker must have inhaled material","Radiation can reach the worker from the source.","Transfer requires evidence that material moved.","The scenario gives no evidence of inhalation."],["Dust from a contaminated surface gets on a glove. What changed?","Only the background changed","Material transferred to the glove","The glove recorded a dose","The scenario describes transfer of material.","Material has moved and can transfer again.","A glove is not a dose record."]],
  [["Two agencies issue overlapping orders. What should the teams clarify first?","Who has authority for the decision","Who has the newest logo","Who submits the longest report","Named authority lets teams resolve conflicting orders.","Branding does not resolve authority.","Report length does not settle responsibility."],["A specialist has findings both health and security teams need. What helps?","Two unconnected logs","An agreed channel and common update","A verbal update without a record","Separate logs alone leave teams with different information.","A common update lets both teams act on the same facts.","A record lets later teams trace what was shared."]],
  [["A plan lists equipment but nobody knows who activates the response. What is missing?","Activation authority and notification arrangements","A larger equipment list","A more detailed cover page","The plan must identify who initiates the response and who receives the alert.","Additional equipment does not assign authority.","Formatting does not establish a callout."],["A caller reports an unusual label and an injured person. What belongs in the report?","A guess about the material","What was seen, location and uncertainties","A confirmed diagnosis","The available observations are more useful than guesses.","The recipient can act on observations and distinguish what remains uncertain.","The caller has no evidence for a diagnosis."]],
  [["A responder is assigned a task with unclear boundaries. What should the supervisor clarify?","Task, controls and review conditions","Only the route to the scene","Only who writes the final report","The worker needs to understand the assignment and how it will be controlled.","Directions alone do not define the controls.","Reporting arrangements do not resolve immediate uncertainty."],["A helper offers to join the response. What should happen before giving them a task?","Let them choose a role","Assign and brief them through the response organization","Ask them to work independently","Uncoordinated work leaves responsibility and protection unclear.","Briefing and assignment establish what the helper is expected to do.","Independent work bypasses coordination."]],
  [["A log says 35 at 10:00. What is missing before the team uses it?","Quantity, unit, location and method","A second copy of the number","Only the observer's rank","Those details explain what was measured and where.","A duplicate preserves the same ambiguity.","Rank does not identify the quantity or measurement conditions."],["Three survey points have readings. The fourth is blank. What does it mean?","The fourth is clear","No reading is documented at the fourth point","The fourth matches the closest point","A blank is not evidence of safe conditions.","The fourth point remains an evidence gap.","Conditions cannot be assumed to match a nearby point."]],
  [["A patient is being transferred to hospital. What should the receiving team get?","Patient condition, known contamination information and arrival details","Only the patient's name","Only the detector model","Those details let the receiving team prepare for care and handover.","Identity alone does not explain the clinical or contamination situation.","An instrument model alone does not explain the patient's needs."],["An item was moved during urgent care. What helps the evidence team?","Erase the original location","Record what moved, when, by whom and why","Say it was never touched","The original location is relevant to the record.","A clear record explains the change and preserves traceability.","An inaccurate record makes later interpretation harder."]],
  [["The exercise objective is to test notification. What should observers record?","When the message reached the intended receiver","How many chairs were used","How dramatic the scenario felt","Time and receipt show whether the notification process worked.","Room layout does not measure notification performance.","The scenario's atmosphere is unrelated to the stated objective."],["Two groups missed a handover. What makes the corrective action verifiable?","Write that coordination should improve","Name an owner, a change and a retest","Repeat the same exercise without changing anything","A general aspiration gives no testable action.","A retest can show whether the assigned change fixed the gap.","Repetition alone does not address the cause."]],
  [["Residents hear a rumor before the next briefing. What should the official update include?","Confirmed facts, what people should do and the next update time","Every unverified claim","Only a request to trust the authority","A usable update gives people information and an action.","Repeating unverified claims may create confusion.","A request for trust gives residents no practical instruction."],["The usual mobile channel fails. What helps people receive the same instruction?","Wait for the channel to recover","Use an agreed backup channel with the approved message","Let each organization invent a message","Waiting can delay time-sensitive information.","A backup channel preserves both reach and consistency.","Divergent messages can lead to conflicting actions."]],
  [["A team proposes ending its response role. What should it hand over?","Outstanding actions, owners and review criteria","Only a thank-you message","Only the date of the first alert","The receiving team needs a record of outstanding work and ownership.","A thank-you message does not transfer responsibilities.","The start date gives no picture of remaining decisions."],["An access restriction remains after the response changes phase. What should be recorded?","Nothing further","Who owns it, its rationale and when to review it","A date without any explanation","An ongoing restriction needs accountability.","A named owner and review point keep the restriction accountable.","A date alone cannot explain why the restriction remains."]],
  [["The specialist team is based on another island. What should the local unit confirm in advance?","Callout, transport and receiving arrangements","Only the distance between islands","Only the name of the boat","These arrangements connect the teams and make the handover workable.","Distance alone does not establish how support arrives.","A boat name does not confirm crew, availability or acceptance."],["Weather disrupts the usual transfer route. What belongs in the exercise debrief?","Assume weather will improve next time","Identify a fallback route and who can activate it","Remove transport from the scenario","The underlying dependency still needs planning.","A fallback and named authority turn the finding into a practical improvement.","Removing transport would hide a dependency the exercise exposed."]]
];
function assessment(i){
  const [question,...legacy]=lessons[i][5];
  return [[question,legacy.slice(0,3),legacy[3],legacy.slice(0,3).map((_,n)=>n===legacy[3]?legacy[4]:"Reconsider this option. "+legacy[4])],
    ...scenarioQuestions[i].map(([prompt,a,b,c,...why],n)=>{
      const order=n===0?[1,2,0]:[0,1,2];
      const options=[a,b,c];
      return [prompt,order.map(k=>options[k]),order.indexOf(n),order.map(k=>why[k])];
    })];
}
function renderAssessment(i,missed=false){
  const answers=data.assessment[i]??{};
  const questions=assessment(i);
  const correct=questions.filter((q,n)=>answers[n]===q[2]).length;
  return '<div class="mission-debrief" role="status"><strong>'+(correct===questions.length?"Mission mastered":"Mission challenge")+
    '</strong><p>'+correct+' of '+questions.length+' mastery stars. '+(correct===questions.length?"All decisions correct.":"Each correct decision earns one star.")+'</p></div>'+
    (data.done[i]&&correct<questions.length?'<p class="muted">Your previously passed check is still recorded.</p>':'')+
    questions.map(([prompt,options,answer,why],n)=>{
      if(missed&&answers[n]===answer)return "";
      return '<fieldset class="assessment-question"><legend>'+esc(prompt)+'</legend><div class="options">'+
        options.map((option,k)=>'<button data-question="'+n+'" data-option="'+k+'" aria-pressed="'+(answers[n]===k)+'">'+esc(option)+'</button>').join("")+
        '</div><p class="feedback" aria-live="polite">'+(answers[n]===undefined?'':(answers[n]===answer?'Correct. ':'Try again. ')+esc(why[answers[n]]))+'</p></fieldset>';
    }).join("")+(Object.keys(answers).length>0&&correct<questions.length?'<button data-review-missed aria-pressed="'+missed+'">'+(missed?'Show all questions':'Retry missed questions')+'</button>':'')+
    (correct===questions.length?pageNav([navButton("home","Return to mission map"),
      i+1<lessons.length?navButton("lesson/"+(i+1)+"/0","Start next mission"):navButton("practice","Play MERIDIA tabletop")
    ],"After this challenge"):'');
}
const slideGroups=[
  ["Concepts",["Overview","Key concept","Example","Interactive"]],
  ["Practice",["Work through it","Application"]],
  ["Cases",["Case briefing","Case evidence","Case decision","Case takeaway"]],
  ["Recap and assessment",["Recap","Quiz"]]
];
function resumeDeck(i){
  const slide=data.positions[i]??0;
  return navButton("presentation/"+i+"/"+slide, data.positions[i]===undefined?"Open presentation":"Resume presentation · slide "+(slide+1));
}
function slideFinder(slides,prefix,slide){
  return '<details class="slide-finder"><summary>Find a slide</summary>'+slideGroups.map(([label,kinds])=>
    '<h3>'+label+'</h3><ol>'+slides.map(([title,,kind],n)=>kinds.includes(kind)?
      '<li value="'+(n+1)+'">'+navButton(prefix+n,title,n===slide)+'</li>':"").join("")+'</ol>').join("")+'</details>';
}
function moveSlide(delta){
  const article=main.querySelector("[data-deck]");
  if(!article)return false;
  const {deck,slide,total}=article.dataset;
  const target=Number(slide)+delta;
  if(target<0||target>=Number(total))return false;
  navigate("presentation/"+deck+"/"+target);
  return true;
}
document.addEventListener("keydown",e=>{
  if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||
    e.target.closest("input,textarea,select,[contenteditable],summary,[data-question]"))return;
  if(e.key==="Escape"&&main.classList.contains("present-expanded")){void toggleFullScreen();return;}
  if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
    if(moveSlide(e.key==="ArrowLeft"?-1:1))e.preventDefault();
  }
});
let touchStart;
main.addEventListener("touchstart",e=>{
  touchStart=e.touches.length===1&&e.target.closest("[data-deck]")&&
    !e.target.closest("button,a,input,textarea,summary,details")?e.touches[0]:null;
},{passive:true});
main.addEventListener("touchend",e=>{
  if(!touchStart)return;
  const touch=e.changedTouches[0];
  const dx=touch.clientX-touchStart.clientX, dy=touch.clientY-touchStart.clientY;
  touchStart=null;
  if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5)moveSlide(dx>0?-1:1);
},{passive:true});
main.addEventListener("touchcancel",()=>{touchStart=null;},{passive:true});
document.addEventListener("fullscreenchange",()=>{
  const control=main.querySelector("[data-fullscreen]");
  if(control)control.textContent=document.fullscreenElement?"Exit full screen":"Full screen";
});
async function toggleFullScreen(){
  if(main.classList.contains("present-expanded")){main.classList.remove("present-expanded");main.querySelector("[data-fullscreen]").textContent="Full screen";return;}
  if(document.fullscreenElement){await document.exitFullscreen();return;}
  if(main.requestFullscreen) {
    try {await main.requestFullscreen();return;} catch {}
  }
  main.classList.toggle("present-expanded");
  const control=main.querySelector("[data-fullscreen]");
  if(control)control.textContent=main.classList.contains("present-expanded")?"Exit full screen":"Full screen";
}

const facilitation=[
  ["Initial coordination","A shared situation summary, a coordination map and three priority decisions with named leads.","Which facts are confirmed? Who must agree on the first handover?"],
  ["Monitoring and evidence","An updated board, recorded evidence for each decision, and a clear response–security interface.","Which new finding changed a decision? What remains uncertain and who owns it?"],
  ["Transition and recovery","Three reviewed decisions, assigned follow-up and a final report with two improvements.","Which actions continue after transition? What would cause you to reopen a decision?"]
];
function instructor(){
  const entries=injects.map(([title],n)=>{
    const [objective,outputs,prompts]=facilitation[n];
    return '<section class="panel"><h2>'+title+'</h2><p><strong>Focus</strong> '+objective+
      '</p><p><strong>Expected group outputs</strong> '+outputs+'</p><p><strong>Debrief prompts</strong> '+prompts+'</p>'+
      '<div class="actions">'+(n>data.exercise.released?'<button data-release="'+n+'" '+(n===data.exercise.released+1?'':'disabled')+'>Release update</button>':navButton("practice/"+n+"/0","Open released update"))+'</div></section>';
  }).join("");
  const minutes=data.exercise.minutes??10;
  main.innerHTML=panel(heading("MERIDIA tabletop","Instructor view","Choose an interval between updates and start the exercise. Updates release automatically on the timer. You can also release the next update early.")+
    '<label>Minutes per update <input id="release-minutes" type="number" min="1" max="120" value="'+minutes+'"></label>'+
    '<p id="release-clock" role="status"></p><div class="actions"><button data-timed-exercise>'+(data.exercise.controlled?"Restart timed session":"Start timed session")+
    '</button>'+(data.exercise.controlled?'<button data-free-exercise>Return to self-paced mode</button>':'')+
    navButton("practice","Participant overview")+'</div>')+entries;
}
function updateInstructorClock(){
  const clock=document.querySelector("#release-clock");
  const due=data.exercise.due;
  if(!data.exercise.controlled)return;
  if(!due){if(clock)clock.textContent="All updates released.";return;}
  const waiting=data.exercise.released<injects.length-1;
  const seconds=Math.ceil(Math.max(0,due-Date.now())/1000);
  if(clock){
    const message=!waiting?"All updates released.":seconds?
      Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0")+" until the next update.":"The next update is ready to release.";
    if(clock.textContent!==message)clock.textContent=message;
  }
  if(!seconds&&waiting){
    data.exercise.released++;
    data.exercise.due=data.exercise.released<injects.length-1?Date.now()+data.exercise.minutes*60000:null;
    persist();
    if(location.hash==="#practice/instructor")instructor();
    else if(location.hash==="#practice"||main.querySelector("[data-awaiting-release]"))route(false);
  }
}
function tabletopBoard(stage){
  return '<aside class="panel tabletop-board"><h2>Response board</h2>'+groups.map(([k,label,help])=>field(stage+"-"+k,label,help)).join("")+'</aside>';
}

function presentation(i,requestedSlide){
  const slides=lessonSlides(i);
  const slide=/^\d+$/.test(requestedSlide??"")?Math.min(Number(requestedSlide),slides.length-1):0;
  const [title,body,kind]=slides[slide];
  const prefix="presentation/"+i+"/";
  data.positions[i]=slide;
  data.lastDeck=i;
  persist();
  const full=document.fullscreenElement||main.classList.contains("present-expanded");
  main.innerHTML='<article class="panel presentation" data-deck="'+i+'" data-slide="'+slide+'" data-total="'+slides.length+'" aria-label="Lesson presentation">'+
    '<div class="presentation-tools">'+pageNav([
      slide?navButton(prefix+(slide-1),"Previous slide"):'<button disabled>Previous slide</button>',
      slide+1<slides.length?navButton(prefix+(slide+1),"Next slide"):'<button disabled>Next slide</button>',
      '<button data-fullscreen>'+(full?'Exit full screen':'Full screen')+'</button>',
      '<output>'+(slide+1)+' / '+slides.length+'</output>'
    ],"Presentation controls")+'</div>'+
    '<p class="eyebrow">Lesson '+(i+1)+' · '+kind+' · Slide '+(slide+1)+' of '+slides.length+'</p>'+
    '<progress class="progress" max="'+slides.length+'" value="'+(slide+1)+'" aria-label="Slide progress"></progress><h1>'+title+'</h1>'+
    presentationVisual(i,kind,slide)+body+slideContext(i,kind)+slideFinder(slides,prefix,slide)+
    pageNav([navButton("lesson/"+i+"/0","Back to lesson"),slide===slides.length-1&&i+1<lessons.length?
      resumeDeck(i+1):""],"Lesson navigation")+'</article>';
}

function lesson(i,step){
  const [day,title,description,sections,example,,refs]=lessons[i];
  const group=courseGroups.findIndex(([label])=>label===day);
  const last=sections.length+1;
  const labels=[...sections.map((_,n)=>'Topic '+(n+1)),"Application","Quiz"];
  const expansion=lessonExamples[i][step];
  const body=step<sections.length?'<h2>'+sections[step][0]+'</h2><p>'+sections[step][1]+'</p><h3>Picture it</h3><p>'+expansion[0]+'</p><div class="callout"><strong>Remember</strong><p>'+expansion[1]+'</p></div>'+navButton("lesson/"+i+"/"+sections.length,"Explore the lesson visual"):
    step===sections.length?'<h2>Apply the idea</h2><p>'+example+'</p><section class="lesson-visual" id="lesson-visual">'+lessonVisual(i)+'</section><h3>Reference guides</h3><p>Open an in-app guide for an explanation and workshop examples.</p>'+toolLinks(lessonTools[i])+'<details><summary>Original sources</summary><ul>'+refs.map(n=>sourceLink(sources[n])).join("")+'</ul></details>':
    '<h2>Check your understanding</h2><section id="lesson-assessment">'+renderAssessment(i)+'</section>';
  main.innerHTML=panel(heading(day+" · Lesson "+(i+1)+" of "+lessons.length,title,step===0?description:"")+
    pageNav([navButton("course/"+(group<0?2:group),"Lesson list"),resumeDeck(i),...labels.map((name,n)=>navButton("lesson/"+i+"/"+n,name,n===step))],"Lesson pages"))+
    panel('<p class="eyebrow">Page '+(step+1)+' of '+labels.length+'</p>'+body+
    pageNav([step>0?navButton("lesson/"+i+"/"+(step-1),"Previous page"):i>0?navButton("lesson/"+(i-1)+"/0","Previous lesson"):"",
      step<last?navButton("lesson/"+i+"/"+(step+1),"Next page"):i<lessons.length-1?navButton("lesson/"+(i+1)+"/0","Next lesson"):navButton("practice","Start tabletop")],"Continue lesson"));
}
const guidePages = {
standards:[
["Before an incident","What must a country have ready?","GSR Part 7 sets international safety requirements for nuclear and radiological emergencies. Think of it as a list of capabilities a country should be able to demonstrate. The approved national plan is where responders find their actual duties, authorities and contacts.",["Requirement 1 calls for a coordinated emergency management system. Requirement 2 calls for clear roles and responsibilities.","Requirement 4 starts with hazard assessment: what may happen, who might be affected and what capabilities are needed?","Preparedness means having working arrangements: staffed contacts, training, equipment, communications and ways to test them."],"For a missing source near a harbour, identify who receives a report at night, who can activate the plan and who can get qualified radiation advice."],
["During the response","How does an initial report become action?","Recognition, notification and activation are separate jobs. Someone recognizes a credible sign, the designated recipient gets the report, and the authorized person activates the relevant arrangements.",["Requirement 7 covers identifying, notifying and activating. Record the time, location, what was seen and what help is needed.","Requirement 9 covers urgent protective actions and other response actions. The people authorized under the plan review actions as information improves.","Requirements 11 and 12 cover worker and helper protection and medical response. Assign trained people and coordinate early with health services."],"A reported missing package justifies checking the facts and using the reporting arrangements. Confirmed contamination may change which additional actions are needed."],
["Public information","What do Requirements 10 and 13 add?","Requirement 10 covers prompt warnings and protective instructions for people who could be affected. Requirement 13 covers communication throughout the event, including updates as facts and decisions change.",["A warning needs an audience, an affected area, a clear action and a way to get the next update.","Paragraph 5.69 calls for continued useful, accurate and clear information even when usual channels are damaged or overloaded.","Requirement 18 covers ending the emergency phase. Requirement 19 calls for analysing the emergency and acting on lessons."],"If mobile networks are overloaded, use an approved backup channel to repeat the same instruction. Record when it was issued and who acknowledged it."]
],
command:[
["Joint roles","How do safety and security teams work together?","A nuclear security event may require an investigation while a radiological emergency requires prompt protection of people. The two streams can run at the same time. NSS 37-G helps a country prepare the agreements that join them.",["Map who leads protective decisions, investigations, technical assessment and public information under national arrangements.","Agree the information each team needs, who can receive sensitive details and who settles disagreements.","Plan how the scene connects to local and national coordination. Authorities may have different duties and still work from common priorities."],"The police lead can state what needs preserving. The radiological adviser states what is safe to do. Incident coordination records the joint access decision."],
["Decision handoffs","What belongs in a handoff?","A handoff is a transfer of information or responsibility. A short handoff names the sender, receiver, action, known facts, missing facts and when the decision will be reviewed.",["Report uncertainty clearly, such as “container identification is still pending.”","Confirm receipt. Keep a shared decision record with time and owner.","Give the public verified protective information through the approved route. Share investigative details only through appropriate channels."],"If two organizations assume the other has warned the hospital, the warning may never arrive. Assign one sender and record the hospital’s acknowledgment."]
],
first:[
["First report","What can a trained first team organize?","The first-responder manual gives role-based action guides. It helps teams organize the early response while incident command obtains specialist advice.",["Report from a safe position. Record location, observed markings, casualties, other hazards and a callback contact.","Keep people away in line with the plan. Leave examination or movement of a suspected source to authorized specialists.","Request radiological support and coordinate medical care and receiving-facility notification in parallel."],"A useful first report distinguishes “a labelled item was seen” from “a source was identified.” The second claim needs verification."],
["Worker protection","Why are there different protective measures?","Time, distance and suitable shielding address external exposure. Protective clothing and controlled movement help limit transfer of radioactive material. A dosimeter tracks exposure.",["Before an assignment, identify the authorized task, team, communications, protective measures and when to stop or reassess.","Keep a record of who entered, why and when. Follow the plan for monitoring and reporting.","Radiological and conventional hazards can coexist. Plan alongside medical, fire and other specialists."],"Gloves can help keep material off hands. A reading and technical advice are still needed to assess external radiation."],
["Care and scene layout","Why plan movement early?","A controlled route helps prevent unnecessary transfer while keeping urgent care moving. The organization of the scene changes as experts learn more.",["Alert the hospital about urgent clinical needs and any contamination concern.","Urgent lifesaving actions should go ahead with feasible precautions.","Record boundary changes and tell teams which entry and exit routes now apply."],"When new measurements change the access boundary, tell the team at the gate, dispatch and the patient transport team."]
],
criteria:[
["Three terms","What is the difference between a generic criterion, EAL and OIL?","A generic criterion gives a radiation-protection basis for action, often expressed as dose. An emergency action level (EAL) is a predefined observable sign used for classification or activation. An operational intervention level (OIL) is a measurable value corresponding to a generic criterion.",["An EAL can be tied to an observed facility condition, depending on the approved plan.","An OIL can relate a specified field or sample measurement to a particular response decision.","A projected dose is an estimate of dose that may be received. Other criteria may concern dose already received."],"A facility condition may prompt activation early. Later, suitable survey results help the technical team review what protection is needed."],
["Using a result","What should you check before comparing numbers?","A reading only makes sense with the quantity, unit, method and situation it describes. The response plan determines which criterion and actions apply.",["Check whether the result is a dose rate, surface reading or laboratory concentration.","Verify instrument, time, location, conditions and whether the method matches the criterion.","Ask the qualified team to state the proposed action, its limits and the evidence that would change it."],"A surface-detector count and an ambient dose-rate reading are answers to different questions. A similar-looking number does not make them interchangeable."],
["How to read GSG-2","How does it fit with the newer requirements?","GSG-2 explains the reasoning behind protective and other response criteria and gives operational examples. It was issued in support of GS-R-2, which GSR Part 7 superseded.",["Read the concepts alongside GSR Part 7 and the current approved plan.","Default examples are linked to measurement conditions and circumstances.","Published examples help explain the approach. The applicable response criteria come from approved arrangements and technical advice."],"In the tabletop, record which result the decision needs and ask which adopted criterion applies before recommending a boundary change."]
],
monitoring:[
["Choosing the question","What are we trying to find out?","TECDOC-1092 explains how to plan monitoring so that a reading helps a decision. Area dose rate, contamination on a surface and activity in a sample answer different questions.",["An area survey helps show how the field varies over locations at the recorded time.","A surface survey checks for material on a person, item or area using an appropriate instrument and method.","A laboratory sample can answer more specific questions about a material, such as what radionuclides are present."],"Start with “Can people use this route?” Then ask specialists what needs to be measured to support that decision."],
["Recording the evidence","What makes a result usable?","A result is like a pin on a map plus a note about how it was obtained. Other teams need both to understand it.",["Record place, time, unit, instrument, reading and relevant measurement conditions.","Distinguish a checked location from nearby areas with no observations.","For samples, maintain identity and traceability when handing them to another team."],"“35 at the gate” lacks the unit, instrument, time and measurement question. Add those details before anyone compares the result."],
["Updating decisions","How does monitoring change the response?","An early survey may indicate where more measurements are needed. Later checks can refine the picture, assess changes or help evaluate cleanup.",["Show gaps on the shared map alongside checked locations.","Report promptly when results could change a priority, restriction or worker-protection decision.","Log who reviewed the result and which decision they made or deferred."],"One verified reading near the loading area supports a statement about that location. It cannot describe every neighbouring street."]
],
medical:[
["Urgent care","What happens when someone may be contaminated?","The medical guide helps services prepare for people who are injured, exposed, contaminated or worried. Triage means deciding who needs care first. Urgent lifesaving treatment takes priority, with feasible precautions.",["Exposure, contamination and injury are separate questions. Symptoms alone do not establish a radiation dose.","Warn the receiving hospital early so it can arrange patient flow and radiation protection support.","Qualified staff decide on assessment, treatment, monitoring and follow-up."],"Three people arrive independently in MERIDIA. Assess each person’s condition and history. The fact that they arrived near the same time does not establish the same exposure."],
["Patient handover","What information does the hospital need?","Give a short clinical and incident summary first. Separate confirmed facts from reasonable concerns and unavailable data.",["State urgent injuries, symptoms, care given and the patient’s likely incident history.","Share known measurements with units and context. Say when measurements are pending or unavailable.","Describe feasible precautions already used and how the hospital can contact incident coordination."],"A practical handover might say the patient was near the loading area, needs urgent injury care and has no confirmed survey result yet."],
["Different patients","Why can follow-up differ?","A contaminated surface, a possible intake and external exposure describe different problems. Assessment teams combine patient history, examination and technical information.",["Keep credible concerns documented for specialist follow-up.","Plan where people needing urgent care, screening or reassurance will go.","Protect patient confidentiality when coordinating with other agencies and the public."],"The hospital can request technical advice while continuing care. The public update can explain that assessments are underway without releasing patient details."]
],
evidence:[
["Safety and investigation","What takes priority at a radiological crime scene?","NSS 22-G explains how trained investigators and radiation specialists can work at the same scene. Protection of life and safety comes first. The investigation team preserves evidence wherever compatible with protective work.",["Coordinate who can authorize access and obtain technical advice before planned evidence work.","Agree what information each team needs, including known hazards and whether items were moved.","Document changes caused by lifesaving actions where practical."],"If moving an injured person changes the scene, give care promptly. Record changes when possible and pass them to the investigation lead."],
["Chain of custody","How do you keep track of evidence?","Chain of custody is the documented history of an item from identification through each transfer. It helps the receiving team show what happened to the item and who controlled it.",["Record the item identifier, where it was found, time and people responsible.","Confirm that the authorized receiving team understands the hazard and accepts custody.","Specialists decide safe handling, transport and storage under the applicable arrangements."],"In the access-and-evidence inject, identify who assesses the potentially contaminated item, who approves its movement and who accepts it."]
],
exercise:[
["Design","What are we trying to prove?","EPR–Exercise explains preparation, conduct and evaluation. A drill practises one task. A tabletop lets teams talk through decisions. A functional or field exercise can test more of the response in real time.",["Choose a specific objective before writing the scenario.","Write injects that create the decision or task you need to observe.","Give players, controllers and evaluators distinct responsibilities."],"Test whether a complete report can reach the duty contact through a backup route and receive acknowledgment."],
["Evaluate and improve","How do we know a fix worked?","Look at evidence against the agreed objective. Record facts about what happened before deciding what caused a problem.",["Collect message timestamps, missing fields and acknowledgment records.","Debrief with the people who performed the task, then confirm findings in the evaluation.","Assign an owner, due date and retest for each corrective action."],"If the backup number was outdated, assign one person to correct the list and use the same exercise objective to verify the new route."]
],
public:[
["Prepare the channels","Who needs the warning and how will it reach them?","GSG-14 explains how to communicate before, during and after an emergency. Prepare for different audiences, including people near the affected area, visitors and people who need accessible formats.",["Agree who approves protective instructions and who issues updates.","Arrange backup channels in case usual networks are damaged or overloaded.","Use established local messengers to relay the same verified instruction."],"Test whether people on the affected island can hear the warning in the languages and formats they need when mobile data is unavailable."],
["Build the message","What should the first public message say?","Give people something clear to do. The workshop’s four-part message covers what is known, what is being done, how you show care and when you will update.",["State the place and people the instruction applies to.","Distinguish verified facts from what is still being checked.","Give one clear action and the time or channel for the next update."],"Exercise message: “Teams are checking a possible hazard at the loading area. Please keep clear of the marked area. We will give another update at 16:00.”"],
["Sustain trust","What if the public doubts the message?","Explain how facts were checked and what is still unknown. Keep promises about update timing and explain why guidance changes.",["Acknowledge practical concerns such as transport, work or family access.","Correct mistakes plainly and update the same channels that carried the earlier message.","Track common questions and address them in later updates without repeating unnecessary rumours."],"If monitoring changes an access decision, tell people which area changed, why and what action now applies."]
],
international:[
["USIE","How is urgent information shared internationally?","USIE is the IAEA’s Unified System for Information Exchange in Incidents and Emergencies. Official contact points use it to exchange urgent information with the IAEA and participating authorities.",["Verify the designated national contact and approved backup route before an event.","A field report should state what happened, where and when, what is confirmed and what is being checked.","The designated national channel determines how to send official notifications."],"A unit receiving an island report passes it through command and authorized arrangements. The national contact can then decide how to share the verified information."],
["RANET","How does a State ask for specialist support?","RANET is the IAEA Response and Assistance Network. It helps coordinate specialized assistance requested by a State through official channels.",["Describe the missing capability, why it is needed and when it would help.","Examples include survey capacity, laboratory analysis, medical advice or dose assessment.","Identify a liaison and what local support is available for incoming assistance."],"“We need analysis of environmental samples that cannot be processed locally” is more actionable than “send help.” The authorized State channel approves and sends the request."]
],
recovery:[
["Ending the emergency phase","What still needs to be decided after the source is secure?","GSG-11 explains how to prepare for ending the emergency phase and moving into longer-term management. The decision depends on evidence and agreed criteria.",["Assess residual hazards and review which protective actions remain justified.","Arrange any required monitoring, medical follow-up and management of contaminated materials.","Document who authorizes the transition, who takes each remaining task and when it will be reviewed."],"In MERIDIA, securing the source resolves one risk. Survey results and agreed criteria still inform whether access restrictions change."],
["Explain the transition","What do affected people need to know?","People need to understand what changed, why decisions changed and what they should do now. Involve affected groups as appropriate and explain where questions will be answered.",["Publish the reason for changes in restrictions and who they affect.","Give a contact and update schedule for continuing issues.","Retain records of decisions, their basis and unresolved commitments."],"If only one loading lane can reopen, describe the boundary, the remaining restriction and when it will be reviewed."],
["Fukushima lessons","What can a workshop learner take from Fukushima?","The IAEA’s Fukushima review emphasizes preparing for decisions under uncertainty, coordinating information and planning the transition to recovery in advance.",["Clarify who is responsible for ending or changing actions.","Use measurements and local dialogue to refine longer-term decisions.","Turn lessons into procedures and exercises that test whether the agreed arrangements work."],"Practise writing a handover that names the owner, technical evidence, remaining restriction and next review date."]
]
};

function toolReference(id, requestedPage){
  const index=toolkit.findIndex(item=>item[0]===id);
  if(index>=0){
    const [,title,category,question,blocks,...refs]=toolkit[index];
    const pages=guidePages[id];
    const page=requestedPage==="summary"?"summary":Number(requestedPage??0);
    const current=page==="summary"||Number.isInteger(page)&&page>=0&&page<pages.length?page:0;
    const prefix="toolkit/"+id+"/";
    const sections=pageNav([...pages.map(([label],n)=>navButton(prefix+n,label,n===current)),
      navButton(prefix+"summary","Quick recap",current==="summary")],"Guide sections");
    let body;
    if(current==="summary"){
      body='<h2>Quick recap</h2>'+blocks.map(([label,copy])=>'<h3>'+label+'</h3><p>'+copy+'</p>').join("");
    }else{
      const [,topic,explanation,points,example]=pages[current];
      body='<p class="eyebrow">Section '+(current+1)+' of '+pages.length+'</p><h2>'+topic+'</h2><p>'+explanation+'</p>'+
        '<ul>'+points.map(point=>'<li>'+point+'</li>').join("")+'</ul>'+
        '<div class="callout"><strong>Workshop example</strong><p>'+example+'</p></div>';
    }
    main.innerHTML=panel(heading(category,title,question)+sections)+panel(body+
      pageNav([navButton("toolkit","All guides"),
        current==="summary"?navButton(prefix+(pages.length-1),"Previous section"):current>0?navButton(prefix+(current-1),"Previous section"):"",
        current==="summary"?"":current<pages.length-1?navButton(prefix+(current+1),"Next section"):navButton(prefix+"summary","Quick recap"),
        current==="summary"&&index+1<toolkit.length?navButton("toolkit/"+toolkit[index+1][0],"Next guide"):""],"Guide navigation")+
      '<details><summary>Original sources</summary><ul>'+refs.map(n=>sourceLink(sources[n])).join("")+'</ul></details>');
    return;
  }
  main.innerHTML=panel(heading("Official guidance","Reference toolkit","Open any guide to read its workshop-relevant guidance, worked examples and quick recap here.")+
    '<ul class="guide-index">'+toolkit.map(([key,title,category])=>'<li>'+navButton("toolkit/"+key,title)+'<small>'+category+'</small></li>').join("")+'</ul>'+
    pageNav([navButton("refs","Source list"),navButton("toolkit/check","Reference quiz")],"Reference navigation"));
}
function referenceQuiz(){
  main.innerHTML=panel(heading("Reference toolkit","Check your understanding",
    "Which guide helps explain whether a measurement matches a protective-action trigger?")+
    '<div class="options"><button data-reference-answer="criteria">GSG-2</button><button data-reference-answer="public">GSG-14</button><button data-reference-answer="international">USIE</button></div><p id="tool-feedback" role="status" class="feedback"></p>'+navButton("toolkit","Guide index"));
}
const tabletopPages=["Briefing","Response board","Decision 1","Decision 2","Decision 3","Model response"];
function practice(stage,step){
  const released=data.exercise.controlled?data.exercise.released:injects.length-1;
  const stages=injects.map(([title],n)=>n<=released?navButton("practice/"+n+"/0","Inject "+(n+1)+" · "+title,stage===n):
    '<button disabled>Inject '+(n+1)+' · Awaiting release</button>');
  const tabs=pageNav([navButton("practice","Overview",stage===null),...stages,navButton("practice/report","Final report",stage==="report"),navButton("practice/instructor","Instructor view")],"Tabletop sections");
  const status='<p id="save-status" class="save-status muted" role="status">'+(saved?"Drafts stay in this browser.":"Browser storage unavailable. Download your report to keep your work.")+'</p>';
  if(stage===null){
    main.innerHTML=panel(heading("Fictional tabletop","MERIDIA exercise","A sealed Cs-137 source went missing. Monitoring confirmed localized surface contamination near a possible container and police are investigating possible interference.")+
      '<p>Work through three incident updates. For each, update the response board and record three decisions with leads before comparing your work with the model response.</p>'+tabs+status);
    return;
  }
  if(stage==="report"){
    main.innerHTML=panel(heading("MERIDIA tabletop","Final group report","Summarize the response, record one unresolved interface and propose two improvements.")+tabs+status+
      finalFields.map(x=>field(...x)).join("")+
      '<div class="actions"><button class="primary" data-export>Download report</button>'+navButton("practice/preview","Preview report")+'</div>');
    return;
  }
  if(stage==="preview"){
    main.innerHTML=panel(heading("MERIDIA tabletop","Report preview")+pageNav([navButton("practice/report","Back to final report"),'<button data-export>Download report</button>'],"Report navigation")+'<pre class="output">'+esc(report())+'</pre>');
    return;
  }
  if(stage>released){
    main.innerHTML=panel(heading("MERIDIA tabletop","Awaiting release","This update will open when the timer ends or the instructor releases it.")+'<div data-awaiting-release>'+tabs+'</div>');
    return;
  }
  const [title,situation,model,gaps]=injects[stage];
  const prefix="practice/"+stage+"/";
  let body;
  if(step===0)body='<p>'+situation+'</p><h2>Decision references</h2>'+toolLinks(injectTools[stage])+
    (stage?'<details><summary>Earlier board updates</summary><div class="output">'+esc(report(stage))+'</div></details>':'');
  else if(step===1)body="<p>Update the response board with what changed and what needs a decision. The board remains available on the other pages of this update.</p>";
  else if(step<5)body=decisionFields.map(([k,l])=>field(stage+"-"+(step-2)+"-"+k,l)).join("");
  else body='<ol>'+model.map(([a,l])=>'<li>'+a+' <strong>Lead</strong> '+l+'.</li>').join("")+'</ol><p>'+gaps+'</p>';
  main.innerHTML=panel(heading("MERIDIA · Inject "+(stage+1),title)+tabs+
    pageNav(tabletopPages.map((label,n)=>navButton(prefix+n,label,n===step)),"Pages for this inject")+status)+
    '<div class="tabletop-layout">'+panel('<h2>'+tabletopPages[step]+'</h2>'+body+pageNav([
      step>0?navButton(prefix+(step-1),"Previous page"):"",
      step<5?navButton(prefix+(step+1),"Next page"):stage<2?navButton("practice/"+(stage+1)+"/0","Next inject"):navButton("practice/report","Final report")
    ],"Continue tabletop"))+tabletopBoard(stage)+"</div>";
}
function route(focus=true){
  const [place,value,sub,sourcePage]=location.hash.slice(1).split("/");
  const integer=(s,max)=>/^\d+$/.test(s??"")&&Number(s)<=max?Number(s):0;
  const section={course:"home",lesson:"home",presentation:"home",refs:"toolkit"}[place]??place;
  document.querySelectorAll("header [data-go]").forEach(b=>{
    if(b.dataset.go===(section||"home"))b.setAttribute("aria-current","page");
    else b.removeAttribute("aria-current");
  });
  if(place!=="presentation"){
    main.classList.remove("present-expanded");
    if(document.fullscreenElement===main)document.exitFullscreen();
  }
  switch(place){
    case "course":course(integer(value,courseGroups.length-1));break;
    case "presentation":{
      const i=integer(value,lessons.length-1);
      data.current=i;presentation(i,sub);break;
    }
    case "lesson":{
      const i=integer(value,lessons.length-1);
      data.current=i;
      lesson(i,integer(sub,lessons[i][3].length+1));break;
    }
    case "practice":if(value==="instructor"){instructor();updateInstructorClock();break;}practice(value==="report"||value==="preview"?value:value===undefined?null:integer(value,2),integer(sub,5));break;
    case "toolkit":if(value==="check")referenceQuiz();else toolReference(value,sub);break;
    case "terms":glossary();break;
    case "refs":references();break;
    case "academy":academyRoute(value,sub,sourcePage);break;
    case "mission-board":home();break;
    default:academyHome();
  }
  if(focus){main.scrollTop=0;window.scrollTo(0,0);main.focus({preventScroll:true});}
}
function navigate(path){
  if(location.hash==="#"+path)route();
  else location.hash="#"+path;
}
window.addEventListener("hashchange",()=>route());

function report(limit=3){
  if(data.exercise.controlled)limit=Math.min(limit,data.exercise.released+1);
  const val=k=>data.board[k]?.trim()||"[pending]";
  const out=["MERIDIA · Integrated tabletop exercise"];
  for(let s=0;s<limit;s++){
    out.push("", "INJECT "+(s+1)+" · "+injects[s][0],injects[s][1]);
    for(const [k,l] of groups.slice(0,2))out.push(l+" — "+val(s+"-"+k));
    out.push("Priority decisions");
    for(let i=0;i<3;i++){
      out.push("  Decision "+(i+1));
      for(const [k,l] of decisionFields)out.push("    "+l+" — "+val(s+"-"+i+"-"+k));
    }
    out.push(groups[2][1]+" — "+val(s+"-"+groups[2][0]));
  }
  if(limit===3)for(const [k,l] of finalFields)out.push("",l+" — "+val(k));
  return out.join("\n");
}
function glossary(){
  main.innerHTML='<div class="panel"><h1>Glossary</h1><label class="field">Find a term<input type="search" id="term-search" placeholder="Try dose or contamination"></label><p id="term-count" class="muted" role="status"></p><dl class="terms" id="term-list"></dl></div>';showTerms("");
}
function showTerms(q){
  const rows=Object.entries(terms).filter(([t,d])=>(t+" "+d).toLowerCase().includes(q.toLowerCase().trim()));
  document.querySelector("#term-list").innerHTML=rows.map(([t,d])=>'<dt>'+t+'</dt><dd>'+d+'</dd>').join("");
  document.querySelector("#term-count").textContent=rows.length?rows.length+" terms":"No matching terms";
}
function sourceLink([label,url]){return '<li><a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+'</a></li>';}
function references(){
  main.innerHTML='<div class="panel"><h1>Sources and further reading</h1><h2>Workshop materials</h2><ul><li><strong>Day 1</strong> · EPR goals, framework, security threats, roles, interfaces, IAEA support and course logistics.</li><li><strong>Day 2</strong> · Hazard assessment, activation, plans, response facilities, initial priorities, worker protection, coordination and monitoring.</li><li><strong>Day 3</strong> · Monitoring, contamination management, evidence, drills, exercises and evaluation.</li><li><strong>Day 4</strong> · Public communication, integrated response, lessons from emergencies and the MERIDIA tabletop briefing.</li></ul><h2>Official guidance</h2><ul>'+sources.map(sourceLink).join("")+'</ul></div>';
}
document.addEventListener("click",e=>{
  const b=e.target.closest("button");
  if(!b)return;
  if(b.dataset.route||b.dataset.go||b.dataset.tool){
    navigate(b.dataset.route||b.dataset.go||"toolkit/"+b.dataset.tool);
    return;
  }
  if(b.dataset.visualChoice!==undefined){
    const i=Number(b.dataset.visualLesson), choice=Number(b.dataset.visualChoice);
    const visual=document.querySelector("#lesson-visual");
    visual.innerHTML=lessonVisual(i,choice);
    visual.querySelector('[data-visual-choice="'+choice+'"]').focus();
    return;
  }
  if(b.dataset.referenceAnswer){
    const feedback=document.querySelector("#tool-feedback");
    const correct=b.dataset.referenceAnswer==="criteria";
    feedback.className="feedback "+(correct?"correct":"incorrect");
    feedback.textContent=correct?"Correct. GSG-2 explains how measurable criteria support protective decisions.":"Try again. Look for guidance on interpreting measurable criteria for protective decisions.";
    return;
  }
  if(b.hasAttribute("data-fullscreen")){void toggleFullScreen();return;}
  if(b.hasAttribute("data-timed-exercise")){
    const minutes=Math.min(120,Math.max(1,Math.round(Number(document.querySelector("#release-minutes").value)||10)));
    data.exercise={controlled:true,released:0,minutes,due:Date.now()+minutes*60000};
    persist();instructor();updateInstructorClock();return;
  }
  if(b.hasAttribute("data-free-exercise")){
    data.exercise={};persist();instructor();return;
  }
  if(b.dataset.release!==undefined){
    const next=Number(b.dataset.release);
    if(!data.exercise.controlled||next!==data.exercise.released+1)return;
    data.exercise.released=next;
    data.exercise.due=next<injects.length-1?Date.now()+data.exercise.minutes*60000:null;
    persist();instructor();updateInstructorClock();return;
  }
  if(b.dataset.question!==undefined||b.hasAttribute("data-review-missed")){
    const i=data.current;
    const area=document.querySelector("#lesson-assessment");
    const reviewing=area.dataset.missed==="true";
    const answers=data.assessment[i]??={};
    if(b.dataset.question!==undefined){
      answers[b.dataset.question]=Number(b.dataset.option);
      if(assessment(i).every((q,n)=>answers[n]===q[2]))data.done[i]=true;
      persist();
    }
    const missed=b.hasAttribute("data-review-missed")?!reviewing:reviewing;
    area.dataset.missed=String(missed);
    area.innerHTML=renderAssessment(i,missed);
    (area.querySelector('[data-question="'+b.dataset.question+'"][data-option="'+b.dataset.option+'"]')??
      area.querySelector("button"))?.focus();
    return;
  }
  if(b.hasAttribute("data-export")){
    const url=URL.createObjectURL(new Blob([report()],{type:"text/plain;charset=utf-8"}));
    const link=document.createElement("a");link.href=url;link.download="MERIDIA-Tabletop-Report.txt";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
});
document.addEventListener("input",e=>{
  if(e.target.id==="term-search")showTerms(e.target.value);
  if(e.target.dataset.note){data.board[e.target.dataset.note]=e.target.value;persist();}
});
