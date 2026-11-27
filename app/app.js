import { DEALS } from './deals.js';

const board = document.getElementById('board');
const detailBox = document.getElementById('detail');
const countLine = document.getElementById('count');
const qInput = document.getElementById('q');
const catPick = document.getElementById('cat');
const storePick = document.getElementById('store');
const offPick = document.getElementById('off');
const sortPick = document.getElementById('sort');

const SIGNAL_LABEL = {
  'new-low': 'NEW LOW',
  'strong': 'STRONG PRICE',
  'routine': 'ROUTINE SALE',
};

function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function pctOff(d) {
  return Math.round((1 - d.sale / d.usual) * 100);
}

function fillOptions(select, values) {
  for (const v of values) {
    const o = document.createElement('option');
    o.value = v;
    o.textContent = v;
    select.appendChild(o);
  }
}

fillOptions(catPick, [...new Set(DEALS.map((d) => d.category))].sort());
fillOptions(storePick, [...new Set(DEALS.map((d) => d.store))].sort());

function visibleDeals() {
  const q = qInput.value.trim().toLowerCase();
  const cat = catPick.value;
  const store = storePick.value;
  const minOff = Number(offPick.value);
  let rows = DEALS.filter((d) => {
    if (cat && d.category !== cat) return false;
    if (store && d.store !== store) return false;
    if (pctOff(d) < minOff) return false;
    if (q && !(d.product + ' ' + d.store + ' ' + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const mode = sortPick.value;
  const by = {
    'biggest': (a, b) => pctOff(b) - pctOff(a),
    'saving': (a, b) => (b.usual - b.sale) - (a.usual - a.sale),
    'price-low': (a, b) => a.sale - b.sale,
    'price-high': (a, b) => b.sale - a.sale,
  };
  rows.sort(by[mode] || by.biggest);
  return rows;
}

function cardHtml(d) {
  return `
  <article class="card">
    <div class="store"><span>${d.store}</span><span>${d.category}</span></div>
    <h2><a href="#/deal/${d.id}">${d.product}</a></h2>
    <p class="cat">${d.category} · checked ${d.checked}</p>
    <div class="prices">
      <span class="now">${money(d.sale)}</span>
      <span class="was">${money(d.usual)}</span>
      <span class="save">−${pctOff(d)}%</span>
    </div>
    <span class="pill ${d.signal}">${SIGNAL_LABEL[d.signal]}</span>
    <p class="meta">Save ${money(d.usual - d.sale)} · ${d.source}</p>
    <div class="actions">
      <a class="btn primary" href="${d.link}" target="_blank" rel="noopener">Buy at ${d.store}</a>
      <a class="btn" href="#/deal/${d.id}">Details</a>
    </div>
  </article>`;
}

function drawBoard() {
  const rows = visibleDeals();
  countLine.textContent = `${rows.length} of ${DEALS.length} deals · prices checked 27 November 2026 · all prices in USD`;
  board.innerHTML = rows.length
    ? rows.map(cardHtml).join('')
    : '<p class="empty">No deals match those filters. Try clearing the search or lowering the discount.</p>';
}

function dealById(id) {
  return DEALS.find((d) => d.id === id);
}

function drawDetail() {
  const m = location.hash.match(/^#\/deal\/([a-z0-9-]+)$/);
  if (!m) {
    detailBox.hidden = true;
    detailBox.innerHTML = '';
    return;
  }
  const d = dealById(m[1]);
  if (!d) {
    detailBox.hidden = true;
    detailBox.innerHTML = '';
    return;
  }
  detailBox.hidden = false;
  detailBox.innerHTML = `
    <a class="back" href="#/">&larr; Back to all deals</a>
    <div class="store"><span>${d.store}</span><span>${d.category}</span></div>
    <h2>${d.product}</h2>
    <div class="prices">
      <span class="now">${money(d.sale)}</span>
      <span class="was">${money(d.usual)}</span>
      <span class="save">−${pctOff(d)}%</span>
    </div>
    <span class="pill ${d.signal}">${SIGNAL_LABEL[d.signal]}</span>
    <dl>
      <dt>Sale price</dt><dd>${money(d.sale)}</dd>
      <dt>Usual price</dt><dd>${money(d.usual)}</dd>
      <dt>You save</dt><dd>${money(d.usual - d.sale)} (${pctOff(d)}% off)</dd>
      <dt>Store</dt><dd>${d.store}</dd>
      <dt>Checked</dt><dd>${d.checked}</dd>
      <dt>Source</dt><dd>${d.source}</dd>
    </dl>
    <p class="evidence"><strong>Why this signal?</strong> ${d.evidence}</p>
    <div class="actions">
      <a class="btn primary" href="${d.link}" target="_blank" rel="noopener">Buy at ${d.store}</a>
      <a class="btn" href="#/">Back to all deals</a>
    </div>`;
  detailBox.scrollIntoView({ block: 'start' });
}

function refresh() {
  drawBoard();
  drawDetail();
}

for (const el of [qInput, catPick, storePick, offPick, sortPick]) {
  el.addEventListener('input', drawBoard);
}
window.addEventListener('hashchange', drawDetail);

refresh();
