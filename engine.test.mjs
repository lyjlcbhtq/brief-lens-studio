import test from 'node:test';
import assert from 'node:assert/strict';
import {makeCalendar, parseBrief, samples} from './engine.mjs';

function deadlines(text) {
  return parseBrief(text).items.filter(item => item.kind === 'deadline');
}

test('both original briefs preserve sources, report the same requirements and dates', () => {
  for (const brief of Object.values(samples)) {
    const {lines, items} = parseBrief(brief);
    assert.deepEqual(items.map(i => i.kind), [
      'deliverable', 'deliverable', 'deadline', 'deliverable', 'deadline', 'deadline', 'criterion', 'criterion', 'criterion'
    ]);
    for (const item of items) assert.equal(item.text, lines[item.line - 1].trim());
    assert.equal(new Set(items.map(i => i.id)).size, items.length);
    assert.deepEqual(items.filter(i => i.kind === 'deadline').map(i => [i.dateStatus, i.date]), [
      ['explicit', '2026-12-16'], ['explicit', '2026-12-18'], ['ambiguous', undefined]
    ]);
    assert.deepEqual(parseBrief(brief).items, items);
  }
});

test('blank lines, duplicate source lines and CRLF keep distinct one-based references', () => {
  const {items, lines} = parseBrief('Project\r\n\r\n  Submit two maps.  \rSubmit two maps.');
  assert.equal(lines.length, 4);
  assert.deepEqual(items.map(i => i.line), [3, 4]);
  assert.equal(lines[2], '  Submit two maps.  ');
  assert.notEqual(items[0].id, items[1].id);
});

test('accepts explicit English, Chinese, ISO and unambiguous numeric dates', () => {
  const examples = [
    ['Due Jan. 1st, 2027', '2027-01-01'], ['Due 3rd Sept. 2027', '2027-09-03'],
    ['请在 2028 年 2 月 29 日前提交。', '2028-02-29'],
    ['Deadline: 2026-12-20', '2026-12-20'], ['Deadline: 2026/12/20', '2026-12-20'],
    ['Deadline: 20/12/2026', '2026-12-20'], ['Due 12/20/2026.', '2026-12-20'],
    ['Deadline: 02/02/2027', '2027-02-02']
  ];
  for (const [line, expected] of examples) assert.equal(deadlines(line)[0].date, expected, line);
});

test('missing year, relative dates and nonexistent dates never produce a calendar day', () => {
  for (const phrase of ['Feb 29, 2027', '2026-11-31', '2026/00/10', 'tomorrow at 15:00', 'May 4', 'next Wednesday']) {
    const [item] = deadlines('Due ' + phrase);
    assert.equal(item.dateStatus, 'unresolved', phrase);
    assert.equal(item.date, undefined, phrase);
  }
});

test('ambiguous and competing dates keep a reviewable item but do not pick a date', () => {
  for (const phrase of ['03/04/2027', '03/04', '03-04-2027', '2027-03-04 or 2027-04-03']) {
    const [item] = deadlines('Due ' + phrase);
    assert.equal(item.dateStatus, 'ambiguous', phrase);
    assert.equal(item.date, undefined);
  }
});

test('submission windows and provisional dates are never calendar reminders', () => {
  for (const line of ['Submission window opens 2027-01-03', 'Deadline: 2027-03-04 to 2027-04-03',
    'Due week of March 4, 2027', 'Deadline: March 4, 2027 (tentative)', '截止时间暂定为 2027年4月1日',
    'Submission window: March 4–March 8, 2027']) {
    const [item] = deadlines(line);
    assert.ok(item, line);
    assert.equal(item.date, undefined, line);
  }
});

test('dates in other sentences do not silently become a deadline', () => {
  const [item] = deadlines('Final report due next week. Class meets on 2027-02-10.');
  assert.equal(item.dateStatus, 'unresolved');
});

test('optional and cancelled items are omitted even under a positive section', () => {
  const text = 'Deliverables:\n- An essay is not required.\n- Do not submit slides.\n- Optional appendix.\n' +
    '截止时间：\n• 取消提交时间 2027年1月2日。\n• 请在 2027年1月8日前提交报告。';
  assert.deepEqual(parseBrief(text).items.map(i => [i.line, i.kind]), [[7, 'deliverable'], [7, 'deadline']]);
  assert.equal(parseBrief('Do not submit a video; submit your poster.').items[0].kind, 'deliverable');
});

test('context classifies terse bullets and resets at a new heading or paragraph', () => {
  const {items} = parseBrief('# Deliverables\n\n– Submit a photo\nBackground:\nNotes from class\n评分标准：\n证据质量，占40%\n\nA historical fact.');
  assert.deepEqual(items.map(i => [i.line, i.kind]), [[3, 'deliverable'], [7, 'criterion']]);
  assert.deepEqual(parseBrief('Class moved due to rain.').items, []);
});

test('plain text without cues produces no extracted items and malformed inputs are bounded', () => {
  assert.deepEqual(parseBrief('Hello world.').items, []);
  assert.deepEqual(parseBrief('').items, []);
  assert.throws(() => parseBrief(null), TypeError);
  assert.throws(() => parseBrief('a'.repeat(64001)), RangeError);
  assert.throws(() => parseBrief('\n'.repeat(2000)), RangeError);
  assert.equal(parseBrief('a'.repeat(64000)).items.length, 0);
  assert.equal(parseBrief('\n'.repeat(1999)).lines.length, 2000);
});

test('calendar exports explicit deadlines only, including exclusive next-day end across a year', () => {
  const {items} = parseBrief('Submit map by 2026-12-31.\nDraft due 04/05/2027.\nDeadline: unknown');
  const calendar = makeCalendar([...items, ...items, {kind: 'deadline', date: '2026-02-31', text: 'invalid'}]);
  assert.equal(calendar.split('BEGIN:VEVENT').length - 1, 1);
  assert.match(calendar, /DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101/);
  assert.match(calendar, /DTSTAMP:\d{8}T\d{6}Z/);
  assert.doesNotMatch(calendar, /04\/05|unknown|invalid/);
  assert.equal(makeCalendar([]).includes('BEGIN:VEVENT'), false);
});

test('calendar requires a confirmed parser result even if an external item has a date', () => {
  const item = { kind: 'deadline', line: 1, text: 'Check date', date: '2027-12-04' };
  assert.doesNotMatch(makeCalendar([item, { ...item, manual: true, dateStatus: 'explicit' }]), /BEGIN:VEVENT/);
});

test('calendar preserves punctuation and Unicode, folding by 75 bytes including continuation space', () => {
  const source = '提交路线、图片;附图,说明\\原稿 ' + '地图🍵'.repeat(30) + ' 截止 2027年4月9日。';
  const calendar = makeCalendar(parseBrief(source).items);
  for (const line of calendar.split('\r\n')) assert.ok(Buffer.byteLength(line, 'utf8') <= 75);
  const unfolded = calendar.replaceAll('\r\n ', '');
  assert.ok(unfolded.includes('SUMMARY:提交路线、图片\\;附图\\,说明\\\\原稿'));
  assert.ok(unfolded.includes('DESCRIPTION:Source line 1\\n'));
  assert.ok(unfolded.includes('地图🍵'.repeat(30)));
  assert.match(calendar, /END:VCALENDAR\r\n$/);
});

// Written after the initial sample and unit suite as a separate stress pass.
// Each expected value is the only day that may be exported for this input.
const revisionFixtures = [
  ["Report due 2026-12-04. This deadline has been cancelled.", undefined],
  ["作业截止时间为2026年12月4日。该截止日期已取消。", undefined],
  ["Due 2026-12-04. It is now due next week.", undefined],
  ["The meeting is on 2026-12-04, homework due next Friday.", undefined],
  ["Submit by 2026-12-04. Now due 12/18.", undefined],
  ["Due 2026-12-04 or 11 December.", undefined],
  ["Submit by Dec. 12 or December 20, 2026.", undefined],
  ["报告截止日期：2026年12月4日或12月18日。", undefined],
  ["Deadline: 14-21 December 2026.", undefined],
  ["Deadline: 2026-12-04 to 12/18.", undefined],
  ["Deadline: 2026-12-04. Class meets next Friday.", "2026-12-04"],
  ["Deadline: next Friday. Class meets on 2026-12-04.", undefined],
  ["Due 2026-12-04. The new deadline is 2026-12-18.", "2026-12-18"],
  ["Due December 12, 2026 (2026-12-12).", "2026-12-12"],
  ["Extended deadline from 2026-12-10 to 2026-12-14.", "2026-12-14"],
  ["截止时间由2026年12月10日延期至2026年12月14日。", "2026-12-14"],
  ["Previously due December 10, 2026. New deadline: December 14, 2026.", "2026-12-14"],
  ["The original deadline was December 10, 2026.", undefined],
  ["Deadline is not December 10, 2026.", undefined],
  ["Due three days before 2026-12-20.", undefined],
  ["Deadline: 03/04/27.", undefined],
  ["Deadline is December 15, 2026. This date is tentative.", undefined],
  ["Due 2026-12-18 at 23:59 GMT+8.", "2026-12-18"],
  ["Semester 2 (2026): report due 18 December.", undefined],
  ["Deadlines: draft by 2026-12-10; report by 2026-12-14.", undefined],
  ["Deadlines\n- Late penalty: 10% after December 16, 2026.", undefined],
  ["课业提交不得晚于2026年12月18日晚上11点59分。", "2026-12-18"],
  ["2026年12月18日23:59前上传设计稿。", "2026-12-18"],
  ["Do not submit a DOCX. Submit one PDF by 2026-12-18.", "2026-12-18"],
  ["Deadline: December 18, 2026 — final design note", "2026-12-18"],
  ["Deadline: 2026-12-16 for a 1/2 page note.", "2026-12-16"],
  ["提交一份设计稿，原定于2026年12月10日截止，现改为2026年12月14日23:59。", "2026-12-14"],
];
for (const [brief, expected] of revisionFixtures) {
  test('calendar regression: ' + brief.split('\n').at(-1), () => {
    const items = parseBrief(brief).items;
    const events = makeCalendar(items);
    const days = [...events.matchAll(/^DTSTART;VALUE=DATE:(\d+)\r?$/gm)].map(match => match[1]);
    assert.deepEqual(days, expected ? [expected.replaceAll('-', '')] : []);
    for (const item of items) assert.equal(item.text, brief.split('\n')[item.line - 1].trim());
  });
}

test('inline rubric starts the following bullet list without altering original line references', () => {
  const {items} = parseBrief('Grading rubric: Clarity 40%\n• Evidence 35%\n• Organization 25%');
  assert.deepEqual(items.map(item => [item.kind, item.line]), [['criterion', 1], ['criterion', 2], ['criterion', 3]]);
});

test('a word count or a sample proportion is distinct from an evaluation criterion', () => {
  const {items} = parseBrief('Submit a 250-word note with 3 citations.\n60% of the route is shaded.');
  assert.deepEqual(items.map(item => item.kind), ['deliverable']);
});

test('explicit prohibitions in both languages remain visible in source but create no requirement', () => {
  const {items, lines} = parseBrief('Do not upload a summary.\n严禁提交缩写稿。\n禁止上传短视频。');
  assert.deepEqual(items, []);
  assert.equal(lines.length, 3);
});

test('24-hour times and zones are available verbatim in an all-day calendar description', () => {
  const {items} = parseBrief('Submit the note by 2027-01-02 at 23:59 JST (UTC+09:00).');
  const event = makeCalendar(items).replaceAll('\r\n ', '');
  assert.match(event, /DTSTART;VALUE=DATE:20270102/);
  assert.ok(event.includes('23:59 JST (UTC+09:00)'));
  assert.doesNotMatch(event, /DTSTART;TZID=/);
});

test('upload and hand-in instructions with a date or a class-relative time are deadlines', () => {
  const brief = 'Upload a table by 2027-01-20.\nHand in the model before our next workshop.\nTurn in a sketch by December 18, 2026.';
  assert.deepEqual(deadlines(brief).map(item => [item.line, item.date]), [
    [1, '2027-01-20'], [2, undefined], [3, '2026-12-18']
  ]);
});

test('an author or submission method after "by" does not attach an unrelated date', () => {
  const brief = 'Submit a review of a poem by Li Bai (course handout dated 2027-01-15).\nUpload the plan by email, using the template from 2027-01-04.';
  assert.deepEqual(parseBrief(brief).items.map(item => item.kind), ['deliverable', 'deliverable']);
});
