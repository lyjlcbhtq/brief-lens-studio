import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { makeCalendar, parseBrief } from "../engine.mjs";

const fixtures = JSON.parse(readFileSync(new URL("./classroom-fixtures.json", import.meta.url), "utf8"));
let totalExpected = 0;
let totalMatched = 0;
let totalExtra = 0;
let calendarEvents = 0;
let citations = 0;

for (const fixture of fixtures) {
  const { items } = parseBrief(fixture.lines.join("\n"));
  const keys = new Set(items.map(item => item.id));
  const missed = fixture.requirements.filter(id => !keys.has(id));
  const extra = [...keys].filter(id => !fixture.requirements.includes(id));
  const matched = fixture.requirements.length - missed.length;
  const days = [...makeCalendar(items).matchAll(/^DTSTART;VALUE=DATE:(\d+)\r?$/gm)].map(match => match[1]);
  assert.deepEqual(days, fixture.calendarDates, fixture.name + " calendar days");
  for (const item of items) {
    assert.equal(item.text, fixture.lines[item.line - 1], fixture.name + " source citation");
    citations++;
  }
  totalExpected += fixture.requirements.length;
  totalMatched += matched;
  totalExtra += extra.length;
  calendarEvents += days.length;
  console.log(fixture.name + ": " + matched + "/" + fixture.requirements.length + " labels, " +
    extra.length + " extra, " + days.length + " calendar events");
  if (missed.length) console.log("  Missed: " + missed.join(", "));
}
console.log("Total: " + totalMatched + "/" + totalExpected + " labelled requirements, " + totalExtra +
  " extra, " + citations + " matching citations and " + calendarEvents + " expected calendar events.");
