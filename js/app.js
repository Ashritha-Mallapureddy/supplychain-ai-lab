const LAB = window.LAB;

const state = {
  page: "scenarios",
  scenarioId: "rhine",
  roleId: "logistics",
  termId: "DAP",
  rhineShut: true,
  jobId: "logistics",
  opened: {},
  picked: {},
  quizPick: {},
  quizOpen: {},
  askQ: "",
  askOut: null,
  coach: 0,
  docs: [],
  docError: "",
  buildText: "",
  buildOut: null,
  buildOpen: {},
  ideas: [],
  ideaText: "",
  search: "",
};

const PAGES = [
  ["scenarios", "Scenarios"],
  ["incoterms", "Incoterms"],
  ["jobs", "My job"],
  ["ask", "Ask the Lab"],
  ["build", "Build your own"],
  ["suggest", "Suggest"],
];

const FILLS = ["var(--map0)", "var(--map1)", "var(--map2)", "var(--map3)", "var(--map4)"];

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[ch]));
}

function roleById(id) {
  return LAB.roles.find((role) => role.id === id) || LAB.roles[0];
}

function scenarioById(id) {
  return LAB.scenarios.find((scenario) => scenario.id === id) || LAB.scenarios[0];
}

function shuffle(items, seed) {
  const arr = [...items];
  let h = 2166136261;
  for (const char of seed) h = Math.imul(h ^ char.charCodeAt(0), 16777619);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    h = Math.imul(h ^ (h >>> 16), 2246822519) >>> 0;
    const j = h % (i + 1);
    const swap = arr[i];
    arr[i] = arr[j];
    arr[j] = swap;
  }
  return arr;
}

function wordsOf(value) {
  const stop = new Set("the and for with that this from your what how are was were you not but has have its into about when who why can our their will does did than then them they just only also over under".split(" "));
  return value.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 2 && !stop.has(word));
}

function retrieve(query, docs, limit = 3) {
  const wanted = wordsOf(query);
  if (!wanted.length) return [];
  const found = [];
  for (const doc of docs) {
    const chunks = doc.text.split(/\n{2,}/).map((chunk) => chunk.trim()).filter((chunk) => chunk.length > 40);
    for (const text of (chunks.length ? chunks : [doc.text])) {
      const hay = text.toLowerCase();
      const score = wanted.filter((word) => hay.includes(word)).length;
      if (score) found.push({ source: doc.source, text, score });
    }
  }
  return found.sort((a, b) => b.score - a.score).slice(0, limit);
}

function corpus() {
  const docs = [];
  for (const scenario of LAB.scenarios) {
    docs.push({
      source: scenario.title,
      text: [scenario.news.headline, ...scenario.news.summary, scenario.practice].join("\n\n"),
    });
  }
  for (const term of LAB.incoterms) {
    docs.push({
      source: `Incoterms ${term.id}`,
      text: [term.name, term.risk, term.cost, term.rhineOpen, term.rhineShut].join("\n\n"),
    });
  }
  for (const item of LAB.glossary) docs.push({ source: item.term, text: item.def });
  for (const doc of state.docs) docs.push({ source: doc.name, text: doc.text });
  return docs;
}

function loadStore() {
  try {
    state.docs = JSON.parse(localStorage.getItem("sc-lab-docs-v1") || "[]");
    state.ideas = JSON.parse(localStorage.getItem("sc-lab-ideas-v1") || "[]");
    document.documentElement.dataset.theme = localStorage.getItem("sc-lab-theme") === "dark" ? "dark" : "light";
  } catch {
    state.docs = [];
    state.ideas = [];
  }
}

function saveDocs() {
  localStorage.setItem("sc-lab-docs-v1", JSON.stringify(state.docs));
}

function docCount() {
  return state.docs.reduce((sum, doc) => sum + doc.text.length, 0);
}

function mapSvg(states, places) {
  const paths = window.STATES.map((statePath) => {
    const level = Math.max(0, Math.min(4, states[statePath.id] || 0));
    return `<path d="${statePath.d}" fill="${FILLS[level]}" stroke="var(--card)" stroke-width="1.2"><title>${esc(statePath.name)}</title></path>`;
  }).join("");
  const dots = places.map((place) => `
    <g>
      <circle cx="${place.x}" cy="${place.y}" r="4.5" fill="var(--ink)"></circle>
      <text x="${place.x + place.dx}" y="${place.y + place.dy}">${esc(place.name)}</text>
    </g>`).join("");
  return `<svg viewBox="-30 -8 590 680" role="img" aria-label="Map of Germany. Colour is a teaching scale, not an official map.">${paths}${dots}</svg>
    <div class="legend" aria-hidden="true">
      ${FILLS.map((fill) => `<span class="swatch" style="background:${fill}"></span>`).join("")}
      <span>Quiet to the centre of the event. Illustrative only.</span>
    </div>`;
}

function verdictTag(verdict) {
  const label = verdict === "best" ? "Best move" : verdict === "partial" ? "Only helpful" : "Wrong";
  return `<span class="tag ${verdict}">${label}</span>`;
}

function chainHtml(scenario) {
  const seats = scenario.decisions.map((decision) => {
    const picked = state.picked[decision.id];
    const option = decision.options.find((item) => item.id === picked);
    return { decision, option };
  });
  const broken = seats.find((seat) => seat.option && seat.option.verdict !== "best");
  const held = seats.every((seat) => seat.option && seat.option.verdict === "best");
  const body = seats.map((seat) => {
    const name = roleById(seat.decision.roleId).title;
    const status = !seat.option ? "Not chosen" : seat.option.verdict === "best" ? "Holds" : "Breaks the chain";
    return `<div class="step"><strong>${esc(name)}</strong><div class="small muted">${status}</div></div>`;
  }).join("");
  const note = held
    ? `<div class="good">Every written seat held. One different choice on any seat would still break the morning.</div>`
    : broken
      ? `<div class="bad"><strong>${esc(roleById(broken.decision.roleId).title)}</strong> broke the chain. ${esc(broken.option.because)}</div>`
      : `<div class="warn">This chain is only the three written seats in this browser. It is not a live class roster. One seat that is not the best move turns the morning red.</div>`;
  return `<section class="card pad"><h3>The chain</h3><p class="small muted">A supply chain fails at the first weak decision, even if the other seats are careful.</p>${body}${note}</section>`;
}

function optionsHtml(decision) {
  const opened = state.opened[decision.id] || {};
  const items = shuffle(decision.options, decision.id).map((option) => {
    const isOpen = opened[option.id];
    return `<article class="option">
      <button class="choice ${isOpen ? "open" : ""}" type="button" data-act="open-option" data-id="${esc(decision.id)}" data-extra="${esc(option.id)}">
        <span class="tag">${esc(option.perspective)}</span>
        ${esc(option.text)}
      </button>
      ${isOpen ? `<div class="why">${verdictTag(option.verdict)}<p><strong>Why it tempts.</strong> ${esc(option.tempts)}</p><p>${esc(option.because)}</p></div>` : ""}
    </article>`;
  }).join("");
  const remaining = decision.options.find((option) => !opened[option.id]);
  const done = !remaining;
  return `<div class="stack">${items}</div>
    <div class="row" style="margin-top:10px">
      ${remaining ? `<button class="ghost" type="button" data-act="open-option" data-id="${esc(decision.id)}" data-extra="${esc(remaining.id)}">Next unopened</button>` : ""}
    </div>
    ${done ? `<p class="small muted">You have opened all five. The best move is one combination of constraints, not the longest sentence and not the one that mentions a model.</p>` : ""}`;
}

function playbookHtml(playbook) {
  return `<section class="card pad">
    <h3>How to use an LLM and generative AI in this seat</h3>
    <ol>${playbook.order.map((step) => `<li>${esc(step)}</li>`).join("")}</ol>
    <p><span class="tag">LLM reads</span> ${esc(playbook.read)}</p>
    <p><span class="tag">GenAI writes</span> ${esc(playbook.create)}</p>
    <p><span class="tag">You decide</span> ${esc(playbook.decide)}</p>
    <div class="stack" style="margin-top:10px">
      ${playbook.prompts.map((prompt) => `<button class="choice" type="button" data-act="copy" data-id="${esc(prompt)}">Copy prompt: ${esc(prompt)}</button>`).join("")}
    </div>
    <p class="small" style="margin-top:10px"><strong>Lesson.</strong> ${esc(playbook.lesson)}</p>
  </section>`;
}

function quizHtml(scenario) {
  const blocks = scenario.quiz.map((question, index) => {
    const picked = state.quizPick[question.id];
    const open = state.quizOpen[question.id];
    const choices = shuffle(question.choices, question.id).map((choice) => {
      const mark = open ? (choice.correct ? "best" : picked === choice.id ? "wrong" : "") : "";
      return `<button class="ghost ${mark}" type="button" data-act="quiz-pick" data-id="${esc(question.id)}" data-extra="${esc(choice.id)}">${esc(choice.text)}</button>`;
    }).join("");
    return `<article class="quiz pad">
      <h3>${index + 1}. ${esc(question.prompt)}</h3>
      <div>${choices}</div>
      ${picked && !open ? `<div class="row" style="margin-top:8px"><button class="solid" type="button" data-act="quiz-check" data-id="${esc(question.id)}">Check</button></div>` : ""}
      ${open ? `<p class="small" style="margin-top:8px">${esc(question.why)}</p>` : ""}
    </article>`;
  }).join("");
  const checked = scenario.quiz.filter((question) => state.quizOpen[question.id]);
  const score = checked.filter((question) => {
    const choice = question.choices.find((item) => item.id === state.quizPick[question.id]);
    return choice && choice.correct;
  }).length;
  const summary = checked.length ? `<p class="small"><strong>${score} of ${checked.length}</strong> checked answers match the sources. This is practice, not a grade.</p>` : "";
  return `<section class="stack"><h2>Five checks</h2>${summary}${blocks}</section>`;
}

function renderScenarios() {
  const query = state.search.trim().toLowerCase();
  const list = LAB.scenarios.filter((scenario) => !query || `${scenario.title} ${scenario.kicker} ${scenario.when}`.toLowerCase().includes(query));
  if (!list.length) return `<div class="banner">Nothing matches “${esc(state.search)}”.</div>`;
  return `<div class="banner">In class, open Rhine low water and walk one decision. The other four scenarios are for later. Real events are linked. Practice firms, clauses and amounts are invented.</div>
    <div class="grid cards">${list.map((scenario) => `<a class="card" href="#scenarios/${esc(scenario.id)}">
      <div class="kicker">${esc(scenario.kicker)}</div>
      <h2>${esc(scenario.title)}</h2>
      <p class="muted small">${esc(scenario.when)}</p>
      <p style="margin-top:8px">${esc(scenario.news.headline)}</p>
    </a>`).join("")}</div>`;
}

function renderScenario(id) {
  const scenario = scenarioById(id);
  state.scenarioId = scenario.id;
  const decision = scenario.decisions.find((item) => item.roleId === state.roleId);
  const role = roleById(state.roleId);
  const seats = scenario.decisions.map((item) => {
    const on = item.roleId === state.roleId ? " on" : "";
    return `<button class="chip seat${on}" type="button" data-act="role" data-id="${esc(item.roleId)}">${esc(roleById(item.roleId).title)}</button>`;
  }).join("");
  const history = scenario.history ? `<section class="cols2">
    <article class="card pad"><h3>${esc(scenario.history.leftTitle)}</h3><ul>${scenario.history.left.map((line) => `<li>${esc(line)}</li>`).join("")}</ul></article>
    <article class="card pad"><h3>${esc(scenario.history.rightTitle)}</h3><ul>${scenario.history.right.map((line) => `<li>${esc(line)}</li>`).join("")}</ul></article>
  </section>` : "";
  const decisionBlock = decision ? `<section class="stack">
      <h2>What would you do?</h2>
      <p>${esc(decision.prompt)}</p>
      <div class="warn small">${esc(decision.detail)}</div>
      ${optionsHtml(decision)}
      ${playbookHtml(decision.playbook)}
    </section>` : `<section class="card pad">
      <h2>${esc(role.title)} on this morning</h2>
      <p>${esc(role.watches)} ${esc(role.lesson)}</p>
      <p class="small muted">This seat does not have its own five options. The three written seats are below. Open one, or use Build your own and name this role.</p>
    </section>`;
  return `<p class="small"><a href="#scenarios">All scenarios</a></p>
    <div class="split">
      <section class="map-card card">${mapSvg(scenario.states, scenario.places)}<p class="small muted">${esc(scenario.mapNote)}</p></section>
      <article class="card pad">
        <div class="kicker">${esc(scenario.when)}</div>
        <h2>${esc(scenario.news.headline)}</h2>
        ${scenario.news.summary.map((para) => `<p style="margin-top:10px">${esc(para)}</p>`).join("")}
        <ul class="sources">${scenario.news.links.map((link) => `<li><a href="${esc(link.href)}" target="_blank" rel="noreferrer">${esc(link.label)}</a></li>`).join("")}</ul>
      </article>
    </div>
    ${history}
    <section class="cols3">
      ${[["What happened", scenario.happened], ["What an LLM does", scenario.llm], ["What generative AI does", scenario.genai]].map(([title, lines]) => `<article class="card pad"><h3>${title}</h3><ul>${lines.map((line) => `<li>${esc(line)}</li>`).join("")}</ul></article>`).join("")}
    </section>
    <article class="card pad"><h3>What people still decide</h3><ul>${scenario.people.map((line) => `<li>${esc(line)}</li>`).join("")}</ul></article>
    <section class="cols2">
      <article class="card pad"><h3>The old round table</h3>${scenario.traditional.map((step) => `<div class="step"><span class="tag">${esc(step.tag)}</span><strong>${esc(step.title)}</strong><div class="small muted">${esc(step.note)}</div></div>`).join("")}</article>
      <article class="card pad"><h3>The same morning with a model</h3>${scenario.withAi.map((step) => `<div class="step"><span class="tag">${esc(step.tag)}</span><strong>${esc(step.title)}</strong><div class="small muted">${esc(step.note)}</div></div>`).join("")}<p class="small muted">The minutes are illustrative. They are not a measured study.</p></article>
    </section>
    <section class="card pad">
      <h3>Your seat</h3>
      <label class="small" for="role">Role</label>
      <select id="role">${LAB.roles.map((item) => `<option value="${esc(item.id)}" ${item.id === state.roleId ? "selected" : ""}>${esc(item.title)} · ${esc(item.stream)}</option>`).join("")}</select>
      <p style="margin-top:8px"><strong>${esc(role.title)}.</strong> ${esc(role.youDecide)}</p>
      <p class="small muted">${esc(role.never)}</p>
      <div class="row" style="margin-top:10px">${seats}</div>
    </section>
    ${chainHtml(scenario)}
    ${decisionBlock}
    ${quizHtml(scenario)}
    <p class="small muted">${esc(scenario.practice)}</p>
    <section class="card pad"><h3>Words on this page</h3>${LAB.glossary.map((item) => `<p class="small" style="margin-top:8px"><strong>${esc(item.term)}.</strong> ${esc(item.def)}</p>`).join("")}</section>`;
}

function renderIncoterms() {
  const term = LAB.incoterms.find((item) => item.id === state.termId) || LAB.incoterms[0];
  const lane = LAB.lane.map((label, index) => `<div class="${index === term.riskAt ? "here" : ""}">${esc(label)}${index === term.riskAt ? " · risk passes here" : ""}</div>`).join("");
  return `<div class="banner">Incoterms 2020 decide who pays for a leg and when risk passes. They do not set the price, the penalty or force majeure. This is learning material, not legal advice. Inside the EU, duty is often not the interesting part. The named place still is.</div>
    <div class="row">${LAB.incoterms.map((item) => `<button class="chip ${item.id === term.id ? "on" : ""}" type="button" data-act="term" data-id="${esc(item.id)}">${esc(item.id)}</button>`).join("")}</div>
    <div class="split" style="margin-top:14px">
      <article class="card pad"><h2>${esc(term.id)} · ${esc(term.name)}</h2><p class="small muted">${esc(term.mode)}</p>
        <p style="margin-top:8px">${esc(term.risk)}</p>
        <p style="margin-top:8px">${esc(term.cost)}</p>
        <p style="margin-top:8px"><strong>Seller.</strong> ${esc(term.sellerDoes)}</p>
        <p><strong>Buyer.</strong> ${esc(term.buyerDoes)}</p>
      </article>
      <article class="card pad"><h3>Ludwigshafen toward Duisburg</h3><div class="lane">${lane}</div></article>
    </div>
    <article class="card pad">
      <div class="row">
        <h3>What if the Rhine is closed at Kaub?</h3>
        <button class="solid" type="button" data-act="rhine-toggle" aria-pressed="${state.rhineShut}">${state.rhineShut ? "Rhine closed" : "Rhine open"}</button>
      </div>
      <p style="margin-top:8px">${esc(state.rhineShut ? term.rhineShut : term.rhineOpen)}</p>
    </article>`;
}

function renderJobs() {
  const query = state.search.trim().toLowerCase();
  const roles = LAB.roles.filter((role) => !query || `${role.title} ${role.stream}`.toLowerCase().includes(query));
  const role = roleById(state.jobId);
  return `<div class="banner">Sixteen seats. Pick the one you might actually do. The day on the right is a way to use a language model and a writing model. It is not a claim that a named company already works like this.</div>
    <div class="split">
      <div class="row">${roles.map((item) => `<button class="chip ${item.id === role.id ? "on" : ""}" type="button" data-act="job" data-id="${esc(item.id)}">${esc(item.title)}</button>`).join("") || `<p>No role matches.</p>`}</div>
      <article class="card pad">
        <div class="kicker">${esc(role.stream)}</div>
        <h2>${esc(role.title)}</h2>
        <p>${esc(role.watches)}</p>
        <div class="cols2" style="margin-top:12px">
          <div><h3>Without a model</h3><ul>${role.without.map((line) => `<li>${esc(line)}</li>`).join("")}</ul></div>
          <div><h3>With a model</h3><ul>${role.with.map((line) => `<li>${esc(line)}</li>`).join("")}</ul></div>
        </div>
        <p style="margin-top:8px"><span class="tag">LLM reads</span> ${esc(role.askLlm)}</p>
        <p><span class="tag">GenAI writes</span> ${esc(role.askGen)}</p>
        <p><span class="tag">You decide</span> ${esc(role.youDecide)}</p>
        <p class="small muted">${esc(role.never)}</p>
        ${role.prompts.map((prompt) => `<button class="choice" type="button" data-act="copy" data-id="${esc(prompt)}">Copy: ${esc(prompt)}</button>`).join("")}
        <p style="margin-top:8px"><strong>Lesson.</strong> ${esc(role.lesson)}</p>
      </article>
    </div>`;
}

function docsHtml() {
  const left = 30000 - docCount();
  const list = state.docs.length ? state.docs.map((doc) => `<div class="row"><span>${esc(doc.name)} · ${doc.text.length} characters</span><button class="ghost" type="button" data-act="doc-remove" data-id="${esc(doc.id)}">Remove</button></div>`).join("") : `<p class="small muted">No documents yet. A pasted policy or a class note stays in this browser only.</p>`;
  return `<section class="card pad">
    <h3>Add your documents</h3>
    <p class="small muted">Text, Markdown or CSV. About ${left.toLocaleString("en-GB")} characters left. Do not paste a confidential contract, a wage file or a real bank account. Files are not sent to a server. This page searches them. It does not call a live model.</p>
    <div class="row" style="margin-top:8px">
      <button class="ghost" type="button" data-act="pick-file">Add a file</button>
    </div>
    <input id="doc-name" type="text" placeholder="Name, for example Security note" style="margin-top:8px">
    <textarea id="doc-paste" placeholder="Or paste the text here"></textarea>
    <button class="solid" type="button" data-act="doc-paste">Add this text</button>
    <p class="error">${esc(state.docError)}</p>
    <div class="stack" style="margin-top:8px">${list}</div>
  </section>`;
}

function renderAsk() {
  const starters = LAB.starters.map((item) => `<button class="chip" type="button" data-act="ask-starter" data-id="${esc(item.key)}">${esc(item.q)}</button>`).join("");
  let out = "";
  if (state.askOut) {
    const passages = state.askOut.passages.map((passage) => `<article class="step"><span class="tag">${esc(passage.source)}</span><p class="small">${esc(passage.text)}</p></article>`).join("") || `<p class="small">No passage matched. Try a word from the news cards, such as Kaub, CIF or exemption.</p>`;
    const written = state.askOut.hit ? `<div class="good"><strong>Written answer, prepared for this page.</strong><p>${esc(state.askOut.hit.answer)}</p><p class="small">Source: ${esc(state.askOut.hit.source)}</p><p><strong>A question back.</strong> ${esc(state.askOut.hit.follow)}</p></div>` : `<div class="warn">There is no prepared answer for that wording. The passages below are the retrieval step. A company model would read them and then write. This page stops after retrieval unless the question is one of the starters.</div>`;
    out = `${written}<h3 style="margin-top:12px">Retrieved passages</h3>${passages}`;
  }
  return `<div class="banner">Ask about the scenarios, Incoterms or the documents you added. The search is keyword retrieval in this browser. Answers with a green box were written ahead of time. This is not a live language model, and it should not be described as one.</div>
    <div class="row">${starters}</div>
    <div class="row" style="margin-top:12px">
      <input id="ask-q" type="text" placeholder="Ask in your own words" value="${esc(state.askQ)}">
      <button class="solid" type="button" data-act="ask-run">Ask</button>
      <button class="ghost" type="button" data-act="ask-coach">Coach me</button>
    </div>
    <div class="stack" style="margin-top:12px">${out}</div>
    ${docsHtml()}`;
}

function renderBuild() {
  const chips = LAB.templates.map((item) => `<button class="chip" type="button" data-act="build-chip" data-id="${esc(item.id)}">${esc(item.title)}</button>`).join("");
  let out = "";
  if (state.buildOut) {
    const item = state.buildOut;
    const options = shuffle(item.options, item.id + state.buildText).map((option) => {
      const open = (state.buildOpen[item.id] || {})[option.id];
      return `<article class="option"><button class="choice" type="button" data-act="build-open" data-id="${esc(item.id)}" data-extra="${esc(option.id)}"><span class="tag">${esc(option.perspective)}</span>${esc(option.text)}</button>${open ? `<div class="why">${verdictTag(option.verdict)}<p>${esc(option.because)}</p></div>` : ""}</article>`;
    }).join("");
    const passages = item.passages.map((passage) => `<p class="small"><span class="tag">${esc(passage.source)}</span> ${esc(passage.text.slice(0, 280))}</p>`).join("");
    out = `<article class="card pad"><div class="kicker">Practice case, not a real report and not a live model</div><h2>${esc(item.title)}</h2>
      <p>${esc(item.happened)}</p>
      ${mapSvg(item.states, item.places)}
      <p class="small muted">${esc(item.mapNote)}</p>
      <div class="cols3" style="margin-top:10px">
        <div><h3>LLM</h3><p class="small">${esc(item.llm)}</p></div>
        <div><h3>GenAI</h3><p class="small">${esc(item.genai)}</p></div>
        <div><h3>You</h3><p class="small">${esc(item.decide)}</p></div>
      </div>
      ${passages ? `<h3>Passages that matched your text</h3>${passages}` : ""}
      <div class="stack" style="margin-top:10px">${options}</div>
      <p class="warn small" style="margin-top:10px"><strong>Twist.</strong> ${esc(item.twist)}</p>
    </article>`;
  }
  return `<div class="banner">Describe a situation, or start from one of the six ideas. The page fills a practice case from a template and from any document you added. It labels the result as practice.</div>
    <div class="row">${chips}</div>
    <label class="small" for="build-role">Your role</label>
    <select id="build-role">${LAB.roles.map((role) => `<option value="${esc(role.id)}" ${role.id === state.roleId ? "selected" : ""}>${esc(role.title)}</option>`).join("")}</select>
    <textarea id="build-text" placeholder="A supplier in Baden-Württemberg misses a shipment...">${esc(state.buildText)}</textarea>
    <button class="solid" type="button" data-act="build-run">Build the practice case</button>
    <div class="stack" style="margin-top:12px">${out}</div>
    ${docsHtml()}`;
}

function renderSuggest() {
  const chips = LAB.chips.map((chip) => `<button class="chip" type="button" data-act="idea-chip" data-id="${esc(chip)}">${esc(chip)}</button>`).join("");
  const wall = state.ideas.length ? state.ideas.map((idea) => `<article class="card pad"><p>${esc(idea.text)}</p><p class="small muted">${esc(idea.at)}</p><button class="ghost" type="button" data-act="idea-remove" data-id="${esc(idea.id)}">Remove</button></article>`).join("") : `<p class="muted">No ideas saved in this browser yet.</p>`;
  return `<div class="banner">Suggest a scenario the class could add later. Ideas stay in this browser. Do not include a classmate's name, a customer name or anything confidential. There is no shared wall on this public page.</div>
    <div class="row">${chips}</div>
    <textarea id="idea-text" placeholder="A heatwave closes the Elbe locks...">${esc(state.ideaText)}</textarea>
    <button class="solid" type="button" data-act="idea-add">Save on this browser</button>
    <div class="stack" style="margin-top:12px">${wall}</div>`;
}

function render() {
  const titles = {
    scenarios: ["Scenarios", "Five real German disruptions"],
    incoterms: ["Incoterms", "Who carries the Rhine"],
    jobs: ["My job", "What you would ask a model to do"],
    ask: ["Ask the Lab", "Retrieval first, then a prepared answer"],
    build: ["Build your own", "A practice case from a template"],
    suggest: ["Suggest", "A scenario to add later"],
  };
  let page = state.page;
  let heading = titles[page] || titles.scenarios;
  let html = "";
  if (page === "scenarios" && location.hash.split("/")[1]) {
    heading = [scenarioById(state.scenarioId).title, "News, the model, and your seat"];
    html = renderScenario(location.hash.split("/")[1]);
  } else if (page === "scenarios") html = renderScenarios();
  else if (page === "incoterms") html = renderIncoterms();
  else if (page === "jobs") html = renderJobs();
  else if (page === "ask") html = renderAsk();
  else if (page === "build") html = renderBuild();
  else if (page === "suggest") html = renderSuggest();
  else html = renderScenarios();

  document.getElementById("eyebrow").textContent = heading[1];
  document.getElementById("title").textContent = heading[0];
  document.getElementById("view").innerHTML = html;
  document.querySelectorAll(".nav a").forEach((link) => {
    link.classList.toggle("active", link.dataset.page === page);
  });
  const theme = document.getElementById("theme");
  theme.textContent = document.documentElement.dataset.theme === "dark" ? "Light" : "Dark";
  const search = document.getElementById("search");
  if (document.activeElement !== search) search.value = state.search;
}

function readHash() {
  const raw = (location.hash || "#scenarios").slice(1);
  const [page, id] = raw.split("/");
  state.page = PAGES.some(([key]) => key === page) ? page : "scenarios";
  if (id) state.scenarioId = id;
}

function addDoc(name, text) {
  const clean = text.trim();
  if (!clean) {
    state.docError = "That file or note was empty.";
    return;
  }
  if (docCount() + clean.length > 30000) {
    state.docError = "The page holds 30,000 characters of documents. Remove one first.";
    return;
  }
  state.docs.push({ id: `${Date.now()}`, name: name || "Pasted note", text: clean });
  state.docError = "";
  saveDocs();
}

async function onFiles(files) {
  for (const file of files) {
    const ok = /\.(txt|md|csv|json)$/i.test(file.name) || file.type.startsWith("text/");
    if (!ok) {
      state.docError = "This page reads .txt, .md, .csv and pasted text. A scanned PDF needs to be pasted as text.";
      continue;
    }
    if (file.size > 400000) {
      state.docError = `${file.name} is too large.`;
      continue;
    }
    addDoc(file.name, await file.text());
  }
  render();
}

function runAsk(query) {
  state.askQ = query;
  const q = query.toLowerCase();
  const hit = LAB.starters.find((item) => item.q.toLowerCase() === q || q.includes(item.key));
  state.askOut = { hit, passages: retrieve(query, corpus(), 3) };
}

function runBuild() {
  const text = `${state.buildText} ${state.roleId}`.toLowerCase();
  let best = LAB.templates[LAB.templates.length - 1];
  let score = 0;
  for (const item of LAB.templates) {
    const next = item.keys.reduce((sum, key) => sum + (text.includes(key) ? 1 : 0), 0);
    if (next > score) {
      score = next;
      best = item;
    }
  }
  const role = roleById(state.roleId);
  state.buildOut = {
    ...best,
    decide: `${best.decide} As ${role.title}, you still decide: ${role.youDecide}`,
    passages: retrieve(state.buildText || best.title, corpus(), 2),
  };
  state.buildOpen[best.id] = {};
}

document.getElementById("nav-links").innerHTML = PAGES.map(([id, label]) => `<a href="#${id}" data-page="${id}">${label}</a>`).join("");

document.body.addEventListener("click", async (event) => {
  const el = event.target.closest("[data-act]");
  if (!el) return;
  const act = el.dataset.act;
  const id = el.dataset.id || "";
  const extra = el.dataset.extra || "";
  if (act === "role") state.roleId = id;
  if (act === "open-option") {
    state.opened[id] = state.opened[id] || {};
    state.opened[id][extra] = true;
    state.picked[id] = extra;
  }
  if (act === "quiz-pick") state.quizPick[id] = extra;
  if (act === "quiz-check") state.quizOpen[id] = true;
  if (act === "term") state.termId = id;
  if (act === "rhine-toggle") state.rhineShut = !state.rhineShut;
  if (act === "job") state.jobId = id;
  if (act === "ask-starter") {
    const starter = LAB.starters.find((item) => item.key === id);
    runAsk(starter.q);
  }
  if (act === "ask-run") runAsk(document.getElementById("ask-q").value.trim());
  if (act === "ask-coach") {
    const starter = LAB.starters[state.coach % LAB.starters.length];
    state.coach += 1;
    state.askQ = starter.q;
    state.askOut = null;
  }
  if (act === "pick-file") {
    document.getElementById("file").click();
    return;
  }
  if (act === "doc-paste") addDoc(document.getElementById("doc-name").value.trim(), document.getElementById("doc-paste").value);
  if (act === "doc-remove") {
    state.docs = state.docs.filter((doc) => doc.id !== id);
    saveDocs();
  }
  if (act === "build-chip") {
    const template = LAB.templates.find((item) => item.id === id);
    state.buildText = template.prompt;
  }
  if (act === "build-run") {
    state.buildText = document.getElementById("build-text").value;
    state.roleId = document.getElementById("build-role").value;
    runBuild();
  }
  if (act === "build-open") {
    state.buildOpen[id] = state.buildOpen[id] || {};
    state.buildOpen[id][extra] = true;
  }
  if (act === "idea-chip") state.ideaText = id;
  if (act === "idea-add") {
    const text = document.getElementById("idea-text").value.trim();
    if (text) {
      state.ideas.unshift({ id: `${Date.now()}`, text, at: new Date().toLocaleString("en-GB") });
      state.ideaText = "";
      localStorage.setItem("sc-lab-ideas-v1", JSON.stringify(state.ideas));
    }
  }
  if (act === "idea-remove") {
    state.ideas = state.ideas.filter((idea) => idea.id !== id);
    localStorage.setItem("sc-lab-ideas-v1", JSON.stringify(state.ideas));
  }
  if (act === "copy") {
    try { await navigator.clipboard.writeText(id); } catch { /* clipboard can be blocked */ }
  }
  render();
});

document.getElementById("search").addEventListener("input", (event) => {
  state.search = event.target.value;
  const start = event.target.selectionStart;
  render();
  const box = document.getElementById("search");
  box.focus();
  if (start != null) box.setSelectionRange(start, start);
});

document.getElementById("theme").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("sc-lab-theme", next);
  render();
});

document.body.addEventListener("change", (event) => {
  if (event.target.id === "role") {
    state.roleId = event.target.value;
    render();
  }
  if (event.target.id === "file") {
    onFiles([...event.target.files]);
    event.target.value = "";
  }
});

window.addEventListener("hashchange", () => {
  readHash();
  render();
});

loadStore();
readHash();
render();
