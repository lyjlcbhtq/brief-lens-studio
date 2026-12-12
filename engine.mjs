/** The demo briefs were written for BriefLens. All extraction runs on this device. */
export const samples = {
  en: `Campus access audit
Design studio · Field assignment

Walk a familiar campus route and consider how a first-time visitor would navigate it.

Deliverables
• Submit one annotated field sketch showing the route and its two hardest crossings.
• Include a 250-word design note proposing one change and explaining who it helps.

Deadlines
• Field sketch due on December 16, 2026 at 17:00.
• Submit the final design note by December 18, 2026 at 17:00.
• Peer feedback is due on 01/02/2027. Confirm the date format with your tutor.

Assessment criteria
• Observation and evidence — 40%
• Feasibility of the proposed change — 35%
• Clarity and accessible presentation — 25%

A video is not required.`,
  zh: `校园无障碍观察
设计工作坊 · 田野作业

选择一条熟悉的校园路线，观察第一次到访的人可能在哪里遇到困难。

提交材料
• 提交一张带标注的路线草图，标出两个最难通行的路口。
• 附上一份 250 字的设计说明，提出一种改进方法，写明谁将从中受益。

截止时间
• 路线草图截止时间为 2026 年 12 月 16 日 17:00。
• 请在 2026 年 12 月 18 日 17:00 前提交最终设计说明。
• 同伴反馈截止日期为 01/02/2027，请向老师核实日期格式。

评分标准
• 观察与证据，占 40%。
• 改进方法的可行性，占 35%。
• 表达清晰且便于阅读，占 25%。

无需提交视频。`
};

const months = 'january february march april may june july august september october november december'.split(' ');
const monthPattern = months.map(name => name.slice(0, 3) + '(?:' + name.slice(3) + ')?').join('|').replace('sep(?:tember)?', 'sep(?:t|tember)?');
const ordinal = '(?:st|nd|rd|th)?';
const monthFirst = new RegExp('\\b(' + monthPattern + ')\\.?\\s+(\\d{1,2})' + ordinal + '(?:,\\s*|\\s+)(\\d{4})\\b', 'gi');
const dayFirst = new RegExp('\\b(\\d{1,2})' + ordinal + '\\s+(' + monthPattern + ')\\.?(?:,\\s*|\\s+)(\\d{4})\\b', 'gi');

function calendarDate(year, month, day) {
  const stamp = new Date(Date.UTC(year, month - 1, day));
  if (year < 1000 || year > 9998 || stamp.getUTCFullYear() !== year ||
      stamp.getUTCMonth() !== month - 1 || stamp.getUTCDate() !== day) return null;
  return stamp.toISOString().slice(0, 10);
}

function monthNumber(name) {
  return months.findIndex(value => value.startsWith(name.slice(0, 3).toLowerCase())) + 1;
}

const isoDate = /(?<!\d)(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?!\d)/g;
const chineseDate = /(?<!\d)(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*[日号]/g;
const numericDate = /(?<![\d/-])(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?!\d)/g;
const partialEnglish = new RegExp('\\b(?:(?:' + monthPattern + ')\\.?\\s+\\d{1,2}' + ordinal +
  '|\\d{1,2}' + ordinal + '\\s+(?:' + monthPattern + '))\\b', 'i');

function deadlineDate(line) {
  const dates = new Set();
  let invalid = false;
  let ambiguous = false;
  function add(year, month, day) {
    const date = calendarDate(Number(year), Number(month), Number(day));
    if (date) dates.add(date);
    else invalid = true;
  }
  for (const m of line.matchAll(isoDate)) add(m[1], m[2], m[3]);
  for (const m of line.matchAll(chineseDate)) add(m[1], m[2], m[3]);
  for (const m of line.matchAll(monthFirst)) add(m[3], monthNumber(m[1]), m[2]);
  for (const m of line.matchAll(dayFirst)) add(m[3], monthNumber(m[2]), m[1]);
  for (const m of line.matchAll(numericDate)) {
    const a = Number(m[1]), b = Number(m[2]);
    if (a >= 1 && a <= 12 && b >= 1 && b <= 12 && a !== b) ambiguous = true;
    else if (a > 12) add(m[3], b, a);
    else add(m[3], a, b);
  }
  for (const m of line.matchAll(/(?<![\d/-])(\d{1,2})[/-](\d{1,2})(?![\d/-])/g)) {
    const suffix = line.slice(m.index + m[0].length);
    if (/^\s*(?:pages?\b|sheets?\b|页)/i.test(suffix)) continue;
    const a = Number(m[1]), b = Number(m[2]);
    if (a > 0 && b > 0 && Math.min(a, b) <= 12 && Math.max(a, b) <= 31 &&
        (dates.size || (a <= 12 && b <= 12 && a !== b))) ambiguous = true;
  }
  if (/(?<![\d/-])\d{1,2}[/-]\d{1,2}[/-]\d{2}(?!\d)/.test(line)) ambiguous = true;
  // A fully specified day cannot resolve the other endpoint of "14-21 December 2026"
  // or alternatives such as "2026年12月4日或12月18日".
  if (dates.size === 1) {
    const rest = [isoDate, chineseDate, monthFirst, dayFirst, numericDate]
      .reduce((text, pattern) => text.replace(pattern, '\u0000'), line);
    if (partialEnglish.test(rest) || /\d{1,2}\s*月\s*\d{1,2}\s*[日号]|\d\s*-\s*\u0000|\u0000\s*-\s*\d/.test(rest))
      ambiguous = true;
  }
  if (ambiguous || dates.size > 1) return {dateStatus: 'ambiguous'};
  const uncertain = /\b(?:between|window|week of|opens?|approximately)\b|\d\s*[–—～~]\s*\d|\d\s*(?:日|号)?\s*(?:至|到)\s*\d|开放时间|提交窗口/i;
  if (invalid || uncertain.test(line) || dates.size !== 1) return {dateStatus: 'unresolved'};
  return {dateStatus: 'explicit', date: [...dates][0]};
}

// Numeric dates are only useful once the text identifies a current deadline.
// Read explicit correction phrases; leave conflicting dates without this
// wording for the student to review.
function resolveDeadline(clauses, source) {
  const tentative = /\b(?:tentative(?:ly)?|provisional(?:ly)?|tbd|to be (?:confirmed|announced)|will be announced|subject to change|not yet (?:set|confirmed))\b|暂定|待定|另行通知|待确认/i;
  // Omitted clauses can still withdraw a deadline in a previous sentence.
  const withdrawn = /\b(?:cancel(?:l)?ed|withdrawn|no longer (?:due|required)|deadline (?:has been |is )?removed)\b|取消|已撤销|暂停提交/i;
  if (tentative.test(source) || withdrawn.test(source)) return {dateStatus: 'unresolved'};
  const amended = source.match(/\b(?:new|updated|revised|current)\s+(?:final\s+)?(?:deadline|due date)\s*(?::|is|of)?\s*(.+)/i) ||
    source.match(/\b(?:extended|rescheduled|moved|changed)\b[^;。]*?\b(?:to|until)\s+(.+)/i) ||
    source.match(/(?:现(?:在)?(?:已)?(?:延期至|改为|改至|延至|调整为)|延期至|推迟到|新截止(?:时间|日期)?[为：:]?)\s*(.+)/);
  const focus = amended ? amended[1] : clauses.join(' ');
  const obsolete = /\b(?:previously|original(?:ly)?|former|old deadline|was due|superseded|(?:is|was) not|no longer)\b|(?:原定|原截止|此前|已废止|不是|并非)/i;
  const relative = /\b(?:hours?|days?|weeks?)\s+(?:before|after|of|from|prior to|following)\b|(?:提前|之后|之前)\s*[零一二两三四五六七八九十\d]+\s*(?:天|小时|周)|[零一二两三四五六七八九十\d]+\s*(?:天|小时|周)(?:之?前|之?后)/i;
  const relativeDay = /\b(?:tomorrow|today|tonight|(?:next|this)\s+(?:week|month|mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?))\b|明天|下(?:周|星期|个月)/i;
  if (obsolete.test(focus) || relative.test(focus) || relativeDay.test(focus)) return {dateStatus: 'unresolved'};
  return deadlineDate(focus);
}

const headings = {
  deliverable: /^(?:deliverables?|required (?:files|materials)|what to (?:submit|turn in)|submission (?:requirements|checklist)|提交(?:材料|要求|清单)|作业要求|交付物)$/i,
  deadline: /^(?:deadlines?|due dates?|key dates|submission dates?|截止(?:日期|时间)?|重要日期)$/i,
  criterion: /^(?:(?:assessment|evaluation|grading|marking) (?:criteria|rubric|breakdown)|criteria|rubric|grading|assessment|评分(?:标准|细则|依据)|评估标准)$/i
};
const bullet = /^(?:[-*•▪–—]|\d+[.)、]|[一二三四五六七八九十]+、)\s*/;
const omit = /\b(?:not required|no longer (?:due|required)|optional|cancel(?:l)?ed|not (?:due|graded|assessed|permitted|allowed|accepted)|do not (?:need to|submit|upload|include|attach|provide)|must not|no (?:need to|submission required|deadline))\b|(?:无需|不用|不必|不需要|可选|取消|不计入|不作要求|不纳入|禁止(?:提交|上传)|不得(?:提交|上传)|严禁)/i;
const dueCue = /\b(?:due(?!\s+to\b)|deadlines?|no later than|hand[- ]in date|submission window)\b|截止|最晚|最迟|不得晚于|前(?:完成|提[交报]|上交|交齐|上传)|提交窗口/i;
const handInTime = /\b(?:submit(?:ted)?|upload(?:ed)?|hand(?:ed)? in|turn(?:ed)? in)\b[^.!?;]*?\b(?:by|before)\s+(?:(?:the|our|your)\s+)?(?:\d|jan(?:uary)?\b|feb(?:ruary)?\b|mar(?:ch)?\b|apr(?:il)?\b|may\b|june?\b|july?\b|aug(?:ust)?\b|sept?(?:ember)?\b|oct(?:ober)?\b|nov(?:ember)?\b|dec(?:ember)?\b|mon(?:day)?\b|tue(?:sday)?\b|wed(?:nesday)?\b|thu(?:rsday)?\b|fri(?:day)?\b|sat(?:urday)?\b|sun(?:day)?\b|(?:next|this|tomorrow|today|tonight|midnight|noon|end|start|class|workshop|lesson|seminar|meeting|deadline)\b)/i;
const submitCue = /\b(?:submit|upload|hand in|turn in|attach|include|deliverables?|must (?:provide|write|create|prepare|produce))\b|提交|上交|交付|上传|附上|需(?:提供|完成|撰写|制作)/i;
const gradeCue = /\b(?:rubric|graded (?:on|for)|evaluated (?:on|for)|assessed (?:on|for)|worth\s+\d|\d+(?:\.\d+)?\s*(?:points?|marks?)\s+(?:for|of))\b|评分|占(?:总评|总分)?\s*\d+(?:\.\d+)?\s*[%％]|占比/i;
const penaltyCue = /\b(?:late penalt(?:y|ies)|late deduction|deduct(?:ed)?\s+\d|late submissions? (?:lose|incur))\b|(?:迟交|逾期).{0,8}(?:扣|减)|每迟交/i;
const dateLead = /^(?:\d|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|mon|tue|wed|thu|fri|sat|sun|next|tomorrow|tbd|待定|周|星期)/i;
const finishBy = /\b(?:must|should|need(?:s)? to)\s+(?:complete|finish|turn in|be completed)\b[^.;!?]*?\b(?:before|by)\b/i;
const artifactInstruction = /^(?:(?:you\s+(?:must|should)|please)\s+)?(?:create|record|write|prepare|produce)\s+(?:a|an|one|your)\s+[^.!?;]{0,65}?\b(?:video|report|poster|presentation|essay|reflection|diagram|file|sketch|prototype|model)\b|^(?:请)?(?:录制|撰写|制作)(?:一[张份段篇个]|最终)/i;
const listPreamble = /\b(?:submission|deliverables?|portfolio|assignment)\s+(?:has|contains|includes|consists of)\b[^.!?]{0,70}(?:parts?|components?|items?|artifacts?|following)\b[^.!?]{0,40}[:.!]?$|(?:提交材料|作业|成果)(?:包括|包含|分为)(?:以下|如下|.{1,4}(?:项|部分))/i;
const unavailable = /\b(?:no (?:late |extended )?deadline|(?:will not|won['’]t|cannot|can['’]t) (?:allow|accept|open).{0,90}\buntil)\b|尚未开放提交/i;

function headingKind(text) {
  return Object.keys(headings).find(kind => headings[kind].test(text));
}

export function parseBrief(text) {
  if (typeof text !== 'string') throw new TypeError('The brief must be plain text.');
  if (text.length > 64000) throw new RangeError('The brief exceeds 64,000 characters.');
  const lines = text.split(/\r\n|\n|\r/);
  if (lines.length > 2000) throw new RangeError('The brief exceeds 2,000 lines.');
  const items = [];
  let section;
  let sectionHasContent = false;
  let listOnly = false;

  lines.forEach((source, index) => {
    const quoted = source.trim();
    if (!quoted) {
      if (sectionHasContent && !listOnly) section = undefined;
      return;
    }
    const body = quoted.replace(/^#{1,6}\s+/, '').replace(bullet, '').trim();
    const title = body.replace(/[:：]\s*$/, '').trim();
    if (listPreamble.test(body)) {
      section = 'deliverable';
      sectionHasContent = false;
      listOnly = true;
      return;
    }
    if (listOnly && !bullet.test(quoted)) {
      section = undefined;
      listOnly = false;
    }
    const current = headingKind(title);
    const sectionLabel = /[:：]$/.test(body) && !artifactInstruction.test(body) && !submitCue.test(body) && !dueCue.test(body);
    if (current || sectionLabel || /^#{1,6}\s+/.test(quoted)) {
      section = current;
      sectionHasContent = false;
      listOnly = false;
      return;
    }
    if (section) sectionHasContent = true;
    const prefix = body.match(/^([^:：]{1,45})[:：]\s*(.+)$/);
    const inlineKind = prefix && headingKind(prefix[1].trim());
    const context = inlineKind || section;
    if (inlineKind && (!section || /(?:deliverables|criteria|deadlines|清单|标准)/i.test(prefix[1]))) {
      section = inlineKind;
      sectionHasContent = true;
    }
    const content = inlineKind ? prefix[2] : body;
    // A date in a separate sentence may describe an example or a lecture.
    // Keep the original punctuation inside each clause, including "Dec. 16".
    const clauses = content.split(/[;；。]|(?<!\b(?:jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec))\.(?:\s+|$)|\s+but\s+|，但(?:是)?/i)
      .filter(s => s.trim() && !omit.test(s) && !unavailable.test(s));
    if (!clauses.length) return;
    const statement = clauses.join(' ');
    const kinds = new Set();
    if ((context === 'deliverable' && !/^\d+$/.test(statement.trim())) ||
        submitCue.test(statement) || artifactInstruction.test(statement)) kinds.add('deliverable');
    if (context === 'criterion' || gradeCue.test(statement) || penaltyCue.test(statement)) kinds.add('criterion');
    let deadlineClauses = clauses.filter(clause => dueCue.test(clause) || handInTime.test(clause) || finishBy.test(clause));
    if (!deadlineClauses.length && !penaltyCue.test(statement) && (inlineKind === 'deadline' ||
        (context === 'deadline' && (bullet.test(quoted) || dateLead.test(statement.trim()))))) {
      // A heading labels the first clause. Later sentences may only describe class meetings.
      deadlineClauses = clauses.filter((clause, i) => i === 0 || dateLead.test(clause.trim()) ||
        /\b(?:by|before|or|until|instead)\b|(?:或|截至|之前)/i.test(clause));
    }
    if (deadlineClauses.length) kinds.add('deadline');
    for (const kind of kinds) {
      const line = index + 1;
      const item = {id: line + '-' + kind, kind, text: quoted, line};
      if (kind === 'deadline') Object.assign(item, resolveDeadline(deadlineClauses, content));
      items.push(item);
    }
  });
  return {lines, items};
}

function escapeText(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/\r\n?|\n/g, '\\n').replace(/([;,])/g, '\\$1');
}

const encoder = new TextEncoder();
function foldLine(value) {
  const segments = [];
  let segment = '', bytes = 0;
  for (const char of value) {
    const width = encoder.encode(char).length;
    if (bytes + width > 75) {
      segments.push(segment);
      segment = ' ';
      bytes = 1;
    }
    segment += char;
    bytes += width;
  }
  segments.push(segment);
  return segments.join('\r\n');
}

function hashText(value) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) hash = Math.imul(hash ^ value.charCodeAt(i), 16777619);
  return (hash >>> 0).toString(16);
}

export function makeCalendar(items) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BriefLens//Assignment deadlines//EN', 'CALSCALE:GREGORIAN'];
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const seen = new Set();
  for (const item of items) {
    if (item.kind !== 'deadline' || item.manual || item.dateStatus !== 'explicit' || !/^\d{4}-\d{2}-\d{2}$/.test(item.date)) continue;
    const [year, month, day] = item.date.split('-').map(Number);
    if (!calendarDate(year, month, day)) continue;
    const start = item.date.replace(/-/g, '');
    const end = new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10).replace(/-/g, '');
    const uid = start + '-' + hashText(item.line + ':' + item.text) + '@brieflens.local';
    if (seen.has(uid)) continue;
    seen.add(uid);
    lines.push('BEGIN:VEVENT', 'UID:' + uid, 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + start,
      'DTEND;VALUE=DATE:' + end, 'SUMMARY:' + escapeText(item.text.replace(bullet, '')),
      'DESCRIPTION:' + escapeText('Source line ' + item.line + '\n' + item.text), 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.map(foldLine).join('\r\n') + '\r\n';
}
