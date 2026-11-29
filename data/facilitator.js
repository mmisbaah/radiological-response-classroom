// Facilitator material for the speaker notes: per session, questions to put to
// the room and misconceptions or safety pitfalls to watch for. src/speaker-notes.js
// matches them to each slide by subject; quick checks and scenarios bring their own.

export const facilitator = {
  atoms: {
    ask: ["Where in your own work might you come across radioactive material without expecting it?", "How would you explain the difference between the material and its radiation to a worried member of the public?", "What does 'unstable nucleus' mean in your own words?"],
    watch: ["Learners using 'radiation' and 'radioactive material' as if they were the same thing.", "Assuming a radioactive object makes everything around it radioactive.", "Thinking every isotope of an element is radioactive."]
  },
  decay: {
    ask: ["Who in your organization would you ask to identify the radionuclide before relying on half-life?", "What questions does half-life not answer at a contaminated scene?", "If activity halves in eight days, how would you explain 'not zero' to a manager?"],
    watch: ["Treating half-life as the time until something is safe.", "Using half-life to explain contamination moving or being cleaned up.", "Assuming waiting helps when the radionuclide is long-lived."]
  },
  "radiation-types": {
    ask: ["Which protection principle is easiest to apply in your first minutes at a scene, and why?", "What does protective clothing protect you from, and what doesn't it?", "Where would you set a first cordon if all you knew was a dose rate rising as you approached?"],
    watch: ["Believing protective clothing stops gamma radiation.", "Approaching a suspected source to read the label.", "Forgetting that alpha emitters matter mainly once inside the body."]
  },
  sources: {
    ask: ["What sources are licensed near your workplace or island, and who keeps that inventory?", "How would you tell a sealed source with damaged containment from an intact one, without touching it?", "Who would you call to find out a source's category?"],
    watch: ["Assuming a sealed source is safe because it is sealed.", "Taking a label or a single meter reading as proof that containment is intact.", "Thinking a small object must be a low-category source."]
  },
  exposure: {
    ask: ["What would you check before letting someone leave a scene?", "Give an example from your own service where exposure happened without any contamination.", "What would you say to a person who asks if they are 'radioactive now'?"],
    watch: ["Saying an exposed person becomes radioactive.", "Assuming that leaving the area removes contamination on clothing.", "Delaying care for a casualty because of possible contamination."]
  },
  units: {
    ask: ["Which unit appears on the instruments your team carries?", "Why can't a becquerel figure tell you a person's dose?", "How would you report a reading so a colleague in another agency can use it?"],
    watch: ["Converting becquerels straight into a personal dose.", "Mixing up a dose rate (per hour) with an accumulated dose.", "Reading counts per second as if they were a dose rate."]
  },
  "reading-context": {
    ask: ["What would you ask the person who sent you 'Reading 35'?", "Which field in a measurement record is most often missing in your experience?", "How should an unmeasured area appear on your incident board?"],
    watch: ["Treating a blank area on a map as clear.", "Using one point reading to judge a whole area or a person's dose.", "Dropping the unit, time or instrument when passing a number on."]
  },
  monitoring: {
    ask: ["What decision is waiting on this measurement?", "Which monitoring team would your organization send first, and with what instrument?", "How do you show a coverage gap on your monitoring map today?"],
    watch: ["A blank grid cell read as zero.", "Comparing a count rate with a dose rate as if they were the same quantity.", "Using an OIL outside the context it was calculated for."]
  },
  orientation: {
    ask: ["What do you most want to be able to do differently by the end of the workshop?", "Who in this room do you expect to work with in a real response?", "Which part of your own arrangements are you least sure about?"],
    watch: ["Treating attendance as proof of competence.", "Expecting the workshop to give local legal answers it cannot give.", "Learners holding back questions about their own organization's gaps."]
  },
  goals: {
    ask: ["Which goal tends to be forgotten in your exercises?", "Who in your organization owns the goal of keeping the public informed?", "Can you name a case where non-radiological harm outweighed the radiological harm?"],
    watch: ["Treating the goals as a sequence rather than parallel work.", "Neglecting public trust and non-radiological consequences in the first hours.", "Delaying medical care until an area is surveyed."]
  },
  framework: {
    ask: ["Which GSR Part 7 requirement does your organization find hardest to meet?", "Where does your national plan connect safety and security arrangements?", "Who would you notify first about a missing source, before the cause is known?"],
    watch: ["Waiting to learn whether an event is criminal before coordinating.", "Treating requirement numbers as the point rather than the arrangements behind them.", "Assuming safety and security responses run separately."]
  },
  security: {
    ask: ["What would you write in a first report of a missing gauge?", "Who are your designated security contacts for a radiological incident?", "How would you keep evidence intact without delaying protection of the public?"],
    watch: ["Saying 'stolen' or 'attack' in a first report before anyone knows.", "Ignoring an inventory discrepancy because it is probably paperwork.", "Treating a suspicion as proof of deliberate action."]
  },
  roles: {
    ask: ["Who decides on an access restriction in your local plan?", "Where in your arrangements could an adviser's finding be mistaken for a decision?", "Which handover between organizations worries you most?"],
    watch: ["An adviser's finding being acted on as if it were an authorization.", "The same person filling every box: deciding, advising and acting.", "Assuming national officials take over from local responders immediately."]
  },
  interfaces: {
    ask: ["What information can and can't you share with the police at a scene?", "Who settles a disagreement between your service and security partners?", "How do you confirm a handover was received?"],
    watch: ["Believing coordination is done once phone numbers are exchanged.", "Restricting care information because investigators might need it.", "Leaving fail-safe and fail-secure choices to be made on the day."]
  },
  international: {
    ask: ["Who is your country's contact point for IAEA notifications and assistance requests?", "What would a good assistance request from your country need to say?", "When would a local event need an international notification at all?"],
    watch: ["A field team contacting the IAEA directly.", "Treating a local field report as an international notification.", "Vague assistance requests that don't name the capability needed."]
  },
  hazards: {
    ask: ["Which emergency preparedness categories apply to your country?", "What transport routes for radioactive material pass near you?", "What capability would a transport incident on an outer island need?"],
    watch: ["Reading the categories as a ranking of how bad an incident will be.", "Leaving lost or transported sources out of the hazard assessment.", "Exercise objectives that can't be observed."]
  },
  activation: {
    ask: ["What is your backup channel if the primary line fails?", "How does your dispatcher know a message was received?", "Who is authorized to activate your plan, and who is their deputy?"],
    watch: ["Assuming a sent message was received.", "Waiting for certainty before notifying.", "Notifying national authorities but forgetting the local officials nearest the event."]
  },
  plans: {
    ask: ["Which of the four document types is weakest in your organization?", "Where does your plan say how receipt is confirmed?", "When did your emergency plan last change after an exercise?"],
    watch: ["Duties listed with no handover or acknowledgment.", "Plans incompatible with partners' triggers and terms.", "Emergency and security contingency plans that never reference each other."]
  },
  facilities: {
    ask: ["Where would you put command and staging at a scene near your base?", "Who decides to move staging if a road closes, and who must be told?", "How do patients and contaminated equipment avoid sharing one route?"],
    watch: ["Treating the first site drawing as final.", "Clean and potentially contaminated flows sharing a route.", "No clear exit corridor for teams inside the cordon."]
  },
  priorities: {
    ask: ["Which actions in your plan currently wait for a measurement that needn't?", "Who runs each of the four lanes in the first minutes at your scene?", "What new information would make you stop and reassess?"],
    watch: ["Waiting for every measurement before acting.", "Running the first response as a queue instead of in parallel.", "Medical staff hesitating to treat a possibly contaminated patient."]
  },
  workers: {
    ask: ["How are emergency workers designated in advance in your organization?", "What would your briefing say about turn-back criteria?", "How would you protect and register a helper who turns up at the scene?"],
    watch: ["Believing protective clothing stops gamma radiation, or that a dosimeter reduces dose.", "Assigning a task because someone is nearby rather than trained and briefed.", "Treating a number on a card as authorization for a task."]
  },
  coordination: {
    ask: ["What goes into your shift handover today?", "Where is your continuing log kept, and who owns it?", "Which agency's terminology most often clashes with yours?"],
    watch: ["Believing a new organization chart aligns decisions on its own.", "Verbal agreements that never reach the log.", "Unity of command misread as one agency commanding all."]
  },
  contamination: {
    ask: ["How would your hospital be told a possibly contaminated patient is coming?", "What logistics would your decontamination station run out of first?", "What simple instructions would you give a crowd of people who might be contaminated?"],
    watch: ["Delaying lifesaving care because of possible contamination.", "Scrubbing hard or using hot water.", "Losing track of bagged belongings."]
  },
  evidence: {
    ask: ["Who keeps the access log at your scenes?", "What would you record if you had to move an item to reach a casualty?", "Who must know when evidence changes hands?"],
    watch: ["Moving an item without recording it.", "Putting evidence ahead of saving a life.", "Moving an item back so the scene looks undisturbed."]
  },
  exercise: {
    ask: ["What capability do you most need to test next, and which format fits?", "Rewrite one of your past exercise objectives so an evaluator could observe it.", "How do you keep the scenario away from players?"],
    watch: ["Choosing a dramatic scenario before writing objectives.", "Running a full-scale exercise where a drill would do.", "Objectives that describe feelings rather than observable actions."]
  },
  evaluation: {
    ask: ["What evidence would you need before writing a finding?", "Who would you choose as evaluators, and why?", "How would you prove a corrective action actually worked?"],
    watch: ["Turning an impression straight into a finding.", "Treating a possible cause as confirmed.", "Closing an action without a retest."]
  },
  communication: {
    ask: ["Which channels reach people in your community without mobile data?", "Who approves a public message in your organization?", "How would you correct a message that turned out to be wrong?"],
    watch: ["Assuming one channel reaches everyone.", "Unsupported reassurance such as 'there is no danger'.", "Dhivehi and English versions drifting apart."]
  },
  integration: {
    ask: ["Which of the six challenges would hit your organization first?", "How do you record a decision and its review trigger today?", "What would make you reverse a decision you made an hour ago?"],
    watch: ["Verbal agreements that don't survive a shift change.", "Hiding uncertainty to look decisive.", "Two teams drawing different boundaries without reconciling them."]
  },
  "past-emergencies": {
    ask: ["Which lesson from past emergencies applies most to your island?", "What did decision-makers know at the time, as opposed to afterwards?", "How would you test that lesson locally, and who would own it?"],
    watch: ["Judging past responders with hindsight.", "Lessons with no owner, exercise or observable change.", "Assuming a large accident's lessons don't apply to a small country."]
  },
  "island-brief": {
    ask: ["Which link in an inter-island transfer is least certain for you?", "Who approves an alternate sea route in bad weather?", "What would make you change the transfer decision?"],
    watch: ["Treating the fictional roles as verified local authorities.", "Assuming a boat or hospital is ready without confirmation.", "Review triggers based on elapsed time alone."]
  },
  meridia: {
    ask: ["Which MERIDIA decision was hardest to commit before seeing the model?", "What stays open after the source is secured?", "What would you put in your final handover?"],
    watch: ["Treating a secured source as the end of the response.", "Looking at the model output before committing a decision.", "Handovers without named owners."]
  }
};
