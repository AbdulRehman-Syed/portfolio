const byId = id => document.getElementById(id);
const tabs = Array.from(document.querySelectorAll('.demo-tabs [role="tab"]'));
const panelId = tab => tab.getAttribute('aria-controls');
const twoDigits = n => String(n).padStart(2, '0');

function showTab(tab) {
  tabs.forEach(t => {
    const active = t === tab;
    t.setAttribute('aria-selected', String(active));
    t.tabIndex = active ? 0 : -1;
    byId(panelId(t)).hidden = !active;
  });
  byId('demo-count').textContent = '[ ' + twoDigits(tabs.indexOf(tab) + 1) + ' / ' + twoDigits(tabs.length) + ' ]';
}

function selectTab(tab) {
  showTab(tab);
  history.replaceState(history.state, '', '#' + panelId(tab));
}

tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    const positions = { ArrowRight: i+1, ArrowLeft: i-1, Home: 0, End: tabs.length-1 };
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    const next = tabs[(positions[event.key] + tabs.length) % tabs.length];
    selectTab(next);
    next.focus({ preventScroll: true });
  });
});

// Bring the selector into view too, including on direct visits to a hidden panel.
function openDemo(focus) {
  const tab = tabs.find(t => '#' + panelId(t) === location.hash);
  if (!tab) return;
  showTab(tab);
  if (focus) tab.focus({ preventScroll: true });
  byId('lab').scrollIntoView({ block: 'start' });
}
document.querySelectorAll('a.jump').forEach(link => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    openDemo(true);
  });
});
window.addEventListener('hashchange', () => openDemo(false));
window.addEventListener('load', () => {
  if (location.hash.startsWith('#demo-')) requestAnimationFrame(() => openDemo(false));
}, { once: true });

// Fold's four bundled examples. The preview never executes snippet text.
const snippets = [
  ['Group records by key',`function groupBy<T, K extends keyof T>(
  rows: T[], key: K
): Map<T[K], T[]> {
  const groups = new Map<T[K], T[]>();
  for (const row of rows) {
    const id = row[key];
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id)!.push(row);
  }
  return groups;
}`, 'typescript', 'Collections', ['map','generics']],
  ['Retry a request',`async function retry(load, attempts = 3) {
  for (let i = 1; ; i++) {
    try { return await load(); }
    catch (error) {
      if (i >= attempts) throw error;
      await new Promise(resolve =>
        setTimeout(resolve, 250 * 2 ** (i - 1))
      );
    }
  }
}`, 'javascript', 'Network', ['async','backoff']],
  ['Normalize a search query',`def normalize(query: str) -> str:
    words = query.casefold().split()
    return " ".join(words)`, 'python', 'Text', ['search','unicode']],
  ['Responsive gallery',`.gallery {
  display: grid;
  gap: 1rem;
  grid-template-columns:
    repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
}`, 'css', 'Layout', ['grid','responsive']]
];
const languages = { typescript: 'TypeScript', javascript: 'JavaScript', css: 'CSS', python: 'Python' };
const list = byId('snippet-list');
const copy = byId('copy-snippet');
const code = byId('code-example');
let selected = snippets.find(s => s[2] === 'python');
let copyReset;
function renderCode(item) {
  selected = item;
  clearTimeout(copyReset);
  copy.textContent = 'Copy code';
  copy.disabled = !item;
  byId('code-type').textContent = item ? languages[item[2]] : 'Fold';
  byId('code-name').textContent = item ? item[0] : 'No results';
  code.textContent = item ? item[1] : 'Try another term or clear the search.';
  for (const btn of list.children) {
    btn.setAttribute('aria-pressed', String(item && btn.dataset.name === item[0]));
  }
}
function findSnippets() {
  const terms = byId('snippet-query').value.toLowerCase().trim().split(/\s+/);
  const matches = snippets.filter(s => {
    const text = s.flat().join(' ').toLowerCase();
    return terms.every(term => text.includes(term));
  });
  list.replaceChildren(...matches.map(item => {
    const button = document.createElement('button');
    button.dataset.name = item[0];
    button.textContent = item[0];
    const lang = document.createElement('span');
    lang.textContent = languages[item[2]];
    button.append(lang);
    button.addEventListener('click', () => renderCode(item));
    return button;
  }));
  byId('fold-status').textContent = matches.length === 1 ? '1 snippet' : matches.length + ' snippets';
  renderCode(matches.includes(selected) ? selected : matches[0]);
}
byId('snippet-query').addEventListener('input', findSnippets);
copy.addEventListener('click', async () => {
  const target = selected;
  try {
    await navigator.clipboard.writeText(target[1]);
    if (selected !== target) return;
    copy.textContent = 'Copied!';
  } catch {
    if (selected !== target) return;
    window.getSelection().selectAllChildren(code);
    copy.textContent = 'Selected';
  }
  clearTimeout(copyReset);
  copyReset = setTimeout(() => { copy.textContent = 'Copy code'; }, 2000);
});
findSnippets();

// Ledger works in integer cents. Avoid writing to the full app's storage.
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const dollars = cents => usd.format(cents / 100);
const purchase = byId('purchase');
function renderBalance(extra) {
  const income = 566500;
  const spent = 232517 + 100 * extra;
  const net = income - spent;
  const share = 100 * spent / income;
  byId('purchase-amount').textContent = '$' + extra.toLocaleString('en-US');
  purchase.setAttribute('aria-valuetext', byId('purchase-amount').textContent);
  byId('spent').textContent = dollars(spent);
  byId('net-title').textContent = net < 0 ? 'Shortfall' : 'Remaining';
  byId('net').textContent = dollars(Math.abs(net));
  byId('used-share').textContent = Math.round(share) + '%';
  byId('used').style.strokeDasharray = Math.min(100, share) + ' 100';
  byId('demo-ledger').classList.toggle('short', net < 0);
}

// Daylight uses a fixed day for instant preview, independent of a live forecast.
const temperatures = [18,17,16,16,15,14,14,15,17,19,21,23,25,26,27,27,26,24,22,21,20,19,18,17];
const solar = byId('solar-time');
const sky = document.querySelector('.sky-stage');
let fahrenheit = false;
function renderSky(hour) {
  const light = hour < 6 || hour > 17 ? 'Night' : hour === 6 ? 'Dawn' :
    hour === 17 ? 'Sunset' : hour < 12 ? 'Morning' : hour === 12 ? 'Noon' : 'Afternoon';
  const night = light === 'Night';
  const progress = night ? (hour + 6) % 24 / 11 : (hour - 6) / 11;
  const c = temperatures[hour];
  byId('hour-label').textContent = twoDigits(hour) + ':00';
  solar.setAttribute('aria-valuetext', byId('hour-label').textContent);
  byId('light').textContent = light;
  byId('demo-temp').textContent = fahrenheit ? Math.round(c * 1.8 + 32) + '°F' : c + '°C';
  byId('demo-unit').textContent = fahrenheit ? 'Show °C' : 'Show °F';
  sky.dataset.period = night ? 'night' : hour <= 7 ? 'dawn' : hour >= 16 ? 'sunset' : 'day';
  sky.style.setProperty('--x', (54 + progress * 30) + '%');
  sky.style.setProperty('--y', (54 - 23 * Math.sin(progress * Math.PI)) + '%');
}
byId('demo-unit').addEventListener('click', () => {
  fahrenheit = !fahrenheit;
  renderSky(solar.valueAsNumber);
});
function bindSlider(slider, key, render) {
  const presets = [...document.querySelectorAll('[data-' + key + ']')];
  function refresh() {
    slider.style.setProperty('--fill', (100 * slider.valueAsNumber / Number(slider.max)) + '%');
    presets.forEach(p => p.setAttribute('aria-pressed', String(p.dataset[key] === slider.value)));
    render(slider.valueAsNumber);
  }
  presets.forEach(p => p.addEventListener('click', () => {
    slider.value = p.dataset[key];
    refresh();
  }));
  slider.addEventListener('input', refresh);
  refresh();
}
bindSlider(purchase, 'expense', renderBalance);
bindSlider(solar, 'hour', renderSky);

// Show the line-level effect of a changed invoice, using integer SAR examples.
const signed = n => n > 0 ? '+' + n : String(n).replace('-', '−');
const invoices = document.querySelectorAll('[data-lc]');
for (const button of invoices) {
  button.addEventListener('click', () => {
    const [qty, price] = button.dataset.lc.split(',').map(Number);
    for (const other of invoices) other.setAttribute('aria-pressed', String(other === button));
    byId('lc-total').textContent = String(qty * price);
    byId('lc-q').textContent = signed(qty - 10);
    byId('lc-p').textContent = signed(price - 40) + ' SAR';
    byId('lc-d').textContent = signed(qty * price - 400) + ' SAR';
    byId('lc-status').textContent = qty !== 10 ? 'Same total. Quantity and unit price differ.' :
      price === 40 ? 'Quantity and unit price match.' : 'The higher unit price adds SAR 50.';
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      byId('lc-total').animate([{opacity:0.25,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:260});
    }
  });
}
