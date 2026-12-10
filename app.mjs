import { parseBrief, makeCalendar, samples } from "./engine.mjs";

const copy = {
  en: {
    heading: "Assignment reader",
    intro:
      "Pick a requirement to find its exact wording in the original brief.",
    edit: "Edit brief",
    reading: "Reading settings",
    large: "Larger reading text",
    spaced: "Extra line spacing",
    checklist: "Checklist",
    source: "Source brief",
    all: "Show all",
    export: "Export due dates",
    local: "Processed on this device",
    private: "Reload clears pasted text.",
    paste: "Paste your assignment or choose a sample.",
    clear: "Clear text",
    cancel: "Cancel",
    apply: "Read brief",
    done: "Done",
    close: "Close",
    skip: "Skip to checklist",
    summaryLabel: "Filter requirements by type",
    tabs: "Reading panes",
    sourceRegion: "Original assignment text",
    deadline: "Deadlines",
    deliverable: "Deliverables",
    criterion: "Grading criteria",
    tag: {
      deadline: "Deadline",
      deliverable: "Deliverable",
      criterion: "Grading criterion",
    },
    line: (n) => "Line " + n,
    count: (n) => n + (n === 1 ? " item" : " items"),
    lines: (n) => n + (n === 1 ? " line" : " lines"),
    sample: "Sample",
    custom: "Your brief",
    found: (n) => n + " requirements found.",
    linked: (n) => "Linked to line " + n + " of the source.",
    noneLinked: "Select a requirement to trace its source.",
    reminder: (n) => n + (n === 1 ? " all-day reminder" : " all-day reminders"),
    calHint:
      "Download explicit dates as all-day reminders. The file includes the original deadline lines and any times they specify.",
    ambiguous: "Check date format · excluded from calendar",
    unresolved: "Date needs review · excluded from calendar",
    noItems:
      "No matching requirements found. Review the source for anything the reader missed.",
    noFiltered: "No requirements of this type.",
    noSource:
      "Your brief is empty. Use Edit brief to paste an assignment or load a sample.",
    invalid:
      "Use up to 64,000 characters and 2,000 lines. Your current brief is unchanged.",
    exported: "Calendar downloaded.",
    editPlaceholder: "Paste the text of your assignment here…",
    jump: "Focus cited line",
    filterReset: "Clear category filter",
    manualOpen: "Add a line", manualTitle: "Add a checklist item", sourceLine: "Source line", category: "Category",
    manualSave: "Add to checklist", alreadyListed: "This line is already listed in this category.",
    manualDate: "Manually marked dates stay out of calendar export.", origin: "Added by you",
    remove: "Remove", removeItem: n => "Remove added item from line " + n,
    removed: "Your added item was removed.", added: n => "Line " + n + " added to the checklist.",
    chooseLine: "Choose a source line",
    practiceOpen: "Practice reading this sample",
    practiceTitle: "Read the evidence",
    practiceProgress: n => "Question " + n + " of 3",
    practiceCheck: "Check answer",
    practiceNext: "Next question",
    practiceFinish: "Finish practice",
    practiceDone: "Practice completed.",
  },
  zh: {
    heading: "作业阅读器",
    intro: "点选一条要求，即可在作业原文中查看对应表述。",
    edit: "编辑作业",
    reading: "阅读设置",
    large: "放大阅读字号",
    spaced: "增大行间距",
    checklist: "要求清单",
    source: "作业原文",
    all: "显示全部",
    export: "导出截止日期",
    local: "在本机处理",
    private: "刷新即清除粘贴的作业。",
    paste: "粘贴作业说明，或选择一个示例。",
    clear: "清空文本",
    cancel: "取消",
    apply: "阅读作业",
    done: "完成",
    close: "关闭",
    skip: "跳到要求清单",
    summaryLabel: "按类型筛选作业要求",
    tabs: "阅读面板",
    sourceRegion: "作业原文内容",
    deadline: "截止日期",
    deliverable: "提交材料",
    criterion: "评分标准",
    tag: {
      deadline: "截止日期",
      deliverable: "提交材料",
      criterion: "评分标准",
    },
    line: (n) => "第 " + n + " 行",
    count: (n) => n + " 项",
    lines: (n) => n + " 行",
    sample: "示例",
    custom: "我的作业",
    found: (n) => "找到 " + n + " 项要求。",
    linked: (n) => "已标出原文第 " + n + " 行。",
    noneLinked: "选择一条要求，定位对应原文。",
    reminder: (n) => n + " 条全天提醒",
    calHint: "将明确的截止日期下载为全天提醒。文件包含对应原文及其注明的具体时间。",
    ambiguous: "日期有歧义 · 不导出至日历",
    unresolved: "日期待核实 · 不导出至日历",
    noItems: "尚未识别到要求。请阅读完整原文，核对是否有遗漏。",
    noFiltered: "未找到此类要求。",
    noSource: "这里还没有作业。点「编辑作业」粘贴文本或载入示例。",
    invalid: "每份作业最多支持 64,000 个字符、2,000 行。当前作业仍保留。",
    exported: "日历已下载。",
    editPlaceholder: "在这里粘贴作业说明……",
    jump: "跳到引用行",
    filterReset: "清除类型筛选",
    manualOpen: "补录原文行", manualTitle: "补录一项要求", sourceLine: "原文行", category: "要求类别",
    manualSave: "加入清单", alreadyListed: "这行已在该类别的清单中。",
    manualDate: "手动标记的日期不导出至日历。", origin: "由你补录",
    remove: "移除", removeItem: n => "移除补录的原文第 " + n + " 行",
    removed: "已移除此补录项。", added: n => "已将原文第 " + n + " 行加入清单。",
    chooseLine: "选择一行原文",
    practiceOpen: "用这份示例练习阅读",
    practiceTitle: "从原文中找依据",
    practiceProgress: n => "第 " + n + " 题，共 3 题",
    practiceCheck: "核对答案",
    practiceNext: "下一题",
    practiceFinish: "完成练习",
    practiceDone: "已完成阅读练习。",
  },
};

const practice = [
  {
    choices: [8, 7, 11], answer: 7,
    en: ["Which line tells you what the sketch itself must show?", "Look for the physical details to mark on the sketch.", "Line 7 specifies the route and its two hardest crossings. Line 11 gives the deadline."],
    zh: ["哪一行说明草图上必须标出什么？", "找一找具体要画在草图上的内容。", "第 7 行要求标出路线和两个最难通行的路口。第 11 行说明截止时间。"],
  },
  {
    choices: [11, 12, 13], answer: 13,
    en: ["Which deadline should you clarify before adding it to a calendar?", "Compare how the three dates name their months.", "Line 13 could mean January 2 or February 1. Ask the tutor which date they intended."],
    zh: ["哪一个截止日期需要先核实，再加入日历？", "比较这三个日期写出月份的方式。", "第 13 行可能指 1 月 2 日或 2 月 1 日。需要向老师确认。"],
  },
  {
    choices: [17, 18, 16], answer: 16,
    en: ["Which criterion carries the most weight?", "Compare the percentages on the three rubric lines.", "Line 16 assigns 40% to observation and evidence, ahead of feasibility at 35% and clarity at 25%."],
    zh: ["哪一项评分标准的占比最高？", "比较这三行评分标准中的百分比。", "第 16 行的观察与证据占 40%，可行性占 35%，表达占 25%。"],
  },
];

const byId = (id) => document.getElementById(id);
const kinds = ["deadline", "deliverable", "criterion"];
const mobile = window.matchMedia("(max-width: 720px)");
let language = "en";
let brief = samples.en;
let parsed = parseBrief(brief);
let additions = [];
let filter = null;
let selected = parsed.items[0] || null;
let mobilePane = "list";
let practiceIndex = 0;
const t = () => copy[language];
const checklist = () => [...parsed.items, ...additions].sort((a, b) => a.line - b.line);
const visibleItems = () =>
  checklist().filter((item) => !filter || item.kind === filter);
const confirmed = () =>
  parsed.items.filter((item) => item.kind === "deadline" && item.date);
const isSample = () => brief === samples.en || brief === samples.zh;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Limit language hints to the two supported languages. Numbers, symbols and
// unrecognised languages retain their inherited language.
function sourceLanguage(text) {
  const han = (text.match(/\p{Script=Han}/gu) || []).length;
  const words = text.match(/[a-z]+/gi) || [];
  if (/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(text))
    return "";
  if (brief === samples.zh && han) return "zh-CN";
  if (brief === samples.en && words.length) return "en";
  if (han && han >= words.length) return "zh-CN";
  if (
    words.length &&
    /\b(the|a|an|and|for|of|due|submit|submission|deliverables?|criteria|deadline|include|grade|grading|assessment|points?|rubric|task|write|draft|final|may|must|will|with)\b/i.test(
      text,
    )
  )
    return "en";
  return "";
}

function sourcePart(text) {
  const part = element("span", "", text);
  const lang = sourceLanguage(text);
  if (lang) part.lang = lang;
  part.dir = "auto";
  return part;
}

function announceLine(item) {
  byId("status").replaceChildren(
    document.createTextNode(t().linked(item.line) + " "),
    sourcePart(item.text),
  );
}

function translate() {
  document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
  document.title = "BriefLens · " + t().heading;
  document.querySelectorAll("[data-t]").forEach((el) => {
    el.textContent = t()[el.dataset.t];
  });
  document
    .querySelectorAll(".dialog-close")
    .forEach((el) => el.setAttribute("aria-label", t().close));
  byId("summary").setAttribute("aria-label", t().summaryLabel);
  document.querySelector(".mobile-switch").setAttribute("aria-label", t().tabs);
  byId("source-lines").setAttribute("aria-label", t().sourceRegion);
  byId("english").setAttribute("aria-pressed", String(language === "en"));
  byId("chinese").setAttribute("aria-pressed", String(language === "zh"));
  byId("brief-input").placeholder = t().editPlaceholder;
  byId("calendar").title = t().calHint;
  byId("calendar").setAttribute("aria-description", t().calHint);
  for (const option of byId("manual-kind").options) option.textContent = t().tag[option.value];
}

function renderSummary() {
  const buttons = kinds.map((kind) => {
    const count = checklist().filter((item) => item.kind === kind).length;
    const button = element("button", "summary-card " + kind);
    button.type = "button";
    button.dataset.kind = kind;
    button.setAttribute("aria-pressed", String(filter === kind));
    button.setAttribute("aria-controls", "result-list");
    const label = element("span", "summary-text");
    label.append(
      element("span", "metric", count),
      element("span", "metric-label", t()[kind]),
    );
    const art = element("span", "art");
    art.setAttribute("aria-hidden", "true");
    button.append(label, art);
    return button;
  });
  byId("summary").replaceChildren(...buttons);
}

function renderCard(item) {
  const button = element("button", "requirement " + item.kind);
  button.dataset.item = item.id;
  button.setAttribute("aria-pressed", String(item.id === selected?.id));
  button.setAttribute("aria-controls", "source-line-" + item.line);
  const meta = element("span", "req-meta");
  const reference = element("span", "line-ref", t().line(item.line) + " ↗");
  meta.append(element("span", "type-tag", t().tag[item.kind]), reference);
  const body = sourcePart(item.text.replace(/^\s*[•*-]\s+/, ""));
  body.className = "req-text";
  button.append(meta, body);
  if (item.kind === "deadline" && !item.date) {
    button.append(
      element(
        "span",
        "req-date",
        item.manual ? t().manualDate : t()[item.dateStatus === "ambiguous" ? "ambiguous" : "unresolved"],
      ),
    );
  }
  if (!item.manual) return button;
  const card = element("div", "manual-card");
  const actions = element("div", "manual-actions");
  const remove = element("button", "remove-item", t().remove);
  remove.dataset.remove = item.id;
  remove.setAttribute("aria-label", t().removeItem(item.line));
  actions.append(element("span", "", t().origin), remove);
  button.setAttribute("aria-description", t().origin);
  card.append(button, actions);
  return card;
}

function renderList() {
  const resultList = byId("result-list");
  const items = visibleItems();
  resultList.replaceChildren(...items.map(renderCard));
  if (!items.length)
    resultList.append(
      element(
        "p",
        "empty",
        !brief.trim() ? t().noSource : filter ? t().noFiltered : t().noItems,
      ),
    );
  const clear = byId("show-all");
  clear.textContent = filter ? t().all : t().count(items.length);
  clear.disabled = !filter;
  clear.title = filter ? t().filterReset : "";
  byId("calendar").disabled = !confirmed().length;
  byId("calendar-note").textContent = t().reminder(confirmed().length);
  if (!items.length && brief.trim()) {
    const add = element("button", "all-filter empty-add", t().manualOpen);
    add.addEventListener("click", () => openManual());
    resultList.append(add);
  }
}

function renderSource() {
  const container = byId("source-lines");
  const lines = brief.trim() ? parsed.lines : [];
  const firstText = lines.findIndex((line) => line.trim());
  const nodes = lines.map((line, i) => {
    const row = element("div", "source-row");
    row.id = "source-line-" + (i + 1);
    row.tabIndex = -1;
    if (
      /^(?:deliverables|deadlines|assessment criteria|提交材料|截止时间|评分标准)[:：]?$/i.test(
        line.trim(),
      )
    )
      row.classList.add("section-line");
    else if (i === firstText && line.length < 90 && !parsed.items.some(item => item.line === i + 1))
      row.classList.add("title-line");
    const number = element(
      "span",
      "line-number",
      String(i + 1).padStart(2, "0"),
    );
    number.setAttribute("aria-hidden", "true");
    const sourceText = sourcePart(line);
    sourceText.className = "source-text";
    row.append(number, sourceText);
    return row;
  });
  if (!nodes.length) nodes.push(element("p", "empty", t().noSource));
  container.replaceChildren(...nodes);
  byId("manual-open").disabled = !brief.trim();
  byId("practice-open").hidden = !isSample();
  byId("source-type").textContent =
    (isSample() ? t().sample : t().custom) + " · " + t().lines(lines.length);
  markSource(false);
}

function markSource(scroll) {
  const pane = byId("source-lines");
  const previous = pane.querySelector(".current");
  previous?.classList.remove("current", ...kinds);
  const row = selected && byId("source-line-" + selected.line);
  if (row) {
    row.classList.add("current", selected.kind);
    if (scroll) {
      if (mobile.matches)
        row.scrollIntoView({ block: "center", behavior: "instant" });
      else {
        const offset =
          row.getBoundingClientRect().top - pane.getBoundingClientRect().top;
        pane.scrollTop +=
          offset - Math.max(0, (pane.clientHeight - row.offsetHeight) / 2);
      }
    }
  }
  byId("source-note").textContent = selected
    ? t().linked(selected.line)
    : t().noneLinked;
  byId("jump").disabled = !selected;
}

function showMobilePane(pane) {
  mobilePane = pane;
  byId("workspace").classList.toggle("source-active", pane === "source");
  byId("mobile-list").setAttribute("aria-pressed", String(pane === "list"));
  byId("mobile-source").setAttribute("aria-pressed", String(pane === "source"));
}

function setFilter(kind) {
  filter = kind;
  const eligible = visibleItems();
  if (!eligible.some((item) => item.id === selected?.id))
    selected = eligible[0] || null;
  renderSummary();
  renderList();
  showMobilePane("list");
  markSource(true);
  byId("status").textContent =
    t().count(eligible.length) + (filter ? " · " + t()[filter] : "");
}

function paint() {
  translate();
  renderSummary();
  renderList();
  renderSource();
  showMobilePane(mobilePane);
}

function setLanguage(value) {
  if (language === value) return;
  const followSample = isSample() && additions.length === 0;
  language = value;
  if (followSample) {
    const position = parsed.items.findIndex((item) => item.id === selected?.id);
    brief = samples[language];
    parsed = parseBrief(brief);
    selected = parsed.items[position] || visibleItems()[0] || null;
  }
  paint();
}

function manualSelection() {
  const line = Number(byId("manual-line").value);
  const kind = byId("manual-kind").value;
  const text = parsed.lines[line - 1]?.trim();
  return text && kinds.includes(kind)
    ? { id: line + "-" + kind, line, kind, text, manual: true }
    : null;
}

function refreshManual() {
  const item = manualSelection();
  const duplicate = item && checklist().some(existing => existing.id === item.id);
  byId("manual-quote").replaceChildren(...(item ? [sourcePart(parsed.lines[item.line - 1])] : []));
  byId("manual-quote").hidden = !item;
  byId("manual-save").disabled = !item || duplicate;
  byId("manual-note").textContent = duplicate
    ? t().alreadyListed
    : item?.kind === "deadline" ? t().manualDate : "";
}

function openManual() {
  if (!brief.trim()) return;
  const options = [new Option(t().chooseLine, "")];
  parsed.lines.forEach((line, index) => {
    const text = line.trim();
    if (text) options.push(new Option(t().line(index + 1) + " · " + text.slice(0, 96), String(index + 1)));
  });
  byId("manual-line").replaceChildren(...options);
  byId("manual-kind").value = filter || "deliverable";
  refreshManual();
  byId("manual-dialog").showModal();
  byId("manual-line").focus();
}

byId("manual-open").addEventListener("click", openManual);
byId("manual-line").addEventListener("change", refreshManual);
byId("manual-kind").addEventListener("change", refreshManual);
byId("manual-save").addEventListener("click", () => {
  const item = manualSelection();
  if (!item || checklist().some(existing => existing.id === item.id)) return;
  additions.push(item);
  selected = item;
  if (filter !== item.kind) filter = null;
  mobilePane = "list";
  byId("manual-dialog").close();
  paint();
  byId("result-list").querySelector('[data-item="' + item.id + '"]').focus();
  markSource(!mobile.matches);
  byId("status").textContent = t().added(item.line);
});

function renderPractice() {
  const question = practice[practiceIndex];
  byId("practice-progress").textContent = t().practiceProgress(practiceIndex + 1);
  byId("practice-question").textContent = question[language][0];
  const choices = question.choices.map(line => {
    const label = element("label", "practice-choice");
    const radio = element("input");
    radio.type = "radio";
    radio.name = "evidence";
    radio.value = String(line);
    const quote = element("span", "practice-quote");
    quote.append(element("strong", "", t().line(line)), sourcePart(parsed.lines[line - 1]));
    label.append(radio, quote);
    return label;
  });
  byId("practice-options").replaceChildren(...choices);
  byId("practice-check").hidden = false;
  byId("practice-check").disabled = true;
  byId("practice-next").hidden = true;
  byId("practice-feedback").textContent = "";
}

byId("practice-open").addEventListener("click", () => {
  if (!isSample()) return;
  practiceIndex = 0;
  renderPractice();
  byId("practice-dialog").showModal();
  byId("practice-question").focus();
});
byId("practice-options").addEventListener("change", () => {
  byId("practice-check").disabled = false;
  byId("practice-feedback").textContent = "";
});
byId("practice-form").addEventListener("submit", event => {
  event.preventDefault();
  const answer = Number(new FormData(event.currentTarget).get("evidence"));
  const question = practice[practiceIndex];
  const correct = answer === question.answer;
  byId("practice-feedback").textContent = question[language][correct ? 2 : 1];
  if (!correct) return;
  byId("practice-options").querySelectorAll("input").forEach(input => { input.disabled = true; });
  byId("practice-check").hidden = true;
  const next = byId("practice-next");
  next.textContent = practiceIndex === practice.length - 1 ? t().practiceFinish : t().practiceNext;
  next.hidden = false;
  next.focus();
});
byId("practice-next").addEventListener("click", () => {
  if (practiceIndex === practice.length - 1) {
    byId("practice-dialog").close();
    byId("status").textContent = t().practiceDone;
    return;
  }
  practiceIndex++;
  renderPractice();
  byId("practice-question").focus();
});

byId("summary").addEventListener("click", (event) => {
  const button = event.target.closest("[data-kind]");
  if (!button) return;
  const kind = button.dataset.kind;
  setFilter(filter === kind ? null : kind);
  byId("summary")
    .querySelector('[data-kind="' + kind + '"]')
    .focus({ preventScroll: true });
});
byId("show-all").addEventListener("click", () => {
  setFilter(null);
  byId("result-list").querySelector("button")?.focus({ preventScroll: true });
});
byId("result-list").addEventListener("click", (event) => {
  const remove = event.target.closest("[data-remove]");
  if (remove) {
    additions = additions.filter(item => item.id !== remove.dataset.remove);
    if (selected?.id === remove.dataset.remove) selected = visibleItems()[0] || null;
    paint();
    const next = byId("result-list").querySelector("button");
    (next || byId("edit-open")).focus();
    byId("status").textContent = t().removed;
    return;
  }
  const button = event.target.closest("[data-item]");
  if (!button) return;
  selected = checklist().find(
    (item) => String(item.id) === button.dataset.item,
  );
  if (!selected) return;
  byId("result-list")
    .querySelectorAll("[data-item]")
    .forEach((node) =>
      node.setAttribute("aria-pressed", String(node === button)),
    );
  if (mobile.matches) {
    showMobilePane("source");
    byId("source-line-" + selected.line)?.focus({ preventScroll: true });
  }
  markSource(true);
  announceLine(selected);
});
byId("jump").addEventListener("click", () => {
  if (!selected) return;
  byId("source-line-" + selected.line)?.focus({ preventScroll: true });
  markSource(true);
  announceLine(selected);
});
byId("mobile-list").addEventListener("click", () => showMobilePane("list"));
byId("mobile-source").addEventListener("click", () => showMobilePane("source"));
byId("english").addEventListener("click", () => setLanguage("en"));
byId("chinese").addEventListener("click", () => setLanguage("zh"));
document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => byId(button.dataset.close).close());
});
byId("edit-open").addEventListener("click", () => {
  byId("brief-input").value = brief;
  byId("edit-error").textContent = "";
  byId("edit-dialog").showModal();
  byId("brief-input").focus();
});
function stageText(value) {
  byId("brief-input").value = value;
  byId("edit-error").textContent = "";
  byId("brief-input").focus();
}
byId("sample-en").addEventListener("click", () => stageText(samples.en));
byId("sample-zh").addEventListener("click", () => stageText(samples.zh));
byId("clear").addEventListener("click", () => stageText(""));
byId("apply").addEventListener("click", () => {
  const next = byId("brief-input").value;
  try {
    parsed = parseBrief(next);
  } catch (e) {
    if (!(e instanceof RangeError)) throw e;
    byId("edit-error").textContent = t().invalid;
    byId("brief-input").focus();
    return;
  }
  if (next !== brief) additions = [];
  brief = next;
  filter = null;
  selected = checklist()[0] || null;
  mobilePane = "list";
  paint();
  byId("source-lines").scrollTop = 0;
  byId("result-list").scrollTop = 0;
  byId("edit-dialog").close();
  byId("status").textContent = t().found(checklist().length);
});
byId("reading-open").addEventListener("click", () =>
  byId("reading-dialog").showModal(),
);
for (const setting of ["large", "spaced"]) {
  byId(setting).addEventListener("change", (event) =>
    document.body.classList.toggle(setting, event.target.checked),
  );
}
byId("calendar").addEventListener("click", () => {
  if (!confirmed().length) return;
  const file = new Blob([makeCalendar(parsed.items)], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(file);
  const link = element("a");
  link.href = url;
  link.download = "brieflens-due-dates.ics";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  byId("status").textContent = t().exported;
});
paint();
