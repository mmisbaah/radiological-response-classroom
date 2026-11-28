// Lesson visuals: interactive explainers, slide art, inline SVG drawings, diagrams and photos.
// SVG fragments are authored markup and are inserted as-is.

export const visualLessons = [
  [
    "Explore radioactive decay",
    "Choose how many half-lives have passed. The squares show the share of original unstable atoms remaining in a simple model.",
    "decay",
    [
      [
        "At the start",
        "All 16 squares represent the original unstable atoms. This is a model of decay, not a prediction about 16 individual atoms."
      ],
      [
        "One half-life",
        "About half of the original unstable atoms remain. A large sample roughly follows this pattern."
      ],
      ["Two half-lives","Half of the remaining half is one quarter of the original amount."],
      [
        "Three half-lives",
        "About one eighth of the original unstable atoms remain. Elapsed clock time depends on which radioactive material is involved."
      ]
    ]
  ],
  [
    "Who needs to talk to whom?",
    "Select a role in the fictional harbour response to see what it contributes.",
    "hub",
    [
      ["Source owner","Reports what is missing and supplies relevant records to the authorities."],
      [
        "Radiation specialist",
        "Explains what survey readings show, what remains unknown and which decisions need technical advice."
      ],
      ["Health team","Reports patient needs and prepares receiving teams for possible contamination."],
      [
        "Police",
        "Investigates the loss and coordinates evidence needs while protective work continues."
      ]
    ]
  ],
  [
    "From first sign to action",
    "Select a step to see how a report turns into a coordinated response.",
    "flow",
    [
      [
        "Recognize",
        "A credible report says a labelled package is missing. Record the time, place and exact observations."
      ],
      [
        "Notify",
        "Use the designated contact and confirm receipt. Follow the approved backup route if needed."
      ],
      [
        "Activate",
        "The authorized decision maker starts the parts of the plan that fit the situation."
      ],
      ["Review","New evidence may change priorities, access controls or which resources are needed."]
    ]
  ],
  [
    "Three different jobs",
    "Explore why these layers of worker protection serve different purposes.",
    "compare",
    [
      [
        "Reduce external dose",
        "Approved measures may use time, distance and suitable shielding. The plan and specialist advice guide their use."
      ],
      [
        "Limit contamination",
        "Protective clothing and controlled movement help reduce transfer of radioactive material."
      ],
      [
        "Track exposure",
        "A dosimeter helps record exposure. The supervisor connects the record to the person and task."
      ]
    ]
  ],
  [
    "Survey coverage map",
    "Select a location. The map shows which questions have been checked and where evidence is missing.",
    "map",
    [
      [
        "Gate · measured",
        "A dose-rate reading answers a question about the gate at the recorded time and under the recorded conditions."
      ],
      [
        "Loading area · measured",
        "A surface survey looks for material on the surveyed surface. Its results cannot replace an area dose-rate reading."
      ],
      [
        "Waiting area · unmeasured",
        "There is no reading for this area. A blank on the map is an evidence gap."
      ],
      [
        "Access road · unmeasured",
        "Check whether this route is relevant to the decision and ask the technical team what coverage is needed."
      ]
    ]
  ],
  [
    "Two tasks at the same time",
    "Follow what the teams are trying to protect as a patient moves into care.",
    "flow",
    [
      [
        "Alert the hospital",
        "Send the urgent clinical need and any confirmed facts or concerns about possible contamination."
      ],
      [
        "Provide urgent care",
        "Trained teams address life-threatening needs with feasible contamination precautions."
      ],
      [
        "Control transfer",
        "Use approved routes and monitoring to reduce spread and separate potentially contaminated items."
      ],
      [
        "Document handover",
        "Share what was done, what was observed, who received the patient and what remains unknown."
      ]
    ]
  ],
  [
    "Make an improvement stick",
    "Select each point in the exercise cycle.",
    "cycle",
    [
      ["Set an objective","Decide what action you want to test and what would show that it worked."],
      [
        "Observe the test",
        "Record when the backup call was made, what it said and whether receipt was confirmed."
      ],
      [
        "Assign the fix",
        "Give one person responsibility for updating the call route by a stated date."
      ],
      [
        "Retest",
        "Run the same check and compare the evidence. If the problem remains, revise the fix."
      ]
    ]
  ],
  [
    "Build a first public update",
    "Tap each part to see what it adds. The example is for a fictional exercise.",
    "compare",
    [
      [
        "What we know",
        "A possible hazard near the loading area is being assessed. The extent is still being checked."
      ],
      ["What we are doing","Teams are checking the area. Please keep clear of the marked area."],
      [
        "How we show we care",
        "We understand the closure affects travel and work. We will share verified information as it becomes available."
      ],
      [
        "When we will be back",
        "The next update is at 16:00. Use the designated backup local channel if the main channel is down."
      ]
    ]
  ],
  [
    "Read the shared decision board",
    "Select a column to see what belongs there.",
    "compare",
    [
      ["Confirmed","The source has been secured. Some survey results are available."],
      ["Still unknown","The extent of any remaining contamination is still being assessed."],
      [
        "Decision and owner",
        "The incident authority reviews restrictions with technical advice and names the team that will manage follow-up."
      ],
      [
        "Review trigger",
        "New survey results, changing conditions or an agreed deadline prompt a fresh review."
      ]
    ]
  ],
  [
    "Follow an island support route",
    "Select a point to see what to verify in approved local arrangements.",
    "map",
    [
      [
        "Incident island",
        "Who receives the first report, coordinates immediate local actions and confirms receipt?"
      ],
      ["Specialist team","Where are trained people and suitable instruments? Who can request them?"],
      [
        "Receiving hospital",
        "Who confirms the handover and, if needed, an approved alternative transport route?"
      ],
      [
        "Backup coordination",
        "Which authorized contact or channel takes over if the first route cannot be reached?"
      ]
    ]
  ]
];

export const slideArt = [
  ["Radiation and material","beam","Source","Radiation","Person or object"],
  ["One response, several teams","team","Report","Coordination","Assigned action"],
  ["From observation to action","plan","Recognize","Notify","Activate"],
  [
    "Protect the people doing the work",
    "shield",
    "Assess the task",
    "Control exposure",
    "Track exposure"
  ],
  ["From measurement to decision","meter","Question","Measurement","Interpretation"],
  ["Care, transfer and evidence","care","Urgent care","Safe handover","Document"],
  ["Practise, observe and improve","repeat","Set an objective","Observe","Retest"],
  ["A warning people can use","message","What is known","What to do","Next update"],
  ["From response to recovery","board","Review evidence","Assign ownership","Set a review point"],
  ["Connect island capabilities","boat","Incident island","Specialist support","Receiving team"]
];

export const visualIcons = {
  beam: "<circle cx=\"12\" cy=\"12\" r=\"2\"/><ellipse cx=\"12\" cy=\"12\" rx=\"10\" ry=\"5\"/><ellipse cx=\"12\" cy=\"12\" rx=\"10\" ry=\"5\" transform=\"rotate(60 12 12)\"/><ellipse cx=\"12\" cy=\"12\" rx=\"10\" ry=\"5\" transform=\"rotate(120 12 12)\"/>",
  team: "<circle cx=\"12\" cy=\"6\" r=\"3\"/><path d=\"M7 21v-4a5 5 0 0110 0v4M2 19v-3a4 4 0 014-4m16 7v-3a4 4 0 00-4-4\"/>",
  plan: "<rect x=\"5\" y=\"4\" width=\"14\" height=\"17\" rx=\"2\"/><path d=\"M9 4V2h6v2M9 10h6m-6 4h6m-6 4h4\"/>",
  shield: "<path d=\"M12 2l8 4v6c0 5-3 8-8 10-5-2-8-5-8-10V6zM8 12l3 3 5-6\"/>",
  meter: "<rect x=\"4\" y=\"3\" width=\"16\" height=\"18\" rx=\"3\"/><path d=\"M8 8h8v5H8zM9 17h6\"/>",
  care: "<rect x=\"3\" y=\"5\" width=\"18\" height=\"15\" rx=\"3\"/><path d=\"M9 5V3h6v2M12 9v7m-3-3.5h6\"/>",
  repeat: "<path d=\"M20 9a8 8 0 00-13-4L3 9m0-5v5h5m-4 6a8 8 0 0013 4l4-4m0 5v-5h-5\"/>",
  message: "<path d=\"M3 4h18v12H9l-6 5zM7 8h10M7 12h7\"/>",
  board: "<rect x=\"3\" y=\"3\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M6 8h12M6 12h8M8 19l-1 3m9-3 1 3\"/>",
  boat: "<path d=\"M2 15h20l-4 5H6zM7 15V8h10v7m-7-7V4h4v4M3 23c2-2 4-2 6 0m6 0c2-2 4-2 6 0\"/>",
  eye: "<path d=\"M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z\"/><circle cx=\"12\" cy=\"12\" r=\"2.5\"/>",
  check: "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M8 12l3 3 5-6\"/>",
  book: "<path d=\"M12 5C9 3 6 3 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1zm0 0v15\"/>",
  question: "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9 9a3 3 0 016 0c0 2-3 2-3 4m0 3h.01\"/>"
};

export const lessonDrawings = [
  [
    "<circle cx=\"73\" cy=\"59\" r=\"18\" fill=\"#f2b64f\"/><path d=\"M98 44l102-25v80L98 73z\" fill=\"#ffda82\" opacity=\".68\"/><path d=\"M199 24l26-9 26 9 38 32-20 22-18-14v48h-52V64l-18 14-20-22z\" fill=\"#175d77\"/><g fill=\"#f2b64f\"><circle cx=\"239\" cy=\"56\" r=\"5\"/><circle cx=\"225\" cy=\"73\" r=\"4\"/><circle cx=\"240\" cy=\"86\" r=\"4\"/></g>",
    "Light reaches a jacket from outside. Material on the jacket can travel with it."
  ],
  [
    "<circle cx=\"160\" cy=\"61\" r=\"26\" fill=\"#17675b\"/><g fill=\"#f4b850\"><circle cx=\"54\" cy=\"30\" r=\"17\"/><circle cx=\"267\" cy=\"30\" r=\"17\"/><circle cx=\"54\" cy=\"100\" r=\"17\"/><circle cx=\"267\" cy=\"100\" r=\"17\"/></g><path d=\"M71 34l63 19m52 0 64-19M71 95l63-24m52 0 64 24\" stroke=\"#2f7285\" stroke-width=\"5\"/>",
    "Different teams share updates through a common coordination point."
  ],
  [
    "<path d=\"M54 62h212\" stroke=\"#6d9cab\" stroke-width=\"7\"/><g fill=\"#17675b\"><circle cx=\"54\" cy=\"62\" r=\"24\"/><circle cx=\"160\" cy=\"62\" r=\"24\"/><circle cx=\"266\" cy=\"62\" r=\"24\"/></g><g fill=\"#fff\" font-size=\"23\" font-weight=\"700\" text-anchor=\"middle\"><text x=\"54\" y=\"70\">1</text><text x=\"160\" y=\"70\">2</text><text x=\"266\" y=\"70\">3</text></g>",
    "Three stages connect an observation to an assigned response."
  ],
  [
    "<circle cx=\"70\" cy=\"65\" r=\"17\" fill=\"#f1b346\"/><path d=\"M94 43l50-12m-50 34h50m-50 22 50 12\" stroke=\"#efb34e\" stroke-width=\"5\"/><rect x=\"148\" y=\"14\" width=\"22\" height=\"102\" rx=\"4\" fill=\"#13566c\"/><path d=\"M177 51l41-8m-41 22h41m-41 15 41 8\" stroke=\"#c8a56b\" stroke-width=\"3\" stroke-dasharray=\"6 6\"/><circle cx=\"248\" cy=\"44\" r=\"13\" fill=\"#17675b\"/><path d=\"M248 58v35m-22-22h44m-22 22-16 19m16-19 16 19\" stroke=\"#17675b\" stroke-width=\"7\"/>",
    "Suitable shielding can reduce external radiation reaching a person."
  ],
  [
    "<path d=\"M35 29h250v74H35zM35 65h250M117 29v74m82-74v74\" fill=\"none\" stroke=\"#79a0ad\" stroke-width=\"3\"/><g fill=\"#17675b\"><circle cx=\"76\" cy=\"47\" r=\"8\"/><circle cx=\"160\" cy=\"83\" r=\"8\"/><circle cx=\"241\" cy=\"47\" r=\"8\"/></g><circle cx=\"241\" cy=\"83\" r=\"8\" fill=\"none\" stroke=\"#a36916\" stroke-width=\"3\" stroke-dasharray=\"3 3\"/>",
    "A blank or unmeasured location is an evidence gap."
  ],
  [
    "<path d=\"M36 52h250m-250 38h250\" stroke=\"#85aeba\" stroke-width=\"14\" stroke-linecap=\"round\"/><circle cx=\"88\" cy=\"52\" r=\"17\" fill=\"#17675b\"/><circle cx=\"176\" cy=\"90\" r=\"17\" fill=\"#aa6c20\"/><rect x=\"241\" y=\"25\" width=\"49\" height=\"42\" rx=\"8\" fill=\"#175d77\"/><path d=\"M265 35v22m-11-11h22\" stroke=\"#fff\" stroke-width=\"5\"/>",
    "Separate routes can help keep care moving and limit transfer."
  ],
  [
    "<path d=\"M203 27a47 47 0 10 4 72M194 16l17 13-18 13\" stroke=\"#17675b\" stroke-width=\"8\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"160\" cy=\"65\" r=\"16\" fill=\"#f3bf65\"/>",
    "A retest shows whether an exercise improvement worked."
  ],
  [
    "<rect x=\"51\" y=\"23\" width=\"218\" height=\"87\" rx=\"14\" fill=\"#17675b\"/><path d=\"M84 45h154M84 65h118M84 85h79\" stroke=\"#fff\" stroke-width=\"7\" stroke-linecap=\"round\"/><circle cx=\"240\" cy=\"86\" r=\"10\" fill=\"#f3bf65\"/>",
    "A public update states what is known, what to do and when to expect more."
  ],
  [
    "<rect x=\"37\" y=\"20\" width=\"246\" height=\"92\" rx=\"9\" fill=\"#175d77\"/><path d=\"M119 20v92m82-92v92\" stroke=\"#91c2cc\" stroke-width=\"3\"/><g fill=\"#f3bf65\"><rect x=\"54\" y=\"41\" width=\"48\" height=\"15\" rx=\"4\"/><rect x=\"136\" y=\"61\" width=\"48\" height=\"15\" rx=\"4\"/><rect x=\"218\" y=\"81\" width=\"48\" height=\"15\" rx=\"4\"/></g>",
    "A shared board distinguishes evidence, responsibility and review."
  ],
  [
    "<path d=\"M30 74q23-47 68-26l22 25zM209 79q24-54 65-33l24 33z\" fill=\"#73b797\"/><path d=\"M103 72q55-47 112 4\" fill=\"none\" stroke=\"#175d77\" stroke-width=\"4\" stroke-dasharray=\"7 6\"/><path d=\"M141 86h45l-8 12h-29zM152 85V73h19v12\" fill=\"#a66e1e\"/><path d=\"M27 105h267\" stroke=\"#83bbc7\" stroke-width=\"4\"/>",
    "An island response may depend on transport links and a confirmed receiving team."
  ]
];

export const diagrams = {
  "0": [
    "Exposure and contamination",
    [
      ["Outside source","Radiation reaches the person while the source material stays in place.","☀"],
      [
        "Material on clothing",
        "Radioactive material on clothing can move to objects the clothing touches.",
        "✦"
      ],
      [
        "After leaving",
        "Leaving the area ends exposure from that external source. Material carried on clothing can remain present.",
        "⇥"
      ]
    ]
  ],
  "4": [
    "Read the survey map",
    [
      [
        "Gate",
        "A result can be interpreted when the location, time, units and measurement type are recorded.",
        "●"
      ],
      [
        "Access road",
        "Check whether the method and conditions match before comparing two readings.",
        "●"
      ],
      ["Waiting area","No result is recorded here. Treat this location as an information gap.","?"],
      [
        "Control point",
        "Record who will clarify the missing information and when the decision will be reviewed.",
        "◆"
      ]
    ]
  ],
  "9": [
    "Island-to-island handover",
    [
      ["Incident island","Summarize what happened, what was observed and what remains uncertain.","◉"],
      [
        "Transport team",
        "Confirm who is travelling, the estimated arrival time and how updates will be relayed.",
        "⛴"
      ],
      [
        "Receiving team",
        "Confirm acceptance, the arrival point, and the named contact responsible for the handover.",
        "✚"
      ]
    ]
  ]
};

export const lessonPhotos = {
  "1": [
    "img/lesson-2-photo.jpg",
    "Emergency personnel wearing high-visibility vests and hard hats",
    "Emergency response personnel · IAEA workshop, Protection of Emergency Workers and Helpers"
  ],
  "3": [
    "img/lesson-4-photo.jpg",
    "An emergency worker in protective clothing speaking into a radio",
    "Emergency worker in protective clothing · IAEA workshop, Protection of Emergency Workers and Helpers"
  ],
  "4": [
    "img/lesson-5-photo.jpg",
    "A worker using a portable instrument beside a radiation warning sign",
    "Radiation survey in the field · IAEA workshop, Protection of Emergency Workers and Helpers"
  ]
};
