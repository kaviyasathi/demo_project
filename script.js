/* ========== 1. DATA FOR EACH MODE (Kids / Teens / Adults) ========== */
const PACKS = {
  kids: {
    title: 'Study Buddy!',
    tag: 'Make your own colourful study table 🌈',
    art: '<svg viewBox="0 0 120 120" class="float"><circle cx="30" cy="30" r="9" fill="#8a5a2b"/><circle cx="90" cy="30" r="9" fill="#8a5a2b"/><circle cx="60" cy="64" r="42" fill="#b9793f"/><circle cx="60" cy="78" r="18" fill="#f5d9b0"/><circle cx="45" cy="56" r="6" fill="#2b2350"/><circle cx="75" cy="56" r="6" fill="#2b2350"/><circle cx="47" cy="54" r="2" fill="#fff"/><circle cx="77" cy="54" r="2" fill="#fff"/><ellipse cx="60" cy="72" rx="7" ry="5" fill="#2b2350"/><path d="M52 84q8 8 16 0" stroke="#2b2350" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="36" cy="70" r="6" fill="#ff9bb8" opacity=".7"/><circle cx="84" cy="70" r="6" fill="#ff9bb8" opacity=".7"/></svg><span class="float">☀️</span><span class="float">🌈</span>',
    stickers: ['🐻','🦁','🐼','🦄','🐰','🐸','🚀','🌈','⭐','📚','✏️','🎨','⚽','🍎','🎵','😴','🍽️','🧸'],
    chars: [['Bruno','🐻','#ffd6a5'],['Leo','🦁','#ffe08a'],['Panda','🐼','#e5e5e5'],['Unico','🦄','#f5c6ff'],['Rocky','🚀','#c5e4ff'],['Froggy','🐸','#c8f7c5']],
    head: ['Time','Mon','Tue','Wed','Thu','Fri'],
    lab:  ['Play','Maths','Reading','Drawing','Sleep']
  },
  teens: {
    title: 'Study Zone',
    tag: 'Plan it. Crush it. Chill after. 🎧',
    art: '<span class="float">🎧</span><span class="float">📚</span><span class="float">🔥</span>',
    stickers: ['📚','💻','🧪','📝','🎯','🔥','💡','🏀','🎮','🎧','☕','😴','✅','⏰','🧠','🏆'],
    chars: [],
    head: ['Time','Mon','Tue','Wed','Thu','Fri'],
    lab:  ['6 AM','4 PM','6 PM','8 PM','10 PM']
  },
  adults: {
    title: 'Focus Planner',
    tag: 'Clear schedule. Calm mind. 🌿',
    art: '<span class="float">🗓️</span><span class="float">🎯</span><span class="float">🌿</span>',
    stickers: ['📅','🎯','💼','📖','🧘','🏃','☕','💡','📞','✅','⏰','📊','🌿','🛒','🍳','😴'],
    chars: [],
    head: ['Time','Mon','Tue','Wed','Thu','Fri'],
    lab:  ['Morning','Work','Lunch','Study','Evening']
  }
};

const COLORS = ['#ffd6e7','#d6f0ff','#fff3b0','#d4f8e3','#e6d9ff','#ffd9b8'];

/* ========== 2. APP STATE ========== */
let mode = 'kids';
let activeSticker = null;
let sel = null;             // selected row/col: {k:'r' or 'c', i:index}
let R = 6, C = 6;
let data = [];              // data[row][col] = {t:text, c:colour}
let loaded = false;

const $ = id => document.getElementById(id);

/* ========== 3. TABLE DATA FUNCTIONS ========== */
function blank(r, c) {
  const p = PACKS[mode];
  return Array.from({length: r}, (_, i) =>
    Array.from({length: c}, (_, j) => ({
      t: i === 0 ? (p.head[j] || '') : j === 0 ? (p.lab[i - 1] || '') : '',
      c: ''
    }))
  );
}

function resize(r, c) {
  const nd = blank(r, c);
  for (let i = 0; i < Math.min(r, data.length); i++)
    for (let j = 0; j < Math.min(c, data[0].length); j++)
      nd[i][j] = data[i][j];
  data = nd; R = r; C = c; sel = null;
  render();
}

/* ========== 4. DRAW THE TABLE ========== */
function render() {
  const t = $('tbl');
  t.innerHTML = '';

  const hr = t.insertRow();
  hr.insertCell().outerHTML = '<th class="h"></th>';
  for (let j = 0; j < C; j++) {
    const th = document.createElement('th');
    th.className = 'h';
    const b = document.createElement('button');
    b.textContent = '▼';
    b.setAttribute('aria-label', 'Select column ' + (j + 1));
    b.setAttribute('aria-pressed', sel && sel.k === 'c' && sel.i === j);
    b.onclick = () => pick('c', j);
    th.appendChild(b);
    hr.appendChild(th);
  }

  for (let i = 0; i < R; i++) {
    const tr = t.insertRow();
    const th = document.createElement('th');
    th.className = 'h';
    const b = document.createElement('button');
    b.textContent = '▶';
    b.setAttribute('aria-label', 'Select row ' + (i + 1));
    b.setAttribute('aria-pressed', sel && sel.k === 'r' && sel.i === i);
    b.onclick = () => pick('r', i);
    th.appendChild(b);
    tr.appendChild(th);

    for (let j = 0; j < C; j++) {
      const td = tr.insertCell();
      const d = data[i][j];
      td.contentEditable = 'true';
      td.textContent = d.t;
      td.className = i === 0 ? 'hd' : j === 0 ? 'lb' : '';
      if (d.c && i && j) td.style.background = d.c;
      if (sel && ((sel.k === 'r' && sel.i === i) || (sel.k === 'c' && sel.i === j)))
        td.classList.add('selc');
      td.oninput = () => { d.t = td.textContent; };
      td.onclick = () => {
        if (activeSticker) {
          d.t += (d.t ? ' ' : '') + activeSticker;
          td.textContent = d.t;
        }
      };
    }
  }
  $('size').textContent = R + ' rows × ' + C + ' cols';
  $('delSel').disabled = !sel;
  paintPicker(R, C, true);
}

function pick(k, i) {
  sel = (sel && sel.k === k && sel.i === i) ? null : {k, i};
  render();
}

/* ========== 5. SIZE PICKER (8x8 squares) ========== */
function paintPicker(r, c, keep) {
  document.querySelectorAll('#picker i').forEach(el => {
    el.classList.toggle('on', +el.dataset.r <= r && +el.dataset.c <= c);
  });
  if (!keep) $('size').textContent = r + ' rows × ' + c + ' cols';
}

function buildPicker() {
  const p = $('picker');
  for (let r = 1; r <= 8; r++) {
    for (let c = 1; c <= 8; c++) {
      const i = document.createElement('i');
      i.dataset.r = r; i.dataset.c = c; i.tabIndex = 0;
      i.setAttribute('role', 'button');
      i.setAttribute('aria-label', r + ' rows by ' + c + ' columns');
      i.onmouseenter = () => paintPicker(r, c);
      i.onclick = () => resize(r, c);
      i.onkeydown = e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); resize(r, c); }
      };
      p.appendChild(i);
    }
  }
  p.onmouseleave = () => paintPicker(R, C);
}

/* ========== 6. SWITCH MODE ========== */
function setMode(m) {
  mode = m;
  document.body.dataset.mode = m;
  document.querySelectorAll('.tab').forEach(b =>
    b.setAttribute('aria-pressed', b.dataset.m === m));

  const p = PACKS[m];
  $('title').textContent = p.title;
  $('tag').textContent = p.tag;
  $('art').innerHTML = p.art;
  activeSticker = null;

  const s = $('stickers');
  s.innerHTML = '';
  p.stickers.forEach(e => {
    const b = document.createElement('button');
    b.className = 'stk';
    b.textContent = e;
    b.setAttribute('aria-pressed', 'false');
    b.onclick = () => {
      const was = activeSticker === e;
      activeSticker = was ? null : e;
      document.querySelectorAll('.stk').forEach(x =>
        x.setAttribute('aria-pressed', !was && x === b));
    };
    s.appendChild(b);
  });

  const ch = $('chars');
  ch.innerHTML = '';
  p.chars.forEach(([n, e, bg]) => {
    const f = document.createElement('figure');
    f.innerHTML = '<svg viewBox="0 0 100 100" role="button" aria-label="' + n + '"><circle cx="50" cy="50" r="46" fill="' + bg + '" stroke="#2b2350" stroke-width="4"/><text x="50" y="68" font-size="52" text-anchor="middle">' + e + '</text></svg><figcaption>' + n + '</figcaption>';
    f.querySelector('svg').onclick = () => {
      activeSticker = e;
      document.querySelectorAll('.stk').forEach(x =>
        x.setAttribute('aria-pressed', x.textContent === e));
    };
    ch.appendChild(f);
  });

  if (!loaded) { data = blank(R, C); render(); }
}

/* ========== 7. BUTTONS ========== */
$('addR').onclick = () => resize(R + 1, C);
$('addC').onclick = () => resize(R, C + 1);

$('delSel').onclick = () => {
  if (!sel) return;
  if (sel.k === 'r' && R > 1) { data.splice(sel.i, 1); R--; }
  else if (sel.k === 'c' && C > 1) { data.forEach(r => r.splice(sel.i, 1)); C--; }
  sel = null;
  render();
};

$('reset').onclick = () => {
  if (confirm('Start a fresh table?')) {
    sel = null; R = 6; C = 6;
    data = blank(6, 6);
    render();
  }
};

$('print').onclick = () => window.print();

$('save').onclick = () => {
  try {
    localStorage.setItem('studyPlanner', JSON.stringify({mode, R, C, data}));
    alert('Saved! ✅');
  } catch (e) {
    alert('Could not save in this browser.');
  }
};

COLORS.forEach(c => {
  const b = document.createElement('button');
  b.className = 'sw';
  b.style.background = c;
  b.title = 'Colour selected row or column';
  b.setAttribute('aria-label', 'Colour ' + c);
  b.onclick = () => {
    if (!sel) return alert('First select a row or column using the dashed bars.');
    data.forEach((row, i) => row.forEach((cell, j) => {
      if (i && j && ((sel.k === 'r' && i === sel.i) || (sel.k === 'c' && j === sel.i)))
        cell.c = c;
    }));
    render();
  };
  $('swatches').appendChild(b);
});

document.querySelectorAll('.tab').forEach(b => {
  b.onclick = () => {
    if (b.dataset.m === mode) return;
    setMode(b.dataset.m);
  };
});

/* ========== 8. START THE APP ========== */
buildPicker();

try {
  const s = JSON.parse(localStorage.getItem('studyPlanner') || 'null');
  if (s && s.data) {
    loaded = true;
    R = s.R; C = s.C; data = s.data;
    setMode(s.mode);
    render();
  }
} catch (e) {}

if (!loaded) setMode('kids');