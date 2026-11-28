// Decision simulations, solo MERIDIA roles and the Foundations readiness check.

export const games = {
  alert: [
    "Build the Alert",
    "A harbor worker reports a labeled object and a meter alarm. Dispatch requests a verified location. The normal channel drops.",
    [
      [
        "Call record",
        "The caller can confirm the east gate and time. They cannot identify the material."
      ],
      [
        "Channel card",
        "In this exercise, dispatch is the designated recipient and the duty telephone is the backup."
      ]
    ],
    [
      [
        "Select the first report",
        [
          "East gate, time, observed label and alarm; material unknown",
          "Confirmed radioactive release at the harbor"
        ],
        0,
        "Dispatch can route the observation and request clarification."
      ],
      [
        "Primary channel fails",
        ["Wait without recording the issue","Use duty telephone and obtain acknowledgment"],
        1,
        "The backup delivers the same report and confirms receipt."
      ]
    ]
  ],
  survey: [
    "Inspect the Survey Map",
    "A fictional survey has two records and a blank waiting area. Inspect the grid before interpreting it.",
    [
      ["Gate","4 µSv/h, 10:00, dose-rate instrument."],
      ["Bench","40 counts per second, 10:05, contamination probe."],
      ["Waiting area","No record. Coverage is unknown."]
    ],
    [
      [
        "Can the gate and bench numbers be compared directly?",
        ["Yes, both are radiation numbers","No, the quantities and methods differ"],
        1,
        "The two records answer different measurement questions."
      ],
      [
        "What should the board say about the waiting area?",
        [
          "No measurement; request suitable assessment and retain uncertainty",
          "Clear because the grid cell is blank"
        ],
        0,
        "The decision log keeps the coverage gap visible."
      ]
    ]
  ],
  site: [
    "Set Up the Response Site",
    "Place the site functions using the fictional map. Wind is west to east; safety suitability in this game is based on the stated fictional assessment.",
    [
      ["West yard","Assessment cleared it for staff functions. Radio coverage is good."],
      ["South approach","Open alternate route with space for separated traffic."],
      [
        "East road",
        "The fictional assessment permits temporary staging in a signed pull-off. A later update blocks access to it."
      ],
      ["Clinic lane","Clear approach with separate reception access."]
    ],
    []
  ],
  press: [
    "Run a Press Desk",
    "A rumor claims the whole island is affected. Data access is unreliable. The designated approval role must clear both language versions.",
    [
      [
        "Confirmed",
        "Assessment is taking place at the marked loading area; the rest of the island has not been assessed in this exercise."
      ],
      [
        "Update",
        "The verified affected area is revised to the marked east loading gate only. Mobile data is unavailable."
      ]
    ],
    [
      [
        "Choose the release route",
        [
          "Publish an unapproved draft immediately",
          "Obtain approval and use the prearranged backup channels"
        ],
        1,
        "The same approved instruction can reach people without mobile data."
      ],
      [
        "New information arrives",
        ["Correct the affected area in both language versions","Silently edit one version"],
        0,
        "An explicit correction maintains consistency across channels."
      ]
    ]
  ],
  island: [
    "Inter-island handover",
    "A transfer is being considered. Weather delays the normal route and the receiving capability is unconfirmed.",
    [
      ["Transport update","The first route is delayed. The alternate requires approval."],
      ["Receiving record","No acceptance or monitoring capability has been confirmed."]
    ],
    [
      [
        "Who owns the next action?",
        [
          "Request confirmation from the designated transport authority and receiving lead",
          "Assume the boat and hospital are ready"
        ],
        0,
        "The planning record now has a verification owner."
      ],
      [
        "What changes the decision?",
        ["Elapsed time alone","Route approval, confirmed receiving capability, or a change in urgency"],
        1,
        "The handover includes observable triggers."
      ]
    ]
  ]
};

export const branchFeedback = {
  alert: [
    [
      "Dispatch received the observed location and uncertainty.",
      "The report labels the event a confirmed release without evidence. Dispatch requests a correction, delaying routing."
    ],
    [
      "No acknowledgment arrives. The receiving team has no dispatch record and the handover fails.",
      "The backup delivers the same report and records receipt."
    ]
  ],
  survey: [
    [
      "Combining unlike quantities obscures which locations were assessed for dose rate and which for surface contamination.",
      "The gate and bench records remain separate and interpretable."
    ],
    [
      "The missing survey is assigned to the qualified team and the uncertainty stays visible.",
      "The waiting area is treated as clear without evidence. The next inject reports a positive screening result there."
    ]
  ],
  press: [
    [
      "An unapproved message spreads before partners can verify it. Rumor reports increase.",
      "A coordinated set of instructions reaches the audience through the backup route."
    ],
    [
      "The correction names the changed area and updates both versions.",
      "Two versions now describe different areas. Recipients ask which instruction is authoritative."
    ]
  ],
  island: [
    [
      "The designated leads can establish whether the transfer route and receiving capability are available.",
      "The team reaches dispatch without a confirmed route or accepting facility."
    ],
    [
      "Elapsed time alone does not resolve the transport or reception dependency.",
      "The handover defines observable review triggers."
    ]
  ]
};

export const recoveries = {
  alert: [
    "Failed handover",
    "Use the designated backup, repeat verified facts, get acknowledgment and log the failed delivery."
  ],
  survey: [
    "Coverage follow-up",
    "Keep the waiting area marked unmeasured, request qualified assessment and notify the decision owner."
  ],
  press: [
    "Public correction",
    "Verify the revised fact, secure approval, reconcile the Dhivehi and English instructions, and distribute the correction through the channels used."
  ],
  island: [
    "Transfer recovery",
    "Record both dependencies and obtain authorization and acceptance before recording the arrangement as ready."
  ]
};

export const soloRoles = {
  "Incident Commander / On-Scene Coordinator": [
    "Dispatch has two different location descriptions.",
    "Set common objectives and confirm decision ownership.",
    "Request a single validated location and acknowledgment from dispatch."
  ],
  "Radiation Protection Officer": [
    "A worker returned without a usable exposure record.",
    "Advise on worker protection and arrange dose-record follow-up.",
    "Request the task log, entry and exit times, and instrument records."
  ],
  "Monitoring Team Lead": [
    "The waiting area is absent from the field survey map.",
    "Own the survey plan and reporting of coverage gaps.",
    "Request an updated access map and assessment priorities from command."
  ],
  "Public Information Officer": [
    "Two circulating messages give different affected areas.",
    "Coordinate an approved correction and alternate distribution.",
    "Request the verified area and release authority from incident command."
  ],
  "Medical / Reception Lead": [
    "The receiving facility has not confirmed acceptance or monitoring capability.",
    "Verify reception and route information with the transfer team.",
    "Request confirmed acceptance, arrival route and required precautions."
  ]
};

export const localFlags = [
  "National and atoll authorities",
  "Sea and air transport",
  "Receiving medical and decontamination capabilities"
];

export const siteFunctions = ["Command","Staging","Reception"];

export const siteAreas = ["West yard","South approach","East road","Clinic lane"];

export const readinessItems = [
  [
    "Someone was near an intact source. Dust containing radioactive material is then found on their clothing. Which distinction is correct?",
    [
      "The first can be exposure; the dust is contamination.",
      "Both observations prove contamination."
    ],
    0,
    "exposure",
    "Review when material is present and when radiation reaches someone."
  ],
  [
    "Match Bq, Gy, Sv and µSv/h.",
    [
      "Dose rate, activity, absorbed dose, effective dose",
      "Activity, absorbed dose, protection dose quantity, dose rate"
    ],
    1,
    "units",
    "Review which unit describes decay, energy per kilogram, a protection quantity and a rate."
  ],
  [
    "What can one point reading establish?",
    [
      "The result at that place and time with its measurement context",
      "The dose history of everyone and safety of unmeasured areas"
    ],
    0,
    "reading-context",
    "Review location, time, instrument, method and limits of inference."
  ]
];
