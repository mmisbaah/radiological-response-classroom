// Guided-path missions. Each mission entry is the argument list for makeModule():
// [id, level, title, role, sourceKey, section, summary, example, commonError, task, visualNodes, game]

export const foundations = [
  [
    "atoms",
    0,
    "Atoms and radioactive material",
    "All roles",
    "units",
    "Activity",
    "An atom has a nucleus and surrounding electrons. A radioactive nucleus is unstable and can change into a different state, releasing radiation.",
    "Imagine a tray of identical tokens. Each token represents one unstable nucleus that can change at an unpredictable time.",
    "Radioactive material and the radiation it emits are different things.",
    "Explain the difference between the unstable atom, the material containing it and the radiation it emits.",
    [
      "Nucleus|The small core of the atom.",
      "Radioactive material|Contains unstable nuclei.",
      "Radiation|Energy emitted as particles or waves."
    ]
  ],
  [
    "decay",
    0,
    "Decay and half-life",
    "All roles",
    "units",
    "Activity",
    "Half-life is the time for the activity of a large population of the same radionuclide to fall to half through decay.",
    "Start with 80 units of activity. After one half-life 40 remain, then 20, then 10.",
    "Half-life does not describe how quickly contamination moves or is removed.",
    "Start with 120 units. Predict the activity after two half-lives and explain why this does not predict cleanup time.",
    ["Start|120 units of activity.","One half-life|60 units.","Two half-lives|30 units."]
  ],
  [
    "radiation-types",
    0,
    "Radiation types and shielding",
    "All roles",
    "first",
    "Radiation safety basics",
    "Alpha and beta radiation are particles, gamma radiation is electromagnetic energy, and neutron radiation consists of electrically neutral particles. Range and shielding depend on the type, energy and material.",
    "Compare alpha radiation outside intact skin with material that has entered the body. The exposure pathway changes the assessment.",
    "Protective clothing can limit transfer of material. External radiation shielding requires a separate assessment.",
    "Explain why the same barrier cannot be assumed to protect against all four types.",
    [
      "Alpha|Short range externally. Internal intake can matter.",
      "Beta|Penetrates further than alpha. Its energy matters.",
      "Gamma|Penetrating radiation. Shielding depends on energy and material.",
      "Neutron|Shielding needs specific materials and qualified assessment."
    ]
  ],
  [
    "sources",
    0,
    "Sealed and unsealed sources",
    "All roles",
    "first",
    "Radiation safety basics",
    "A sealed source is designed to contain radioactive material. Unsealed material can spread if released or transferred.",
    "An intact source may produce a reading nearby even though no material has transferred.",
    "A label or a meter reading alone does not prove containment is intact.",
    "Explain the difference between observing a radiation field and establishing whether material has moved.",
    [
      "Intact containment|Material stays within its designed enclosure.",
      "Transfer|Material can move on people, objects, air or water."
    ]
  ],
  [
    "exposure",
    0,
    "Exposure and contamination",
    "All roles",
    "first",
    "Radiation safety basics",
    "Exposure means radiation reaches a person. Contamination means radioactive material is where it is unwanted, including on clothing or inside the body.",
    "A person can receive external exposure during an X-ray. Dust deposited on clothing is a model of contamination transfer.",
    "Leaving an external source does not remove material carried on clothing.",
    "Explain both concepts to a beginner using one example of each.",
    [
      "Lamp analogy|Light reaches a person without leaving lamp material on them.",
      "Dust analogy|Material sticks to a sleeve and can transfer."
    ]
  ],
  [
    "units",
    0,
    "Activity, dose and dose rate",
    "All roles",
    "units",
    "Radiation quantities",
    "Bq counts decays per second. Gy measures absorbed energy per kilogram. Equivalent dose in Sv accounts for radiation type. Effective dose in Sv also weights tissues. Dose rate describes how fast a dose quantity accumulates.",
    "In a fictional steady field, 4 µSv/h for 30 minutes gives 2 µSv in that measured quantity. 1 mSv/h is 1,000 µSv/h.",
    "Bq cannot be converted directly into a person's dose without additional information.",
    "Sort Bq, Gy, Sv and µSv/h by meaning. Explain what can be calculated from a constant rate and elapsed time.",
    [
      "Bq|Activity.",
      "Gy|Absorbed energy per kilogram.",
      "Sv|Equivalent or effective dose depending on context.",
      "µSv/h|Rate. Read the prefix and the time unit."
    ]
  ],
  [
    "reading-context",
    0,
    "Readiness check: Interpret a reading",
    "All roles",
    "survey",
    "Measurement and reporting",
    "A reading has meaning only with its unit, time, location, measurement purpose and method. An unmeasured area remains unknown.",
    "A note saying 35 at 10:00 leaves out the quantity, location and instrument.",
    "A number by itself cannot establish personal dose or whether an entire area is clear.",
    "Explain exposure versus contamination. Distinguish Bq, Gy, Sv and dose rate. Name two things a point reading cannot establish.",
    [
      "Known|A reading was recorded at 10:00.",
      "Unknown|Quantity, unit, location, instrument and coverage.",
      "Next question|Ask for the original field record."
    ]
  ]
];

export const monitoring = [
  "monitoring",
  1,
  "Emergency monitoring",
  "Radiological adviser",
  "survey",
  "Monitoring strategy, field records and reporting",
  "Start with the decision, then select measurements that can inform it. Distinguish area dose-rate surveys, individual contamination checks, and environmental or ingestion sampling. Assign teams, instruments, laboratory routes, map coverage and report uncertainty. Record the time, unit, measurement geometry, instrument, background, and whether repeat measurements were comparable.",
  "A survey team records 4 µSv/h at a fictional gate at 10:00. A second team records 40 counts per second at a bench using a contamination probe. The two findings answer different questions. The sheltered waiting point was not measured.",
  "A blank grid cell is not a zero. A detector count is not automatically a dose rate. Use an OIL only within its specified context.",
  "Write a survey interpretation identifying what each measurement supports, the gap that matters, the due time for clarification, and the condition that would change the decision.",
  [
    "Question|What decision must the result inform?",
    "Team and instrument|Select a suitable method for dose rate, surface contamination, air or environmental samples.",
    "Coverage and quality|Locate gaps and document repeat measurements, uncertainty and laboratory context.",
    "Report|Record evidence, limitations, owner and review trigger."
  ],
  "survey"
];

export const applied = [
  [
    "island-brief",
    2,
    "Maldives inter-island coordination brief",
    "Incident coordination",
    "gsr",
    "Integrated planning arrangements",
    "An independent brief describes the evidence and uncertainty, authority, resources, access routes, receiving capabilities, fallback options and review triggers.",
    "Fictional island transport is delayed by weather and reception capacity is unconfirmed. Two reports conflict on the affected area.",
    "Do not assume the named fictional roles are the verified local authorities.",
    "Produce an inter-island brief. Mark each authority, transport arrangement, hospital, lab and receiving capability as requiring local verification until confirmed.",
    [
      "Authority|Identify lead, advisers and alternates to verify.",
      "Transport|Confirm availability, approval, dispatch and fallback.",
      "Receiving capacity|Confirm acceptance, monitoring and laboratory routes.",
      "Review|State what changes priority or route."
    ],
    "island"
  ],
  [
    "meridia",
    2,
    "MERIDIA solo capstone",
    "Incident coordination",
    "gsr",
    "Integrated emergency response",
    "Apply incident coordination, monitoring, communication and recovery across staged updates. Explain decisions and hand over unresolved work.",
    "The three fictional MERIDIA updates cover hospital and media, access and evidence, and recovery handover.",
    "A secured source does not by itself close all coordination and recovery obligations.",
    "Choose a role, commit staged decisions, compare against model outputs and produce a handover.",
    ["Stage 1|Hospital and media.","Stage 2|Access and evidence.","Stage 3|Recovery handover."],
    "meridia"
  ]
];

export const workshopData = [
  [
    "orientation",
    "Start here: workshop orientation",
    "All roles",
    "gsr",
    "Introduction",
    "Use Foundations for prerequisites, Workshop for source topics, and Applied for independent decisions. CLP4NET is the workshop learning platform; agenda and event logistics are indexed in the source register.",
    "A first-time learner starts with units, then finds the Day 2 deck from the reference index.",
    "Workshop attendance and course mastery measure different things.",
    "Write two skills you want to practise and locate their source decks.",
    [
      "Start|Choose Foundations.",
      "Find|Use day and presentation filters.",
      "Return|Resume your last mission stage."
    ]
  ],
  [
    "goals",
    "Goals of emergency preparedness and response",
    "Incident coordination",
    "gsr",
    "Section 2",
    "Prepare to regain control, save lives, limit severe effects, provide medical care, reduce longer-term risk, maintain public trust, mitigate non-radiological consequences, protect property and the environment, and prepare for normal life.",
    "Control access while care is arranged. Explain what is known to nearby businesses and record when restrictions will be reviewed.",
    "Treating every goal as a sequential step creates avoidable delays.",
    "Explain how urgent patient care and preserving access records can proceed together.",
    [
      "Control|Reduce the chance of further exposure.",
      "Care|Coordinate rapid medical assessment.",
      "Trust|Share verified instructions.",
      "Recovery|Identify effects and owners beyond the initial phase."
    ]
  ],
  [
    "framework",
    "IAEA preparedness and response framework",
    "Planning",
    "gsr",
    "Requirements 1, 4, 7, 10, 11, 13 and 25",
    "Safety standards and nuclear security guidance connect through preparedness and response arrangements. Organize the national coordination mechanism, hazard assessment, compatible plans, operational coordination and public communication.",
    "A missing source activates an emergency management interface regardless of whether the cause is known.",
    "Waiting for the cause to be settled before coordinating relevant response functions loses time.",
    "Map a local reporting example to preparedness, response and infrastructure requirements.",
    [
      "Preparedness|Requirement 4 informs the planning basis.",
      "Response|Requirements 7, 10, 11 and 13 concern activation, warnings, worker protection and communication.",
      "Infrastructure|Requirement 25 addresses training, drills and exercises."
    ]
  ],
  [
    "security",
    "Recognizing security implications",
    "Security liaison",
    "gsr",
    "Section 1 and integrated emergency arrangements",
    "A missing source, unexplained alarm or credible report may require both radiological assessment and law enforcement coordination. Share verified observations, preserve the record and coordinate public protection through designated channels.",
    "A discrepancy in an inventory is reported as an observation. The cause remains open pending assessment.",
    "A suspicious observation alone does not prove deliberate action.",
    "Write a short report that distinguishes observed facts from possible explanations.",
    [
      "Observe|Record what was reported and by whom.",
      "Route|Notify designated response and security contacts.",
      "Protect|Coordinate public safety without speculating about cause."
    ]
  ],
  [
    "roles",
    "Roles and authority",
    "Incident coordination",
    "gsr",
    "Requirement 1",
    "Assign roles at national, local and facility levels. The operating organization supplies facility information and performs its assigned actions; the competent authority and regulator have distinct responsibilities. Verify actual legal assignments locally.",
    "An access review needs the competent decision-maker, technical advice, field implementation and notification to affected partners.",
    "An adviser providing a finding does not automatically authorize the resulting action.",
    "Fill in decides, advises, acts and receives for a fictional access restriction review.",
    [
      "Decides|Designated incident authority under the applicable plan.",
      "Advises|Qualified radiological adviser and relevant partners.",
      "Acts|Assigned field staff.",
      "Receives information|Dispatch, affected facilities and communication staff as appropriate."
    ]
  ],
  [
    "interfaces",
    "Safety–security interfaces",
    "Security liaison",
    "gsr",
    "Requirement 1 and Section 5",
    "Interfaces connect people or organizations whose goals overlap. Agree authority, what can be shared, escalation rules and how to preserve continuity across handovers. Consider how fail-safe and fail-secure arrangements interact at a conceptual level.",
    "A hospital needs immediate care information while police need traceability. Share the actionable care information and document any necessary movement.",
    "Coordination is not satisfied by exchanging phone numbers alone.",
    "Draft a handover with recipient, information, restrictions, escalation trigger and acknowledgment.",
    [
      "Exchange|Share necessary actionable information.",
      "Conflict|Agree who owns each decision.",
      "Escalate|Name when unresolved issues move upward.",
      "Handover|Get confirmed receipt."
    ]
  ],
  [
    "international",
    "IAEA notification and assistance",
    "Planning",
    "gsr",
    "International coordination",
    "Distinguish domestic reporting, State-level notification, continuing information exchange and requests for assistance. USIE supports official information exchange. RANET supports coordinating requested assistance. The IEC coordinates IAEA preparedness and response functions.",
    "A field team reports a specialist capability gap to its designated national chain.",
    "A local field report is not an international notification or assistance request.",
    "Identify who reports, who authorizes a request and what capability information must accompany it.",
    [
      "Domestic|Use the designated national arrangements.",
      "USIE|Official information exchange.",
      "RANET|Assistance arrangements.",
      "IEC|IAEA coordination."
    ]
  ],
  [
    "hazards",
    "Hazard assessment and the planning basis",
    "Planning",
    "gsr",
    "Requirement 4 and Table 1",
    "Category I includes facilities with postulated events capable of severe effects off site. II includes facilities requiring off-site protective action without that Category I basis. III covers facilities whose postulated events primarily warrant on-site action. IV covers emergencies in locations that may not be predictable. V covers areas affected by planning zones or distances of facilities in another State.",
    "Illustrative cases include a power plant, some research reactors, an irradiator, an incident involving a source in transport, and a cross-border planning area. Actual classification depends on the documented assessment.",
    "Categories are planning groups, rather than rankings for every incident.",
    "Translate a transport-source hazard into staffing, equipment, facilities and an exercise objective.",
    [
      "I and II|Consider off-site planning needs.",
      "III|Plan the facility response and supporting interfaces.",
      "IV|Provide capabilities that can reach unpredictable locations.",
      "V|Coordinate across jurisdictions."
    ]
  ],
  [
    "activation",
    "Recognition, notification and activation",
    "Dispatch",
    "gsr",
    "Requirement 7",
    "Recognize and validate warning signs. Notify designated recipients with location, time, evidence and uncertainty. Authorized roles activate arrangements, use fallback channels and confirm acknowledgment.",
    "Dispatch receives a report with an approximate location and a non-specific meter alarm. It confirms the location while following the configured notification route.",
    "A sent message is not evidence of receipt.",
    "Write an alert and select a fallback when primary communication fails.",
    [
      "Recognize|Separate credible observation and inference.",
      "Notify|Use required fields and backup route.",
      "Activate|Authorized role calls out and confirms resources."
    ],
    "alert"
  ],
  [
    "plans",
    "Plans, procedures, checklists and role cards",
    "Planning",
    "gsr",
    "Plans and procedures",
    "A plan sets authority and coordination. A procedure assigns steps and records. A checklist verifies completion. A role card shows what one role does next. Compatible facility and national plans need shared triggers, contact routes and handovers.",
    "Compare four documents for the same incident. The plan names the receiving role; the procedure requires acknowledgment; the checklist records it; the role card points to the fallback contact.",
    "A list of duties without a handover or acknowledgment still leaves a gap.",
    "Write one entry for each document and repair a missing receipt step.",
    [
      "Plan|Who is accountable?",
      "Procedure|What sequence is followed?",
      "Checklist|What has actually been completed?",
      "Role card|What does this person do next?"
    ]
  ],
  [
    "facilities",
    "Emergency response facilities and areas",
    "Site coordination",
    "first",
    "Scene organization",
    "Distinguish command post, staging/storage, public information, public processing, triage, hospital and relocation reception, evidence control, access points, exit routes, responder monitoring, and temporary waste or other support areas. Assess safe access, terrain, communications, traffic separation and review triggers.",
    "A blocked road removes the original staging access. The team reviews alternatives and briefs all teams on the change.",
    "A fixed drawing cannot substitute for reassessment as conditions change.",
    "Place command, staging and reception on the fictional map and update the movement routes.",
    [
      "Command|Maintain communications and oversight.",
      "Staging|Support arrival and onward movement.",
      "Reception|Separate flows and preserve access to care.",
      "Review|Reassess when conditions, access or information change."
    ],
    "site"
  ],
  [
    "priorities",
    "Initial response priorities",
    "Incident coordination",
    "first",
    "First responder actions",
    "Notification, access control, medical coordination and mobilization can proceed concurrently, with worker protection and technical advice. Identify which conditions require immediate reassessment.",
    "Dispatch sends the alert while the site lead coordinates access and the medical lead prepares reception.",
    "Waiting for every measurement before starting protective coordination creates avoidable delay.",
    "Build a parallel timeline for dispatch, medical, site and specialist roles.",
    [
      "Dispatch|Notify and confirm.",
      "Site|Coordinate access and updates.",
      "Medical|Prepare urgent care and reception.",
      "Specialist|Assess what evidence is needed."
    ]
  ],
  [
    "workers",
    "Emergency worker and helper protection",
    "Worker safety",
    "gsr",
    "Requirement 11",
    "Identify assigned worker categories and arrangements for helpers; brief and authorize tasks through the plan. Verify applicable reference or turn-back criteria, individual dosimetry, contamination controls, dose recording and follow-up. Different roles require different training and controls.",
    "A task changes after entry was authorized. The supervisor checks the plan, obtains qualified advice and revises the briefing before proceeding.",
    "Protective clothing and a dosimeter serve different purposes. A generic numerical value cannot authorize a task.",
    "Write a worker briefing including assignment, authorization, monitoring, reporting, exit criteria and medical or dose follow-up.",
    [
      "Before|Brief personnel and confirm equipment and authority.",
      "During|Track conditions and individual exposure through assigned arrangements.",
      "After|Record, investigate discrepancies and refer for follow-up as applicable."
    ]
  ],
  [
    "coordination",
    "Unified response coordination",
    "Incident coordination",
    "gsr",
    "Requirement 1",
    "Shared objectives, common terminology, modular roles and integrated communications support coordination. Use a planning cycle and a continuing log to align operations, planning, logistics, command and administrative support.",
    "A new team joins midway. It receives objectives, assignments, leads, unresolved issues and the next review time.",
    "A new organization chart alone does not align decisions.",
    "Draft a shift handover for a response with conflicting requests.",
    [
      "Objectives|Agree the current priorities.",
      "Assignments|Route decisions and support.",
      "Log|Record changes and dependencies.",
      "Handover|Confirm ownership and next review."
    ]
  ],
  [
    "contamination",
    "Contamination management and care",
    "Medical",
    "first",
    "Contamination and medical response",
    "Plan reception, triage, monitoring, decontamination, reassessment, referral and custody or disposal arrangements for belongings and waste. Coordinate urgent care and feasible precautions through trained personnel.",
    "A patient needs urgent care and has uncertain contamination status. The receiving team is notified and records the uncertainty.",
    "Possible contamination alone should not delay urgent lifesaving care.",
    "Sketch the flows of patients, responders and affected belongings through a fictional reception area.",
    [
      "Reception and triage|Identify immediate care needs.",
      "Monitoring|Record findings and limitations.",
      "Decontamination and referral|Use the assigned approach and reassess.",
      "Belongings and waste|Document and route through approved arrangements."
    ]
  ],
  [
    "evidence",
    "Evidence and custody",
    "Security liaison",
    "gsr",
    "Safety–security interface",
    "Track the scene, item and each custody transfer. Coordinate authorized handling, packaging, transport and forensic reception with qualified radiation advice. Record safety-driven changes.",
    "Record fictional item A: moved for urgent care at 10:10, originally near reception, new custodian role documented, specialist assessment pending.",
    "Moving an item without documenting the change breaks traceability.",
    "Write the handover entry and identify who must know about the move.",
    [
      "Identify|Describe item and original position.",
      "Document|Record when, why and by whom it moved.",
      "Transfer|Record recipient and unresolved safety information."
    ]
  ],
  [
    "exercise",
    "Design drills and exercises",
    "Exercise staff",
    "exercise",
    "Exercise design",
    "Select drill, tabletop, functional or full-scale format based on the capability to be observed. Define observable objectives, scenario, MSEL updates, controller actions and expected outputs.",
    "A contact check needs a timed backup-channel drill; multi-agency decisions need a tabletop or functional exercise.",
    "A dramatic scenario is not an observable objective.",
    "Build an exercise record with an objective, format, scenario, one MSEL update, controller action and expected output.",
    [
      "Objective|State observable performance.",
      "Format|Match resources and capability.",
      "MSEL|Specify timing, recipient and simulated information.",
      "Controls|Define what the controller does and what output is expected."
    ]
  ],
  [
    "evaluation",
    "Exercise evaluation",
    "Exercise staff",
    "exercise",
    "Evaluation and corrective action",
    "Prepare evaluators, agree grading criteria, record time and observations, compare performance against objectives, debrief and assign corrective actions with owners and retests.",
    "Observation: acknowledgment came after 14 minutes. Finding: the backup arrangement was slower than the exercise objective. Possible cause: the roster was outdated. Action: revise and retest the roster.",
    "Do not turn a single impression directly into a finding.",
    "Use the worked example to write an observation sheet and a verifiable corrective action.",
    [
      "Observation|Record what actually happened.",
      "Finding|Compare against the objective.",
      "Cause|Test what contributed.",
      "Action|Assign owner, due date and retest."
    ]
  ],
  [
    "communication",
    "Public communication and trust",
    "Public information",
    "public",
    "Emergency communication; GSR Part 7 Req. 10 and 13, para. 5.69",
    "Plan timely warnings and continuing communication across audiences and channels. Show what is confirmed, what people should do, how authorities are helping and when an update is coming. Coordinate approvals, translate verified meanings, monitor rumors and correct errors.",
    "A harbor rumor spreads while mobile data is unreliable. One approved message is relayed through alternative channels and revised when the verified affected area changes.",
    "A communication channel does not reach everyone, and acknowledging uncertainty is more informative than making unsupported assurances.",
    "Draft matching Dhivehi and English messages with action, area and next update.",
    [
      "Audience|Identify language and access needs.",
      "Approval|Use the named authority.",
      "Distribution|Pick primary and backup channels.",
      "Correction|Update the same channels with verified facts."
    ],
    "press"
  ],
  [
    "integration",
    "Integrated response challenges",
    "Incident coordination",
    "gsr",
    "Integrated management arrangements",
    "Work through joint access, urgent care versus evidence, decisions under uncertainty, aligned boundaries, communication and sustained shift handover.",
    "Six mini-cases share a response board. Each one tests a different interface before the capstone.",
    "A verbal agreement is difficult to carry into the next shift without a record.",
    "Write a defensible decision and review trigger for each coordination problem.",
    [
      "Joint access|Who authorizes and who advises?",
      "Care and evidence|Record necessary disruption and notify partners.",
      "Uncertainty|What might reverse the decision?",
      "Boundaries|How do the teams align different controls?",
      "Communications|Who needs actionable information?",
      "Continuity|Who owns the next shift's decision?"
    ]
  ],
  [
    "past-emergencies",
    "Learn from past emergencies",
    "Planning",
    "gsr",
    "Preparedness and response arrangements",
    "Use accident evidence to improve responsibilities, activation, worker protection, medical response, public communication, protective actions, recovery, logistics, training and quality assurance.",
    "Fukushima Daiichi: discuss early decisions under uncertainty, reported monitoring gaps and communication challenges. Compare what decision-makers knew at the time with what later became available.",
    "A lesson is incomplete if it cannot be tied to an observable change.",
    "Choose a lesson from the source deck and specify what happened, what was known, what you learned and how to test it locally.",
    [
      "Event|Describe what happened with source evidence.",
      "Then-known information|Avoid hindsight assumptions.",
      "Lesson|Specify which capability failed or worked.",
      "Local test|Define the owner, exercise and observable outcome."
    ]
  ]
];

export const practiceTemplates = {
  exercise: [
    ["objective","Observable exercise objective"],
    ["format","Format and why it fits"],
    ["scenario","Scenario and assumptions"],
    ["msel","MSEL: time, sender, recipient and inject"],
    ["controller","Controller action"],
    ["output","Expected group output"]
  ],
  evaluation: [
    ["objective","Objective and criterion"],
    ["observation","Time and observed evidence"],
    ["finding","Finding against the criterion"],
    ["cause","Contributing cause to verify"],
    ["action","Corrective action, owner, due date and retest"]
  ],
  integration: [
    ["access","Joint access: two agencies request entry. Identify authority and advice."],
    ["care","A casualty needs urgent help. Document a necessary scene change."],
    ["uncertainty","Two reports disagree. State what would reverse your decision."],
    ["boundaries","Police and radiological boundaries differ. Explain how to align their use."],
    ["communications","Radio traffic is congested. Specify a decision message and receipt check."],
    ["continuity","Staff change shift. Assign ownership and set a review time."]
  ],
  "reading-context": [
    ["exposure","Explain exposure versus contamination with an example."],
    ["quantities","Distinguish Bq, Gy, Sv and dose rate."],
    ["inference","Give two limits of inference from a single point reading."]
  ]
};

export const modelChecks = {
  "reading-context": "Exposure means radiation reaches a person; contamination means material is present where it is unwanted. Bq is activity, Gy absorbed dose, Sv a protection dose quantity, and µSv/h a rate. One point cannot determine area coverage or personal dose history.",
  monitoring: "A gate dose-rate result and a bench count-rate result concern different quantities and methods. Record each separately. Keep the waiting area marked unmeasured, name the team responsible for clarification, and set a review point.",
  integration: "Name the decision authority, qualified advice, protection priority, affected partners and an observable trigger for each case. Document unnecessary delay and unresolved assumptions.",
  "island-brief": "Separate observed facts from gaps. Identify who can authorize transport, who accepts reception, what fallback will be verified, and when the decision will be reviewed."
};

export const depthTopics = {
  workers: [
    [
      "Classify the assignment",
      "Identify the emergency worker category and any helper status from the approved arrangements. The assignment, expected duties and protection arrangements determine the briefing and supervision.",
      "A trained survey worker and a driver supporting logistics receive different assignments. The driver is not assigned a survey simply because both are near the scene.",
      "Write separate duty, authorization, monitoring and supervision entries for the two roles."
    ],
    [
      "Authorize, monitor and review",
      "An authorized task needs a named supervisor, a defined objective and a plan for individual monitoring. A reference level helps plan and optimize protection. A task-specific turn-back criterion is a condition for withdrawing or reassessing under approved arrangements.",
      "A worker returns with an unreadable dosimeter record. Preserve the assignment, times, available readings and equipment records, then refer the discrepancy to the designated specialists.",
      "Describe how the task is authorized, what triggers review, and what evidence supports exposure reconstruction and follow-up."
    ]
  ],
  facilities: [
    [
      "Choose functions and routes",
      "Command needs communications and oversight. Staging needs suitable access and separation from affected flows. Reception needs access to urgent care and an arrangement that limits contamination transfer.",
      "Lay out command, staging and patient reception. Draw separate movement lines for personnel, patients, supplies and affected equipment. A shared road is a dependency.",
      "Identify an alternative access route and explain who must be informed before relocating staging."
    ],
    [
      "Adapt the layout",
      "Keep clean and potentially contaminated routes identifiable. Document control points, handovers and the basis for reassessing the layout as the situation changes.",
      "A survey changes the area assessment after the initial layout. Use the updated qualified assessment to select relocation options and coordinate with transport and reception.",
      "Write the change notice with the affected route, authority, effective time, recipients and acknowledgment."
    ]
  ],
  hazards: [
    [
      "Compare the planning categories",
      "Category I includes postulated off-site severe effects; II includes postulated off-site protective action without the Category I basis; III concerns primarily on-site protective action; IV includes emergencies that can occur at unpredictable locations; V covers areas affected by planning zones or distances from relevant facilities in another State.",
      "Illustrative cases include a power reactor, some research reactors, an irradiator, an event involving a source in transport and a cross-border planning area. Category assignment follows the documented assessment.",
      "For each category, identify one planning question about staffing, equipment, facilities or coordination."
    ],
    [
      "Turn the assessment into a capability",
      "For each credible scenario, identify the population, information needs, response functions, communications and resources required. Test the sequence that mobilizes those resources.",
      "A transport incident could occur away from trained survey staff. The plan identifies a dispatcher, specialist request route and fallback transport.",
      "Draft a measurable exercise objective that checks who requests assistance, how it is acknowledged and when the delay is reviewed."
    ]
  ],
  interfaces: [
    [
      "Coordinate protective action and evidence",
      "Report security-relevant observations through designated channels without treating a suspicion as proof. Coordinate lifesaving needs, radiological advice and evidence preservation.",
      "A casualty needs to move before a scene can be fully documented. The team records what changed, the reason, the person responsible and who received the update.",
      "Write a notification that distinguishes observed facts, immediate protective needs, uncertainty and recipients."
    ],
    [
      "Share information by purpose",
      "Identify what each partner needs to act, who may release it, and who resolves a disagreement. Maintain an actionable public message and an appropriate record for investigative partners.",
      "Medical staff need identification of the care implications while the public information team needs confirmed protective instructions.",
      "Produce a handover that separates evidence, authorized recipients, public instructions and escalation triggers."
    ]
  ],
  evaluation: [
    [
      "Separate observation from inference",
      "Record observable performance against a defined criterion. A finding states the gap; the cause remains provisional until checked against additional evidence.",
      "Objective: receipt within 10 minutes. Observation: receipt at 14 minutes. Finding: target missed by four minutes. Possible cause: outdated roster; verify against logs and interviews.",
      "Fill out an observation sheet, citing times and records before proposing a cause."
    ],
    [
      "Test the corrective action",
      "Assign the action, owner, deadline and success criterion. A retest should reproduce the relevant failure conditions and measure the same outcome.",
      "The communications lead updates the roster and retests the backup channel during a simulated primary outage.",
      "Specify what evidence you would accept as proof that the corrective action worked."
    ]
  ],
  monitoring: [
    [
      "Read the entire survey record",
      "Identify the quantity, instrument and method, exact location, time, units, background and record owner. Keep unlike quantities separate.",
      "Gate at 10:00: 4 µSv/h, dose-rate meter, fixed measurement position. Bench at 10:05: 40 counts/s, contamination probe. Background and geometry for the bench were not recorded.",
      "Explain why the two numbers cannot be compared directly and list the missing information you would request."
    ],
    [
      "Check spatial and temporal coverage",
      "A blank location has no recorded measurement. An older reading describes the conditions at its measured time; a change in conditions can make it insufficient for a new decision.",
      "The waiting area has no reading, and the gate was last measured before a route change. Assign separate decisions about spatial coverage and repeat measurement.",
      "Write a recommendation with the evidence, uncertainty, responsible team, protection rationale and review trigger."
    ]
  ]
};
