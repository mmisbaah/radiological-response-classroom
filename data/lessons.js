// The ten workshop lessons: topics, worked examples, quizzes and day groupings.
// lessons[i] = [day, title, description, topics[[topic, explanation]], application, quiz[question, a, b, c, answerIndex, why], sourceIndexes]

export const lessons = [
  [
    "Foundations",
    "Radiation from scratch",
    "Start with radiation, radioactive material and contamination.",
    [
      [
        "What is radiation?",
        "Radiation is energy travelling as waves or particles. Ionizing radiation can remove electrons from atoms. Alpha and beta radiation are particles. Gamma rays and X-rays are waves. How radiation reaches a person and how far it penetrates depend on its type, energy and surroundings."
      ],
      [
        "Exposure and contamination",
        "Exposure means radiation reaches you, like light from a lamp. Contamination means radioactive material is somewhere it should not be, like powder on a sleeve. A sealed source can expose people even when its material stays contained. Internal contamination can occur when radioactive material is inhaled, swallowed or enters a wound."
      ],
      [
        "Read the unit before interpreting the number",
        "Becquerel (Bq) describes activity, or decays per second. Gray (Gy) describes energy absorbed per kilogram. Sievert (Sv) is used for radiation protection quantities that account for radiation type and, for effective dose, tissues affected. A reading in microsieverts per hour describes a rate at a place and time. The activity of a source alone does not tell you a person's dose."
      ],
      [
        "Where the material goes",
        "A source may remain sealed or release material into air, water or onto surfaces. Half-life describes decay, while environmental movement and cleanup also affect how long contamination remains. Health effects depend on dose, the organs affected and how quickly the dose is received. Symptoms alone do not identify radiation injury."
      ]
    ],
    "A meter reading near an intact source may show radiation in the area. A contamination survey answers a separate question about radioactive material on a surface.",
    [
      "After an ordinary medical X-ray, what happened?",
      "You were exposed to X-rays.",
      "Radioactive powder was deposited on your skin.",
      "Your clothes became a sealed source.",
      0,
      "The machine exposes you while it operates. An ordinary X-ray does not deposit radioactive material."
    ],
    [1,7]
  ],
  [
    "Day 1",
    "Why we prepare and who does what",
    "Understand the purpose of emergency preparedness and response (EPR).",
    [
      [
        "The goals of response",
        "Regain control, save lives, treat injuries, reduce radiation risks and keep the public informed. Plans also address disruption, protection of property and the environment, and the eventual return to normal activities."
      ],
      [
        "Roles and interfaces",
        "An operator or source owner provides information about the material and event. Incident command coordinates field response. Radiological specialists interpret measurements and advise on safeguards. Health teams manage medical care. Police investigate possible crimes. Public information staff coordinate warnings. The plan identifies who has authority for each decision."
      ],
      [
        "Safety, security and international support",
        "A missing source is both a potential radiation hazard and a security concern. Share necessary safety information while following evidence and information-handling arrangements. The IAEA Incident and Emergency Centre supports international coordination. USIE is an official information exchange channel for designated users. RANET helps arrange specialist assistance requested through authorized State channels."
      ],
      [
        "Set up coordination before the emergency",
        "The workshop pairs GSR Part 7 with nuclear security guidance. A national coordinating mechanism brings plans together. The regulator, source operator, emergency services and security authorities coordinate notification, activation, scene access and recovery handover. Develop arrangements for accidental and deliberate events, and agree how to share actionable information that may be sensitive."
      ]
    ],
    "For a Maldives planning discussion, confirm the designated national contact, who covers it after hours and which competent authority can approve a request for assistance.",
    [
      "A field officer identifies a need for overseas specialist support. What next?",
      "Post an official international notification personally.",
      "Report the gap through command and the authorized national route.",
      "Wait until recovery ends.",
      1,
      "Field officers can describe the gap, urgency and support needed. The authorized national channel handles the official request."
    ],
    [0,3,4]
  ],
  [
    "Day 2",
    "Hazards, plans and activation",
    "Turn plausible emergencies into plans people can use.",
    [
      [
        "Build a planning basis",
        "A hazard assessment asks what events could happen, who might be affected and what capabilities would be needed. Consider sources in hospitals, industry and transport as well as emergencies originating abroad. The IAEA uses five emergency preparedness categories for planning. Category IV includes activities that could lead to an emergency in an unforeseeable location. Category V addresses areas in a State affected by planning zones or distances of facilities in another State."
      ],
      [
        "Recognize, notify, activate",
        "Recognize a missing source report, credible radiation alarm, damaged labelled package or other warning sign. Notify the designated dispatcher or authority and state the location, time, observations, people at risk and support required. Activation calls out the roles and facilities needed under the plan."
      ],
      [
        "Plan, procedure and response facilities",
        "A plan establishes responsibilities and coordination. A procedure tells a specific role what to do and record. Separate field command, emergency coordination, medical reception and public information as the plan requires. The command post and staging area need safe locations, access and communications. The incident boundary may change with qualified assessment."
      ],
      [
        "Understand the decision tools",
        "An emergency action level (EAL) is a predefined indicator used to classify an emergency or activate arrangements in the relevant plan. An operational intervention level (OIL) is a measurable value used to support a protective action decision in defined conditions. For example, an operator may activate arrangements on observing a defined facility condition, while authorities may later use a field monitoring result to review protection."
      ]
    ],
    "For an island harbour, test who receives the first call, who can request a qualified survey and where personnel stage while that team is in transit.",
    [
      "What makes a reporting procedure usable?",
      "A list of all known radiation sources worldwide.",
      "A named recipient, backup channel and minimum report fields.",
      "A single phone number without backup.",
      1,
      "An actionable procedure tells the caller who needs the report and what to do if the first channel fails."
    ],
    [0,1]
  ],
  [
    "Day 2",
    "First response and worker protection",
    "Recognize the priorities and know when specialists are needed.",
    [
      [
        "First priorities",
        "Report promptly, control access from a safe position, alert incident command and get radiological support. Coordinate urgent lifesaving care with trained responders under the emergency plan. Notify the receiving hospital early if contamination is possible."
      ],
      [
        "Protect responders and helpers",
        "Before a task, clarify who authorizes it, what training and instruments are needed, who tracks exposures and where the exit and reassessment points are. Time, distance and suitable shielding help reduce external dose. Protective clothing can help limit contamination. It generally provides little protection against penetrating gamma radiation."
      ],
      [
        "Brief, track and follow up",
        "A dosimeter helps track an individual's exposure. Record assignment, entry and exit and relevant readings. Brief helpers, match tasks to their training, and keep spontaneous volunteers in assigned safe roles. Use approved task-specific guidance and qualified advice for operational limits and worker follow-up."
      ],
      [
        "Keep urgent work moving together",
        "Notification, access control, medical coordination and specialist mobilization can proceed concurrently. A unified command and control structure gives participating organizations common objectives, a shared communications plan and a common log. Operations delivers tasks, planning maintains the picture, logistics supplies people and equipment, and administration tracks records and costs."
      ]
    ],
    "The same perimeter cannot be applied to every incident. The plan, scene conditions and technical measurements guide initial access control and its revision.",
    [
      "A colleague says gloves make a gamma radiation field safe. How should you respond?",
      "Gloves can help with contamination control, and gamma protection needs separate measures.",
      "Gloves shield all penetrating radiation.",
      "A dosimeter provides shielding.",
      0,
      "PPE and dosimetry serve different purposes. An authorized task also needs an assessment of external dose and suitable controls."
    ],
    [0,1]
  ],
  [
    "Day 2–3",
    "Emergency monitoring",
    "Understand what a reading can tell the incident team.",
    [
      [
        "Define the measurement question",
        "An area survey estimates dose rate at a point. A contamination survey looks for radioactive material on people, equipment or surfaces. Sampling can help assess environmental material through laboratory analysis. The question determines the instrument and method."
      ],
      [
        "Readings need context",
        "Record the time, exact location, instrument, unit, background and survey geometry where relevant. A count per second is specific to the detector and measurement setup. It cannot be substituted directly for a dose rate."
      ],
      [
        "Use results to revise decisions",
        "The radiological team interprets readings, uncertainty and coverage. A survey map helps command review access, protection and follow-up. An unmeasured area, a single reading or an unsuitable instrument leaves uncertainty."
      ],
      [
        "Early surveys and specialist follow-up",
        "A rapid survey helps find where more work is needed. Later monitoring can use repeated measurements, air samples or laboratory analysis. Mapping coverage and uncertainty lets others see which areas were checked, when measurements were taken and which conclusions are still provisional."
      ]
    ],
    "Training arithmetic: a steady 4 µSv/h for half an hour gives 2 µSv in the quantity being estimated. Real incident readings can change with location and time, and a personal dose assessment requires suitable data.",
    [
      "What is missing from the report 'the reading was 35'?",
      "Nothing if it sounds urgent.",
      "Units, location, time and measurement context.",
      "Only the name of the officer.",
      1,
      "The number is ambiguous without its unit and context. Clarify the instrument and what was measured before drawing conclusions."
    ],
    [1,7]
  ],
  [
    "Day 3",
    "Contamination, care and evidence",
    "Follow the path from scene control to hospital and forensic coordination.",
    [
      [
        "Limit transfer and protect care",
        "Radioactive material can transfer on clothing, footwear or equipment. Use a managed route for entry, exit and monitoring. Alert the hospital to possible contamination and immediate clinical needs. Urgent lifesaving care takes priority while the team applies feasible precautions."
      ],
      [
        "What decontamination means",
        "Decontamination removes radioactive material. For public self-decontamination when advised, careful removal of outer clothing and gentle washing can reduce material on the body. Specialist staff decide how to assess wounds, internal contamination, affected equipment and waste."
      ],
      [
        "Radiological and forensic teams",
        "Preserve the scene where feasible. Police and radiological advisers agree safe access and handling before moving potential evidence, subject to urgent protective needs. Record what moved, when, where, why, by whom and who next took custody. Chain of custody is the documented history of control over an item."
      ],
      [
        "Set up a controlled route",
        "Think through reception, triage, monitoring, decontamination and release or referral. Assign trained personnel to keep clean and potentially contaminated movement separate. Arrange privacy, clean clothing, family support, records and an approved method for managing contaminated items and waste."
      ]
    ],
    "When handing a patient over, distinguish symptoms, possible exposure and confirmed measurements. Each piece of information affects a different part of care.",
    [
      "A seriously injured patient may have contamination. What should the receiving team prioritize?",
      "Defer urgent care until all surveys are complete.",
      "Urgent care with feasible contamination precautions and early notification.",
      "Assume the symptoms prove radiation injury.",
      1,
      "Life-threatening injuries need urgent care. Clinical assessment and radiological characterization can proceed with coordinated precautions."
    ],
    [0,1,6]
  ],
  [
    "Day 3",
    "Drills, exercises and evaluation",
    "Practise decisions and turn findings into changes.",
    [
      [
        "Pick the format for the objective",
        "A drill rehearses a specific skill such as notification or instrument checks. A tabletop uses discussion and timed updates, called injects, to examine decisions. A functional or field exercise can test coordination and real-time performance with more simulation or deployment."
      ],
      [
        "Evaluate what people actually did",
        "Set observable objectives before play. Record times, actions and decision evidence during the exercise. Debrief participant experience and compare execution with the objective. Identify contributing causes before choosing corrective actions."
      ],
      [
        "Close the loop",
        "Assign an owner, target date and evidence of completion for each improvement. Retest the capability. If the hospital was informed late, test an updated notification procedure and record elapsed time from dispatch to confirmed receipt."
      ],
      [
        "Different exercise jobs",
        "Players respond as they would under the plan. Controllers introduce events and manage exercise timing. Evaluators record observable performance against criteria. A short immediate debrief captures impressions. The formal evaluation checks those impressions against observations and assigns follow-up."
      ]
    ],
    "Example objective: an island responder sends a complete initial report through a backup channel and receives confirmation during a simulated primary-channel failure.",
    [
      "Which is an actionable improvement?",
      "Improve coordination as soon as possible.",
      "Name the plan owner, revise the call tree by an agreed date and retest receipt.",
      "Hold another exercise with no objectives.",
      1,
      "A specific change, owner, date and retest lets the team verify the capability improved."
    ],
    [0]
  ],
  [
    "Day 4",
    "Public warnings and trust",
    "Give clear, coordinated information that people can act on.",
    [
      [
        "Requirement 10 and paragraph 5.69",
        "Requirement 10 calls for arrangements to promptly warn people who are or may be affected and give protective instructions. Paragraph 5.69 under Requirement 13 calls for useful, timely, accurate, clear and suitable information even when usual channels fail or are overloaded."
      ],
      [
        "Write the first update",
        "State what is confirmed, what is still under assessment, what people in the affected area should do and when or where the next update will come. Coordinate approval in advance. Use plain language and plan for different languages, accessibility needs and backup channels."
      ],
      [
        "Respond when trust is low",
        "Acknowledge concerns and show how information was checked. Update earlier statements openly when evidence changes. Use established local channels or trusted partners to relay the same verified instructions. Track questions and rumours, correct material errors and keep updates predictable."
      ],
      [
        "Four parts of a holding statement",
        "The workshop uses the 4 W model: what we know, what we are doing and asking people to do, how we show we care, and when we will be back with an update. Prepare and test message templates and fallback channels before an emergency."
      ]
    ],
    "Draft a Dhivehi-first alert for an island exercise and an English version for visitors. Identify how the same instruction reaches people if mobile data is unavailable.",
    [
      "Which first statement is most useful?",
      "There is zero risk, so no further statement is needed.",
      "A possible hazard is being assessed near the loading area. Keep clear of the marked area. We will update at 16:00.",
      "A rumour says the whole island is contaminated.",
      1,
      "It identifies the place, gives a practical instruction and states when verified information will follow."
    ],
    [0,2]
  ],
  [
    "Day 4",
    "Integrated response and recovery",
    "Use one operating picture across agencies and through handover.",
    [
      [
        "Coordinate across disciplines",
        "Keep confirmed information, gaps, priority decisions and review triggers in one common picture. Name a lead for each decision and agree who has authority over access, patient movement, public warnings and evidence. Record unresolved conflicts and escalate them promptly."
      ],
      [
        "Transition when conditions support it",
        "A secured source removes one immediate problem. Consider remaining contamination, monitoring coverage, medical follow-up, evidence custody, waste arrangements and criteria for access. The competent authority reviews the evidence and records retained controls and recovery ownership."
      ],
      [
        "Learn from past emergencies",
        "The workshop used Fukushima Daiichi to discuss early decisions under uncertainty, individual monitoring and dialogue with communities. Other recurring lessons included delayed recognition, fragmented alerts, worker protection, psychosocial effects and unclear recovery ownership. Translate each lesson into an exercise objective or an assigned plan improvement."
      ],
      [
        "Six coordination problems to test",
        "Practise joint access decisions, urgent care with evidence preservation, decisions under uncertainty, alignment of radiological and security boundaries, communications under pressure, and sustained operations across shift changes. Use an agreed reporting format, confirmed receipt and a handover log to preserve continuity."
      ]
    ],
    "The MERIDIA exercise lets you practise balancing healthcare, access, evidence and public confidence on one continuing board.",
    [
      "What should happen when the source is secured?",
      "Lift every restriction automatically.",
      "Review the evidence, document the handover and retain justified controls.",
      "Wait for the criminal case to close before planning recovery.",
      1,
      "Residual hazards and longer-term responsibilities may remain. Transition is a documented decision with review criteria."
    ],
    [0,5]
  ],
  [
    "Apply it",
    "Prepare for an island response",
    "Translate international guidance into questions for your unit and partner agencies.",
    [
      [
        "Confirm the actual national arrangements",
        "Verify the designated lead authorities, the 24-hour alert route, the national radiation adviser, the IAEA contact point and who approves public messages. Confirm which decisions can be taken locally and which must be escalated. Record the names and backups in controlled plans."
      ],
      [
        "Check response across water and between islands",
        "Identify the nearest trained survey team, suitable instruments, laboratory route, receiving hospital and transport alternatives. Agree what can be done locally before help arrives and who approves movement of patients, samples or evidence."
      ],
      [
        "Test one coordination problem",
        "Walk through a fictional suspect-source report at a harbour. Give one person responsibility for the initial report, then simulate a communications failure and a hospital requesting information. Record the delay, cause and corrective action."
      ]
    ],
    "Use this lesson to build a local verification list. The agencies and authorities in the exercise are generic roles for training purposes.",
    [
      "What should you verify before assigning an actual response duty?",
      "The approved authority, contact route and backup for the duty.",
      "Which agency is named in the fictional case.",
      "Who has the most senior rank in any organization.",
      0,
      "A real task depends on the approved national and local arrangements, resources and assigned authority."
    ],
    [0,1,3,4]
  ]
];

export const courseGroups = [
  ["Foundations",[0]],
  ["Day 1",[1]],
  ["Day 2",[2,3,4]],
  ["Day 3",[4,5,6]],
  ["Day 4",[7,8]],
  ["Apply it",[9]]
];

export const missionBriefs = [
  "Tell exposure and contamination apart.",
  "Decide who owns each part of a response.",
  "Turn an initial report into a coordinated response.",
  "Brief workers and helpers before an assignment.",
  "Read survey evidence and spot what is missing.",
  "Prepare a handover for care and evidence teams.",
  "Turn an exercise finding into a change you can test.",
  "Draft a public update people can act on.",
  "Assign ownership for the move into recovery.",
  "Connect transport, specialists and a receiving team."
];

export const lessonTools = [
  ["criteria"],
  ["standards","command","international"],
  ["standards","criteria"],
  ["first","standards","command"],
  ["monitoring","criteria"],
  ["first","medical","evidence"],
  ["exercise"],
  ["public","standards"],
  ["command","recovery"],
  ["international","exercise","command"]
];

export const sourceSections = [
  ["Radiation quantities and units",7],
  ["GSR Part 7 · Requirement 1",0],
  ["GSR Part 7 · Requirements 4 and 7",0],
  ["GSR Part 7 · Requirement 11",0],
  ["Monitoring and assessment · GSG-2",null,"criteria"],
  ["Medical response · IAEA first responder manual",1],
  ["Exercises and evaluation · EPR-Exercise",null,"exercise"],
  ["GSR Part 7 · Requirements 10 and 13, paragraph 5.69",0],
  ["Termination and transition · GSG-11",5],
  ["International assistance · USIE and RANET",null,"international"]
];

export const lessonExamples = [
  [
    [
      "Think of a speaker sending sound across a room. Energy travels from the speaker to your ears. Radiation also carries energy, although it is physically different from sound. Some radiation comes from nature, while machines such as X-ray equipment can produce it when switched on.",
      "The source is where the energy comes from. The radiation is the energy travelling away."
    ],
    [
      "Imagine standing beside a lamp, then getting flour on your sleeve. The light stops reaching you when you walk away. The flour travels with you. A radioactive substance on clothing can travel with it, while radiation from an external source reaches you without having to transfer any material.",
      "A person can be exposed without being contaminated. Radioactive material inside the body can continue to expose the person."
    ],
    [
      "Imagine a hose. How fast the tap is running and how much water ends up in a bucket are different questions. In radiation, becquerels describe how quickly atoms decay. Grays describe energy absorbed. Sieverts describe certain radiation protection quantities. A rate adds a time unit, such as per hour.",
      "Read the unit before comparing two numbers. Activity alone does not tell you the dose a person received."
    ],
    [
      "Imagine a jar with 16 tokens. If half the original unstable atoms remain after one half-life, about eight tokens are left in this picture. After another half-life, about four remain. That picture tracks decay. Wind, water, movement and cleanup can also change where material is found.",
      "Radioactive decay and movement through the environment are different processes."
    ]
  ],
  [
    [
      "Think of a fire drill. Before the alarm, people practise where to go and who checks the rooms. During a real incident, they use that plan, help people in danger and adjust as more becomes known. Afterwards, they decide how to return safely.",
      "Preparedness builds the ability to act. Response uses that ability. Recovery manages what comes afterwards."
    ],
    [
      "Imagine a missing package at a harbour. The owner explains what is missing. The radiation specialist explains what the readings mean. The hospital prepares to receive patients. Police investigate the loss. Incident command brings those facts together so teams can act on one picture.",
      "A handoff transfers information or responsibility. Ask who sends it, who receives it, and how they confirm receipt."
    ],
    [
      "There can be two urgent questions at once: how to protect people, and what happened to the source. A missing item can call for safety action before its disappearance is explained. If specialized help is needed, field teams describe the gap to their authorized national route.",
      "USIE supports official information exchange. RANET supports arranging specialist help on request."
    ],
    [
      "A plan can look fine on paper until two teams both think the other one is making the call. Practise who reports first, who can authorize access, and who can approve information for the public. Agree which details teams need to share promptly and which require controlled handling.",
      "Set the handoffs and backup contacts before an emergency."
    ]
  ],
  [
    [
      "Picture three cases: a missing package in transit, an incident inside a facility, and a release abroad. Each creates different demands for people, instruments and communications. Compare plausible cases before you decide which resources to prepare.",
      "Hazard assessment asks what could happen, who could be affected and what capabilities you would need."
    ],
    [
      "A useful first message is like giving directions to someone who has never been there. Give the place, time, what you saw, who may need help and how to reach you. Ask for confirmation that the message was received. Use the backup route if the plan calls for it.",
      "Recognize the sign, notify the right person, then activate the actions the plan assigns."
    ],
    [
      "A school emergency plan names who leads and where people gather. A teacher’s procedure lists what to do, whom to contact and what to record. An emergency command post coordinates decisions, while a staging area organizes resources waiting for an assignment.",
      "A plan assigns responsibilities. A procedure helps someone carry them out."
    ],
    [
      "Imagine a facility has agreed in advance that a particular equipment condition starts its emergency procedure. That is the type of sign an EAL can use. Later, a suitable field measurement can help experts judge whether a protection measure is needed using an approved OIL.",
      "An EAL helps classify or activate. An OIL connects a suitable measurement to a response decision under specified conditions."
    ]
  ],
  [
    [
      "If a suspicious labelled package is reported, the first report gives the location and observed facts. Command can request trained help while arranging safe access control and alerting the receiving hospital if people may need care.",
      "Start several protective actions in parallel. Each team needs one clear task and a way to report back."
    ],
    [
      "Imagine the difference between a raincoat and a wall. A raincoat keeps material off your clothes. A suitable barrier may reduce radiation reaching you. Responders use approved measures for the hazard, including time, distance and suitable shielding for external radiation.",
      "Protective clothing helps control contamination. A dosimeter tracks exposure. Their jobs are different."
    ],
    [
      "Before a job, the team needs to know its task, who authorized it, where to report and when to stop or reassess. During the job, command keeps track of people and their assignments. Afterwards, supervisors record readings and arrange follow-up as appropriate.",
      "Brief before, track during and review after. Give helpers roles appropriate to their training."
    ],
    [
      "Imagine a shared scoreboard that shows who is doing what. One team manages access, another coordinates care, and another requests specialists. The shared log shows what each team has reported and what needs a decision next.",
      "Unified coordination connects work happening at the same time."
    ]
  ],
  [
    [
      "Imagine choosing between a thermometer and a rain gauge. Both give numbers, but they answer different questions. A dose-rate meter, a contamination survey and a laboratory sample also answer different questions.",
      "Choose the question first. Then a qualified team chooses the measurement method."
    ],
    [
      "A message that says only “35” is missing its meaning. Was it a dose rate or detector counts? Where and when was it measured? What instrument was used? Those details help another team decide whether a comparison is valid.",
      "Send the number together with the unit, time, place, instrument and relevant conditions."
    ],
    [
      "Think of a map with some squares coloured and others empty. An empty square means nobody has reported a measurement there. A reading at the gate describes the gate at that time. It cannot establish conditions on every neighbouring street.",
      "Show what was measured and where gaps remain. Qualified specialists assess what the results mean."
    ],
    [
      "A first pass can show where extra checks would help. A later survey can cover more locations or repeat checks. Sampling and laboratory analysis can answer questions a quick field reading cannot.",
      "As evidence improves, command can reconsider earlier decisions and record why they changed."
    ]
  ],
  [
    [
      "Imagine muddy shoes leaving footprints across a clean floor. Contamination can also move on clothing and equipment. Teams use controlled routes, notify the hospital and apply feasible contamination precautions while urgent patient care goes ahead.",
      "Protect people from transfer while keeping urgent care moving."
    ],
    [
      "Think of getting dust off clothing and skin. When public instructions call for it, carefully removing outer clothing and washing gently can remove material from the surface. Specialists manage questions such as wounds, internal contamination and contaminated waste.",
      "Removing material can reduce further exposure from that material. It cannot undo dose already received."
    ],
    [
      "Imagine passing an important envelope between teams. Each handoff is recorded so everyone knows where it came from and who holds it now. At a radiological scene, police and radiation specialists coordinate safe access and continuity of evidence.",
      "Record changes where practical. Lifesaving actions take priority."
    ],
    [
      "Picture separate lanes with signs so arriving patients, departing patients, clean supplies and potentially contaminated items do not mix unnecessarily. Assign people to manage each lane, with privacy, records and supplies planned in advance.",
      "Agree where people go next and who receives them."
    ]
  ],
  [
    [
      "A drill is like practising one pass in a sport. A tabletop is like talking through a match situation and deciding what you would do. A field exercise lets teams practise actions and coordination more directly.",
      "Choose the exercise that tests the skill you want to learn about."
    ],
    [
      "Imagine you want to know whether a backup message got through. “It felt slow” is a useful observation. A timestamp, a copy of the message and acknowledgment from the receiver show where the delay occurred.",
      "Decide what counts as success before the exercise. Collect evidence during it."
    ],
    [
      "Suppose a call was never acknowledged because no one had the backup number. An improvement should name who updates the contact list, when they will do it, and how a retest proves the new route works.",
      "An improvement needs an owner, a due date and a check."
    ],
    [
      "Players make decisions. Controllers supply fresh information, called injects. Evaluators record what happened. A short discussion immediately afterwards captures observations, and the formal review checks them against the exercise objectives.",
      "Different roles help an exercise reveal problems without coaching players through them."
    ]
  ],
  [
    [
      "Imagine an island alert about one marked area. People nearby need a clear instruction quickly. They also need reliable updates as facts change, including if the usual mobile channel goes down. Plan an alternate channel ahead of time.",
      "Requirement 10 covers prompt warnings and protective instructions. Paragraph 5.69 addresses useful, reliable information even when normal channels may fail."
    ],
    [
      "A simple update could say: “Teams are checking a possible radiation hazard at the loading area. Please keep clear of the marked area. We will update again at 16:00.” This tells people where, what to do and when they will hear more.",
      "State what you know, acknowledge uncertainty and give an action people can follow."
    ],
    [
      "If people do not trust the official account, show how the information was checked and what remains unknown. Ask local channels to relay the same verified instruction. Correct mistakes openly and keep the next update predictable.",
      "A trusted relay can help more people hear the message. Trust may still take time to rebuild."
    ],
    [
      "A useful first statement answers four questions: what do we know, what are we doing, how do we show we care, and when will we be back? In an exercise, see whether people can repeat the action after hearing the message once.",
      "Practise the four parts before the pressure of a real event."
    ]
  ],
  [
    [
      "Think of teams writing on one shared board. Put confirmed facts in one column, unknowns in another, and decisions in a third. Give each decision an owner and a condition that would make the team revisit it.",
      "A shared picture helps people separate evidence from assumptions."
    ],
    [
      "Finding and securing the source is a milestone. The team may still need to check affected areas, follow up with patients and decide who manages waste, evidence and access. The handover names who owns each remaining task.",
      "Each remaining hazard or action needs a decision, an owner and a review trigger."
    ],
    [
      "A case study is like replaying a difficult match. Ask what people knew at the time, what they learned later and what would help the next team act sooner. The workshop used Fukushima Daiichi to examine early decisions, monitoring and dialogue with communities.",
      "Turn a lesson from the past into a specific action your team can practise."
    ],
    [
      "One team may need space to care for people while another needs to protect evidence. The coordination task is to agree priorities, share essential facts, document changes and confirm that the next shift understands what remains open.",
      "Make competing needs visible and agree who can resolve them."
    ]
  ],
  [
    [
      "For a fictional harbour report, write three labels: first caller, decision authority and backup contact. Fill them using your approved arrangements when you verify them locally. Check who can request a radiation specialist and who approves a public update.",
      "Confirm roles and call routes before relying on them."
    ],
    [
      "Imagine the trained survey team and receiving hospital are on different islands. A transport delay can affect each one differently. Map which support is local, what must travel, what approved alternatives exist and who can authorize each transfer.",
      "Build the plan around transport time, available people and backup communications."
    ],
    [
      "Try a short exercise: a harbour report arrives, the main channel fails, and the hospital asks for a confirmed update. Give the exercise one goal, such as getting a complete message through the backup channel and receiving acknowledgment.",
      "Record what happened and agree who will fix any gap you find."
    ]
  ]
];

export const scenarioQuestions = [
  [
    [
      "A worker walks past a sealed source. The source stays in place. What does this establish?",
      "External exposure is possible",
      "The worker necessarily carries material",
      "The worker must have inhaled material",
      "Radiation can reach the worker from the source.",
      "Transfer requires evidence that material moved.",
      "The scenario gives no evidence of inhalation."
    ],
    [
      "Dust from a contaminated surface gets on a glove. What changed?",
      "Only the background changed",
      "Material transferred to the glove",
      "The glove recorded a dose",
      "The scenario describes transfer of material.",
      "Material has moved and can transfer again.",
      "A glove is not a dose record."
    ]
  ],
  [
    [
      "Two agencies issue overlapping orders. What should the teams clarify first?",
      "Who has authority for the decision",
      "Who has the newest logo",
      "Who submits the longest report",
      "Named authority lets teams resolve conflicting orders.",
      "Branding does not resolve authority.",
      "Report length does not settle responsibility."
    ],
    [
      "A specialist has findings both health and security teams need. What helps?",
      "Two unconnected logs",
      "An agreed channel and common update",
      "A verbal update without a record",
      "Separate logs alone leave teams with different information.",
      "A common update lets both teams act on the same facts.",
      "A record lets later teams trace what was shared."
    ]
  ],
  [
    [
      "A plan lists equipment but nobody knows who activates the response. What is missing?",
      "Activation authority and notification arrangements",
      "A larger equipment list",
      "A more detailed cover page",
      "The plan must identify who initiates the response and who receives the alert.",
      "Additional equipment does not assign authority.",
      "Formatting does not establish a callout."
    ],
    [
      "A caller reports an unusual label and an injured person. What belongs in the report?",
      "A guess about the material",
      "What was seen, location and uncertainties",
      "A confirmed diagnosis",
      "The available observations are more useful than guesses.",
      "The recipient can act on observations and distinguish what remains uncertain.",
      "The caller has no evidence for a diagnosis."
    ]
  ],
  [
    [
      "A responder is assigned a task with unclear boundaries. What should the supervisor clarify?",
      "Task, controls and review conditions",
      "Only the route to the scene",
      "Only who writes the final report",
      "The worker needs to understand the assignment and how it will be controlled.",
      "Directions alone do not define the controls.",
      "Reporting arrangements do not resolve immediate uncertainty."
    ],
    [
      "A helper offers to join the response. What should happen before giving them a task?",
      "Let them choose a role",
      "Assign and brief them through the response organization",
      "Ask them to work independently",
      "Uncoordinated work leaves responsibility and protection unclear.",
      "Briefing and assignment establish what the helper is expected to do.",
      "Independent work bypasses coordination."
    ]
  ],
  [
    [
      "A log says 35 at 10:00. What is missing before the team uses it?",
      "Quantity, unit, location and method",
      "A second copy of the number",
      "Only the observer's rank",
      "Those details explain what was measured and where.",
      "A duplicate preserves the same ambiguity.",
      "Rank does not identify the quantity or measurement conditions."
    ],
    [
      "Three survey points have readings. The fourth is blank. What does it mean?",
      "The fourth is clear",
      "No reading is documented at the fourth point",
      "The fourth matches the closest point",
      "A blank is not evidence of safe conditions.",
      "The fourth point remains an evidence gap.",
      "Conditions cannot be assumed to match a nearby point."
    ]
  ],
  [
    [
      "A patient is being transferred to hospital. What should the receiving team get?",
      "Patient condition, known contamination information and arrival details",
      "Only the patient's name",
      "Only the detector model",
      "Those details let the receiving team prepare for care and handover.",
      "Identity alone does not explain the clinical or contamination situation.",
      "An instrument model alone does not explain the patient's needs."
    ],
    [
      "An item was moved during urgent care. What helps the evidence team?",
      "Erase the original location",
      "Record what moved, when, by whom and why",
      "Say it was never touched",
      "The original location is relevant to the record.",
      "A clear record explains the change and preserves traceability.",
      "An inaccurate record makes later interpretation harder."
    ]
  ],
  [
    [
      "The exercise objective is to test notification. What should observers record?",
      "When the message reached the intended receiver",
      "How many chairs were used",
      "How dramatic the scenario felt",
      "Time and receipt show whether the notification process worked.",
      "Room layout does not measure notification performance.",
      "The scenario's atmosphere is unrelated to the stated objective."
    ],
    [
      "Two groups missed a handover. What makes the corrective action verifiable?",
      "Write that coordination should improve",
      "Name an owner, a change and a retest",
      "Repeat the same exercise without changing anything",
      "A general aspiration gives no testable action.",
      "A retest can show whether the assigned change fixed the gap.",
      "Repetition alone does not address the cause."
    ]
  ],
  [
    [
      "Residents hear a rumor before the next briefing. What should the official update include?",
      "Confirmed facts, what people should do and the next update time",
      "Every unverified claim",
      "Only a request to trust the authority",
      "A usable update gives people information and an action.",
      "Repeating unverified claims may create confusion.",
      "A request for trust gives residents no practical instruction."
    ],
    [
      "The usual mobile channel fails. What helps people receive the same instruction?",
      "Wait for the channel to recover",
      "Use an agreed backup channel with the approved message",
      "Let each organization invent a message",
      "Waiting can delay time-sensitive information.",
      "A backup channel preserves both reach and consistency.",
      "Divergent messages can lead to conflicting actions."
    ]
  ],
  [
    [
      "A team proposes ending its response role. What should it hand over?",
      "Outstanding actions, owners and review criteria",
      "Only a thank-you message",
      "Only the date of the first alert",
      "The receiving team needs a record of outstanding work and ownership.",
      "A thank-you message does not transfer responsibilities.",
      "The start date gives no picture of remaining decisions."
    ],
    [
      "An access restriction remains after the response changes phase. What should be recorded?",
      "Nothing further",
      "Who owns it, its rationale and when to review it",
      "A date without any explanation",
      "An ongoing restriction needs accountability.",
      "A named owner and review point keep the restriction accountable.",
      "A date alone cannot explain why the restriction remains."
    ]
  ],
  [
    [
      "The specialist team is based on another island. What should the local unit confirm in advance?",
      "Callout, transport and receiving arrangements",
      "Only the distance between islands",
      "Only the name of the boat",
      "These arrangements connect the teams and make the handover workable.",
      "Distance alone does not establish how support arrives.",
      "A boat name does not confirm crew, availability or acceptance."
    ],
    [
      "Weather disrupts the usual transfer route. What belongs in the exercise debrief?",
      "Assume weather will improve next time",
      "Identify a fallback route and who can activate it",
      "Remove transport from the scenario",
      "The underlying dependency still needs planning.",
      "A fallback and named authority turn the finding into a practical improvement.",
      "Removing transport would hide a dependency the exercise exposed."
    ]
  ]
];
