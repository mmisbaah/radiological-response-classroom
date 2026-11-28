// MERIDIA facilitated tabletop: injects, facilitator notes and response-board fields.

export const injects = [
  [
    "Hospital and media",
    "Three people independently arrive at hospital. Their exposure and contamination status are unknown. A journalist asks whether the city is at risk.",
    [
      ["Assess and triage patients with feasible contamination precautions","Hospital medical lead"],
      [
        "Agree safe patient flow and link the hospital with radiological specialists",
        "Hospital incident lead"
      ],
      [
        "Give a coordinated initial statement and a time for the next update",
        "Public information lead"
      ]
    ],
    "Check patient histories, monitoring results and possible transfer. Reassess if contamination is confirmed beyond the scene or new affected patients arrive."
  ],
  [
    "Access and evidence",
    "Contamination remains localized. Restrictions affect nearby businesses. Police find an item of potential evidential interest with unknown contamination status.",
    [
      [
        "Review access restrictions using boundary surveys and agree reopening criteria",
        "Incident authority"
      ],
      [
        "Agree supervised safe handling and custody before moving the item",
        "Police or forensic lead, with radiological advice"
      ],
      ["Explain the restrictions and review process to affected businesses","Business liaison lead"]
    ],
    "Verify the boundary survey and the object's assessment. Reassess if findings extend beyond the boundary, identify a hazardous item or change the investigation."
  ],
  [
    "Recovery handover",
    "The source has been secured. Specialists are still assessing residual contamination and police are continuing the investigation.",
    [
      [
        "Review readiness for recovery and specify controls that stay in force",
        "Incident coordination authority"
      ],
      [
        "Continue health and environmental monitoring and document follow-up",
        "Designated health or environmental lead"
      ],
      [
        "Document handover of residual hazards, recovery tasks and evidence custody",
        "Transition coordinator"
      ]
    ],
    "Confirm residual survey coverage, release criteria, waste arrangements and follow-up ownership. Reassess if a survey finding changes or source control is lost."
  ]
];

export const injectTools = [["medical","public"],["monitoring","evidence"],["recovery"]];

export const facilitation = [
  [
    "Initial coordination",
    "A shared situation summary, a coordination map and three priority decisions with named leads.",
    "Which facts are confirmed? Who must agree on the first handover?"
  ],
  [
    "Monitoring and evidence",
    "An updated board, recorded evidence for each decision, and a clear response–security interface.",
    "Which new finding changed a decision? What remains uncertain and who owns it?"
  ],
  [
    "Transition and recovery",
    "Three reviewed decisions, assigned follow-up and a final report with two improvements.",
    "Which actions continue after transition? What would cause you to reopen a decision?"
  ]
];

export const groups = [
  ["facts","Situation","Record confirmed facts, unknowns and what changed."],
  [
    "coord",
    "Coordination",
    "Name the parties, what they exchange and the reason for changes. Mark each link established (solid) or proposed (dashed)."
  ],
  [
    "gaps",
    "Gaps and triggers",
    "Write what you still need to know and which observable finding would change a decision."
  ]
];

export const decisionFields = [
  ["action","Action"],
  ["lead","Accountable lead"],
  ["support","Support"],
  ["reason","Reason"],
  ["evidence","Evidence used"],
  ["open","Open issue or dependency"],
  ["review","Review trigger"]
];

export const finalFields = [
  [
    "interface",
    "Unresolved response–security interface",
    "Name the competing needs, interim arrangement and escalation route."
  ],
  ["improve1","Improvement 1","State a change and who should own it."],
  ["improve2","Improvement 2","State a second practical change."]
];

export const tabletopPages = ["Briefing","Response board","Decision 1","Decision 2","Decision 3","Model response"];
