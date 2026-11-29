// The ordered list of sessions without any DOM: the same order as
// modules() in src/views/curriculum.js, for scripts and the Worker.

import { foundations, monitoring, applied, workshopData } from "../data/curriculum.js";
import { moduleOrder } from "../data/decks.js";

export function sessionList() {
  const byId = new Map(workshopData.map(([id, title]) => [id, { id, level: 1, title }]));
  byId.set(monitoring[0], { id: monitoring[0], level: monitoring[1], title: monitoring[2] });
  return [
    ...foundations.map(([id, level, title]) => ({ id, level, title })),
    ...moduleOrder.map(id => byId.get(id)),
    ...applied.map(([id, level, title]) => ({ id, level, title }))
  ];
}
