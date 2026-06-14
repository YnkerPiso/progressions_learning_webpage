
const QUESTIONS = window.PROGRESSION_QUESTIONS || [];
const FORMULAS = window.PROGRESSION_FORMULAS || [];

const $ = (id) => document.getElementById(id);
const norm = (value) => String(value || '')
  .toLowerCase()
  .replace(/\s+/g, '')
  .replaceAll('−', '-')
  .replaceAll('·', '*')
  .replaceAll('ₙ', 'n')
  .replaceAll('₁', '1')
  .replaceAll('₂', '2')
  .replaceAll('ₖ', 'k')
  .replaceAll('ⁿ', 'n')
  .replaceAll('⁻', '-')
  .replaceAll('¹', '1')
  .replaceAll('²', '2')
  .replaceAll('³', '3');

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('progressionLabTheme', theme);
  $('themeBtn').textContent = theme === 'dark' ? '☀️ Light' : '🌙 Dark';
}
setTheme(localStorage.getItem('progressionLabTheme') || 'light');
$('themeBtn').addEventListener('click', () => {
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});

$('questionCount').textContent = QUESTIONS.length;
$('formulaCount').textContent = FORMULAS.length;

// Formula library
const topics = [
  ['all', 'Բոլորը'],
  ['arithmetic', 'Թվաբանական'],
  ['geometric', 'Երկրաչափական'],
  ['counting', 'Քանակ/բազմապատիկ']
];
let formulaTopic = 'all';

function renderFormulaFilters() {
  $('formulaFilters').innerHTML = topics.map(([key, label]) =>
    `<button class="pill ${formulaTopic === key ? 'active' : ''}" data-formula-topic="${key}">${label}</button>`
  ).join('');
  document.querySelectorAll('[data-formula-topic]').forEach(btn => {
    btn.addEventListener('click', () => {
      formulaTopic = btn.dataset.formulaTopic;
      renderFormulaFilters();
      renderFormulas();
    });
  });
}

function renderFormulas() {
  const q = norm($('formulaSearch').value);
  const filtered = FORMULAS.filter(f => {
    const topicOk = formulaTopic === 'all' || f.topic === formulaTopic;
    const text = norm([f.title, f.formula, f.comesFrom, f.example, ...(f.meaning || [])].join(' '));
    return topicOk && (!q || text.includes(q));
  });
  $('formulaGrid').innerHTML = filtered.map(f => `
    <article class="formula-card">
      <div>
        <p class="eyebrow">${topicLabel(f.topic)}</p>
        <h3>${escapeHtml(f.title)}</h3>
      </div>
      <div class="formula-main">${escapeHtml(f.formula)}</div>
      <ul>${(f.meaning || []).map(m => `<li>${escapeHtml(m)}</li>`).join('')}</ul>
      <div class="connection"><b>Կապը / որտեղից է գալիս․</b><br>${escapeHtml(f.comesFrom)}</div>
      <p><b>Օրինակ․</b> <span class="formula">${escapeHtml(f.example)}</span></p>
      <button class="ghost-btn small" data-copy-formula="${escapeHtml(f.formula)}">Copy</button>
    </article>
  `).join('');
  document.querySelectorAll('[data-copy-formula]').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copyFormula);
        btn.textContent = 'Copied ✅';
        setTimeout(() => btn.textContent = 'Copy', 900);
      } catch {
        btn.textContent = 'Copy failed';
      }
    });
  });
}
$('formulaSearch').addEventListener('input', renderFormulas);
renderFormulaFilters();
renderFormulas();

function topicLabel(t) {
  return {
    arithmetic: 'Թվաբանական',
    geometric: 'Երկրաչափական',
    counting: 'Քանակ/բազմապատիկ',
    mixed: 'Խառը'
  }[t] || t;
}

// Visual tabs
document.querySelectorAll('[data-visual-tab]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-visual-tab]').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.visual-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    $(`visual-${btn.dataset.visualTab}`).classList.add('active');
  });
});

function fmt(n) {
  if (!Number.isFinite(n)) return '—';
  if (Math.abs(n - Math.round(n)) < 1e-9) return String(Math.round(n));
  return String(Math.round(n * 1000) / 1000);
}

function updateAP() {
  const a1 = Number($('apA1').value);
  const d = Number($('apD').value);
  const n = Number($('apN').value);
  const terms = Array.from({ length: n }, (_, i) => a1 + i * d);
  const an = terms[n - 1];
  const sum = n * (a1 + an) / 2;
  $('apStats').innerHTML = `
    <b>a₁=${a1}, d=${d}, n=${n}</b><br>
    aₙ = a₁ + (n−1)d = <b>${fmt(an)}</b><br>
    Sₙ = n(a₁+aₙ)/2 = <b>${fmt(sum)}</b>
  `;
  $('apSequence').innerHTML = terms.map((t, i) => `<span class="term-chip"><span>${fmt(t)}</span><small>a${i+1}</small></span>`).join('');
  drawNumberLine('apSvg', terms);
}

function updateGP() {
  const b1 = Number($('gpB1').value);
  const q = Number($('gpQ').value);
  const n = Number($('gpN').value);
  const terms = Array.from({ length: n }, (_, i) => b1 * Math.pow(q, i));
  const bn = terms[n - 1];
  const sum = q === 1 ? b1 * n : b1 * (Math.pow(q, n) - 1) / (q - 1);
  $('gpStats').innerHTML = `
    <b>b₁=${b1}, q=${q}, n=${n}</b><br>
    bₙ = b₁·qⁿ⁻¹ = <b>${fmt(bn)}</b><br>
    Sₙ = <b>${fmt(sum)}</b>
  `;
  $('gpSequence').innerHTML = terms.map((t, i) => `<span class="term-chip"><span>${fmt(t)}</span><small>b${i+1}</small></span>`).join('');
  drawBars('gpSvg', terms);
}

function updateMultiples() {
  const step = Number($('mulStep').value);
  let start = Number($('mulStart').value);
  let end = Number($('mulEnd').value);
  if (start > end) [start, end] = [end, start];
  const first = Math.ceil(start / step) * step;
  const last = Math.floor(end / step) * step;
  const terms = first <= last ? Array.from({ length: Math.floor((last - first) / step) + 1 }, (_, i) => first + i * step) : [];
  const n = terms.length;
  const sum = n ? n * (first + last) / 2 : 0;
  $('mulStats').innerHTML = `
    <b>${step}-ի բազմապատիկներ [${start}, ${end}] միջակայքում</b><br>
    առաջինը՝ <b>${n ? first : '—'}</b>, վերջինը՝ <b>${n ? last : '—'}</b><br>
    քանակ՝ <b>${n}</b>, գումար՝ <b>${fmt(sum)}</b>
  `;
  $('mulSequence').innerHTML = terms.slice(0, 18).map(t => `<span class="term-chip">${t}</span>`).join('') + (terms.length > 18 ? '<span class="term-chip">…</span>' : '');
  drawNumberLine('mulSvg', terms.length ? terms : [start, end]);
}

function drawNumberLine(svgId, values) {
  const svg = $(svgId);
  const w = 720, h = 180, pad = 50;
  svg.innerHTML = '';
  if (!values.length) return;
  const min = Math.min(...values), max = Math.max(...values);
  const span = Math.max(1, max - min);
  const x = v => pad + (v - min) / span * (w - 2 * pad);
  svg.insertAdjacentHTML('beforeend', `<line x1="${pad}" y1="94" x2="${w-pad}" y2="94" class="svg-axis"/>`);
  values.forEach((v, i) => {
    const cx = x(v);
    svg.insertAdjacentHTML('beforeend', `
      <circle cx="${cx}" cy="94" r="9" class="svg-dot"/>
      <text x="${cx}" y="126" text-anchor="middle" class="svg-text">${fmt(v)}</text>
      <text x="${cx}" y="72" text-anchor="middle" class="svg-text">${i+1}</text>
    `);
  });
}

function drawBars(svgId, values) {
  const svg = $(svgId);
  const w = 720, h = 250, pad = 36;
  svg.innerHTML = '';
  const maxAbs = Math.max(1, ...values.map(v => Math.abs(v)));
  const zero = h / 2;
  const barW = Math.max(22, (w - 2 * pad) / values.length - 12);
  svg.insertAdjacentHTML('beforeend', `<line x1="${pad}" y1="${zero}" x2="${w-pad}" y2="${zero}" class="svg-axis"/>`);
  values.forEach((v, i) => {
    const x = pad + i * ((w - 2 * pad) / values.length) + 6;
    const bh = Math.abs(v) / maxAbs * 88;
    const y = v >= 0 ? zero - bh : zero;
    svg.insertAdjacentHTML('beforeend', `
      <rect x="${x}" y="${y}" width="${barW}" height="${bh}" rx="8" class="svg-bar"/>
      <text x="${x+barW/2}" y="${v >= 0 ? y-8 : y+bh+20}" text-anchor="middle" class="svg-text">${fmt(v)}</text>
      <text x="${x+barW/2}" y="226" text-anchor="middle" class="svg-text">${i+1}</text>
    `);
  });
}

['apA1','apD','apN'].forEach(id => $(id).addEventListener('input', updateAP));
['gpB1','gpQ','gpN'].forEach(id => $(id).addEventListener('input', updateGP));
['mulStep','mulStart','mulEnd'].forEach(id => $(id).addEventListener('input', updateMultiples));
updateAP();
updateGP();
updateMultiples();

// Games and stats
const defaultStats = { formulaCorrect: 0, formulaWrong: 0, identifyCorrect: 0, identifyWrong: 0, practiceCorrect: 0, practiceWrong: 0, streak: 0 };
let stats = JSON.parse(localStorage.getItem('progressionLabStats') || JSON.stringify(defaultStats));
function saveStats() {
  localStorage.setItem('progressionLabStats', JSON.stringify(stats));
  renderStats();
}
function renderStats() {
  const totalFormula = stats.formulaCorrect + stats.formulaWrong;
  const totalIdentify = stats.identifyCorrect + stats.identifyWrong;
  const totalPractice = stats.practiceCorrect + stats.practiceWrong;
  const acc = (c, t) => t ? Math.round(c / t * 100) + '%' : '—';
  $('gameStats').innerHTML = `
    <div><span>Formula game</span><b>${stats.formulaCorrect}/${totalFormula} (${acc(stats.formulaCorrect,totalFormula)})</b></div>
    <div><span>Identify game</span><b>${stats.identifyCorrect}/${totalIdentify} (${acc(stats.identifyCorrect,totalIdentify)})</b></div>
    <div><span>CSV practice</span><b>${stats.practiceCorrect}/${totalPractice} (${acc(stats.practiceCorrect,totalPractice)})</b></div>
    <div><span>Streak</span><b>${stats.streak}</b></div>
  `;
  $('practiceStats').innerHTML = `
    <b>Practice stats</b><br>
    Ճիշտ՝ ${stats.practiceCorrect}<br>
    Սխալ՝ ${stats.practiceWrong}<br>
    Streak՝ ${stats.streak}
  `;
}
$('resetStatsBtn').addEventListener('click', () => {
  stats = {...defaultStats};
  saveStats();
});
renderStats();

let formulaDeck = [];
let formulaCurrent = null;
let formulaSide = 'left';

function newFormulaGame() {
  formulaDeck = [...FORMULAS].sort(() => Math.random() - 0.5);
  nextFormula();
}
function nextFormula() {
  if (!formulaDeck.length) formulaDeck = [...FORMULAS].sort(() => Math.random() - 0.5);
  formulaCurrent = formulaDeck.pop();
  formulaSide = Math.random() > 0.5 ? 'left' : 'right';
  const shown = formulaSide === 'left' ? formulaCurrent.left : formulaCurrent.right;
  $('formulaCard').innerHTML = `
    <div>
      <div style="font-size:15px;color:var(--muted);font-family:Inter,system-ui;">${escapeHtml(formulaCurrent.title)}</div>
      ${escapeHtml(shown)}
      <div style="font-size:15px;color:var(--muted);font-family:Inter,system-ui;margin-top:8px;">Գրիր մյուս կողմը</div>
    </div>
  `;
  $('formulaAnswer').value = '';
  $('formulaFeedback').textContent = '';
  $('formulaFeedback').className = 'feedback';
}
function checkFormula() {
  if (!formulaCurrent) return;
  const expected = formulaSide === 'left' ? formulaCurrent.right : formulaCurrent.left;
  const ok = norm($('formulaAnswer').value) === norm(expected);
  $('formulaFeedback').className = `feedback ${ok ? 'good' : 'bad'}`;
  $('formulaFeedback').innerHTML = ok ? 'Ճիշտ ✅' : `Սխալ ❌ Ճիշտը՝ <span class="formula">${escapeHtml(expected)}</span>`;
  if (ok) { stats.formulaCorrect++; stats.streak++; } else { stats.formulaWrong++; stats.streak = 0; }
  saveStats();
}
$('newFormulaGameBtn').addEventListener('click', newFormulaGame);
$('nextFormulaBtn').addEventListener('click', nextFormula);
$('checkFormulaBtn').addEventListener('click', checkFormula);
$('showFormulaBtn').addEventListener('click', () => {
  if (!formulaCurrent) return;
  const expected = formulaSide === 'left' ? formulaCurrent.right : formulaCurrent.left;
  $('formulaFeedback').className = 'feedback';
  $('formulaFeedback').innerHTML = `Պատասխան՝ <span class="formula">${escapeHtml(expected)}</span><br>${escapeHtml(formulaCurrent.comesFrom)}`;
});
newFormulaGame();

// Identify game
const identifyExamples = [
  { type: 'arithmetic', seq: [2,5,8,11,14], why: 'ամեն անգամ +3' },
  { type: 'arithmetic', seq: [-4,-3.5,-3,-2.5], why: 'ամեն անգամ +0.5' },
  { type: 'arithmetic', seq: [20,17,14,11,8], why: 'ամեն անգամ −3' },
  { type: 'geometric', seq: [3,6,12,24,48], why: 'ամեն անգամ ×2' },
  { type: 'geometric', seq: [81,27,9,3,1], why: 'ամեն անգամ ×1/3' },
  { type: 'geometric', seq: [-1,1,-1,1,-1], why: 'ամեն անգամ ×(−1)' },
  { type: 'none', seq: [1,2,4,7,11], why: 'տարբերություններն էլ, հարաբերություններն էլ հաստատուն չեն' },
  { type: 'none', seq: [2,6,12,20,30], why: 'տարբերությունները 4,6,8,10 են, հաստատուն չեն' }
];
let identifyCurrent = null;
function newIdentify() {
  identifyCurrent = identifyExamples[Math.floor(Math.random()*identifyExamples.length)];
  $('identifySequence').textContent = identifyCurrent.seq.join(', ');
  $('identifyFeedback').className = 'feedback';
  $('identifyFeedback').textContent = '';
}
document.querySelectorAll('[data-identify]').forEach(btn => {
  btn.addEventListener('click', () => {
    const ok = btn.dataset.identify === identifyCurrent.type;
    $('identifyFeedback').className = `feedback ${ok ? 'good' : 'bad'}`;
    $('identifyFeedback').textContent = ok ? `Ճիշտ ✅ ${identifyCurrent.why}` : `Սխալ ❌ Սա ${typeHuman(identifyCurrent.type)} է, որովհետև ${identifyCurrent.why}`;
    if (ok) { stats.identifyCorrect++; stats.streak++; } else { stats.identifyWrong++; stats.streak = 0; }
    saveStats();
  });
});
$('newIdentifyBtn').addEventListener('click', newIdentify);
function typeHuman(t) {
  return t === 'arithmetic' ? 'թվաբանական' : t === 'geometric' ? 'երկրաչափական' : 'ոչ պրոգրեսիա';
}
newIdentify();

// Practice
let practiceList = [];
let currentIndex = 0;
let selectedOption = null;

function initPracticeGroups() {
  const groups = [...new Set(QUESTIONS.map(q => q.groupId))];
  $('practiceGroup').insertAdjacentHTML('beforeend', groups.map(g => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join(''));
}
function filterPractice() {
  const search = norm($('practiceSearch').value);
  const topic = $('practiceTopic').value;
  const group = $('practiceGroup').value;
  practiceList = QUESTIONS.filter(q => {
    const topicOk = topic === 'all' || q.topic === topic;
    const groupOk = group === 'all' || q.groupId === group;
    const text = norm(q.id + ' ' + q.groupId + ' ' + q.question + ' ' + q.correctText);
    return topicOk && groupOk && (!search || text.includes(search));
  });
  if (!practiceList.length) {
    $('questionMeta').textContent = 'Հարց չգտնվեց';
    $('questionText').textContent = '';
    $('answerOptions').innerHTML = '';
    return;
  }
  currentIndex = 0;
  renderQuestion();
}
function renderQuestion() {
  const q = practiceList[currentIndex];
  selectedOption = null;
  $('questionMeta').innerHTML = `
    <span>${escapeHtml(q.id)}</span>
    <span>${escapeHtml(q.groupId)} · ${escapeHtml(q.subId)}</span>
    <span>${topicLabel(q.topic)}</span>
    <span>${currentIndex+1}/${practiceList.length}</span>
  `;
  $('questionText').innerHTML = q.question;
  $('answerOptions').innerHTML = q.options.map((opt, i) => `
    <button class="option" data-option-index="${i}">
      <b>${opt.label}</b>
      <span>${escapeHtml(opt.text)}</span>
    </button>
  `).join('');
  document.querySelectorAll('[data-option-index]').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedOption = Number(btn.dataset.optionIndex);
      document.querySelectorAll('.option').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
    });
  });
  $('questionFeedback').className = 'feedback';
  $('questionFeedback').textContent = '';
  $('solutionPanel').className = 'solution-panel';
  $('solutionPanel').innerHTML = '';
}
function checkQuestion() {
  const q = practiceList[currentIndex];
  if (!q || selectedOption === null) {
    $('questionFeedback').className = 'feedback bad';
    $('questionFeedback').textContent = 'Նախ ընտրիր պատասխան։';
    return;
  }
  const ok = q.options[selectedOption].correct;
  document.querySelectorAll('.option').forEach((btn, i) => {
    if (q.options[i].correct) btn.classList.add('correct');
    if (i === selectedOption && !ok) btn.classList.add('wrong');
  });
  $('questionFeedback').className = `feedback ${ok ? 'good' : 'bad'}`;
  $('questionFeedback').textContent = ok ? 'Ճիշտ ✅' : `Սխալ ❌ Ճիշտը՝ ${q.correctText}`;
  if (ok) { stats.practiceCorrect++; stats.streak++; } else { stats.practiceWrong++; stats.streak = 0; }
  saveStats();
}
function showQuestionAnswer() {
  const q = practiceList[currentIndex];
  document.querySelectorAll('.option').forEach((btn, i) => {
    if (q.options[i].correct) btn.classList.add('correct');
  });
  $('questionFeedback').className = 'feedback good';
  $('questionFeedback').textContent = `Ճիշտ պատասխան՝ ${q.correctText}`;
}
function showSolution() {
  const q = practiceList[currentIndex];
  const related = relatedFormulas(q);
  $('solutionPanel').className = 'solution-panel show';
  $('solutionPanel').innerHTML = `
    <h3>Լուծման ուղեցույց</h3>
    <p class="muted">Սա ավտոմատ solution template է ըստ հարցի թեմայի։ Եթե CSV-ի տեքստը OCR-ով վնասված է, սկզբում ուղղիր հարցը CSV-ում։</p>
    ${solutionSteps(q).map((s, i) => `
      <div class="solution-step"><b>${i+1}</b><div>${s}</div></div>
    `).join('')}
    <div class="connection"><b>Ճիշտ պատասխան․</b> <span class="formula">${escapeHtml(q.correctText)}</span></div>
    <div class="connection"><b>Աղբյուր․</b> ${escapeHtml(q.source)} · ${escapeHtml(q.id)} · ${escapeHtml(q.groupId)}</div>
    ${related.length ? `
      <h3>Կապված բանաձևեր</h3>
      ${related.map(f => `<div class="connection"><b>${escapeHtml(f.formula)}</b><br>${escapeHtml(f.comesFrom)}</div>`).join('')}
    ` : ''}
  `;
}
function relatedFormulas(q) {
  const text = norm(q.question);
  let ids = [];
  if (q.topic === 'arithmetic') ids = ['ap-difference', 'ap-nth', 'ap-sum-first-last', 'ap-sum-d', 'ap-middle'];
  if (q.topic === 'geometric') ids = ['gp-ratio', 'gp-nth', 'gp-sum', 'gp-middle'];
  if (q.topic === 'counting') ids = ['multiples-count', 'natural-sum', 'ap-sum-first-last'];
  if (text.includes('sₙ') || text.includes('գումար')) ids.push('ap-sum-first-last','gp-sum');
  return FORMULAS.filter(f => ids.includes(f.id)).slice(0, 4);
}
function solutionSteps(q) {
  if (q.topic === 'arithmetic') {
    return [
      'Որոշիր՝ հարցը վերաբերում է թվաբանական պրոգրեսիային, այսինքն անդամների տարբերությունը հաստատուն է։',
      'Գտիր հայտնի մեծությունները՝ a₁, d, n, aₙ կամ Sₙ։ Եթե տրված են երկու անդամներ, նախ գտիր d-ը։',
      'Ընտրիր համապատասխան բանաձևը՝ aₙ = a₁+(n−1)d կամ Sₙ = n(a₁+aₙ)/2։',
      'Տեղադրիր թվերը և համեմատիր ստացված արժեքը պատասխանների հետ։'
    ];
  }
  if (q.topic === 'geometric') {
    return [
      'Որոշիր, որ սա երկրաչափական պրոգրեսիա է․ անդամները նույն q-ով են բազմապատկվում։',
      'Գտիր q = b₂/b₁ կամ օգտագործիր տրված ընդհանուր անդամը։',
      'Ընտրիր բանաձևը՝ bₙ = b₁qⁿ⁻¹ կամ Sₙ = b₁(qⁿ−1)/(q−1)։',
      'Զգույշ եղիր բացասական q-ի դեպքում․ զույգ/կենտ աստիճանները նշանը փոխում են։'
    ];
  }
  if (q.topic === 'counting') {
    return [
      'Թաքնված շարքը գրիր որպես թվաբանական պրոգրեսիա, օրինակ՝ 4-ի բազմապատիկները՝ 12,16,20,…',
      'Գտիր առաջին և վերջին անդամները տվյալ միջակայքում։',
      'Քանակը գտիր քայլերով՝ count = lastIndex−firstIndex+1, կամ օգտագործիր aₙ = a₁+(n−1)d։',
      'Եթե պետք է գումար, օգտագործիր Sₙ = n(a₁+aₙ)/2։'
    ];
  }
  return [
    'Առանձնացրու տրված հաջորդականությունը և փորձիր գտնել՝ տարբերությունն է հաստատուն, թե հարաբերությունը։',
    'Եթե տարբերությունն է հաստատուն՝ թվաբանական պրոգրեսիա է, եթե հարաբերությունն է հաստատուն՝ երկրաչափական։',
    'Ընտրիր համապատասխան բանաձևը և տեղադրիր թվերը։',
    'Վերջում ստուգիր պատասխանը տարբերակների մեջ։'
  ];
}

$('practiceSearch').addEventListener('input', filterPractice);
$('practiceTopic').addEventListener('change', filterPractice);
$('practiceGroup').addEventListener('change', filterPractice);
$('checkQuestionBtn').addEventListener('click', checkQuestion);
$('showQuestionBtn').addEventListener('click', showQuestionAnswer);
$('solutionQuestionBtn').addEventListener('click', showSolution);
$('nextQuestionBtn').addEventListener('click', () => {
  if (!practiceList.length) return;
  currentIndex = (currentIndex + 1) % practiceList.length;
  renderQuestion();
});
$('randomQuestionBtn').addEventListener('click', () => {
  if (!practiceList.length) return;
  currentIndex = Math.floor(Math.random() * practiceList.length);
  renderQuestion();
});
initPracticeGroups();
filterPractice();
