/* ============================================================
   MENDEL CROSSING LAB — Skor 50 per Lab (Total 100)
   ============================================================ */

const STORAGE_KEY = 'mcl_state_v3';
const DI_ORDER = ['YS','Ys','yS','ys'];

// Skor maksimum per tahap
const MAX = {
  mono: { t1:10, t2:10, t3:20, t4:10, total:50 },
  di:   { t1:5,  t2:8,  t3:8,  t4:16, t5:13, total:50 }
};

let state = {
  identity: { name:'', class:'', absen:'', school:'' },
  mono: { checked:false, score:0, correct:0, wrong:0, breakdown:{t1:0,t2:0,t3:0,t4:0}, answers:{}, conclusionFilled:false },
  di:   { checked:false, score:0, correct:0, wrong:0, breakdown:{t1:0,t2:0,t3:0,t4:0,t5:0}, answers:{}, conclusionFilled:false },
  startDate: null
};

/* ================= NAVIGASI ================= */
function goTo(pageId) {
  const target = document.getElementById(pageId);
  if (!target) return;
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  target.classList.add('active');
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;

  if (pageId === 'page-mono') { syncMonoF1Header(); syncMonoF2Header(); }
  if (pageId === 'page-di')   { buildDiPunnett(); }
  if (pageId === 'page-result') renderReport();
}

/* ================= IDENTITAS ================= */
function saveIdentity(e) {
  e.preventDefault();
  const name = document.getElementById('inp-name').value.trim();
  const cls  = document.getElementById('inp-class').value.trim();
  if (!name || !cls) { alert('Nama dan Kelas wajib diisi.'); return; }
  state.identity = {
    name,
    class: cls,
    absen: document.getElementById('inp-absen').value.trim(),
    school: document.getElementById('inp-school').value.trim()
  };
  state.startDate = state.startDate || new Date().toISOString();
  document.getElementById('student-greeting').textContent =
    `Halo, ${state.identity.name} (${state.identity.class})! 👋`;
  saveProgress();
  goTo('page-menu');
}

/* ================= PARSING GAMET ================= */
function parseGametInput(raw) {
  if (!raw) return [];
  let s = raw.replace(/\bdan\b/gi, ' ');
  s = s.replace(/[^A-Za-z]/g, '');
  return s.split('').map(c => c);
}

function normalizeGeno(str) {
  if (!str) return '';
  str = str.replace(/[^A-Za-z]/g, '');
  const groups = {};
  for (const ch of str) {
    const key = ch.toUpperCase();
    if (!groups[key]) groups[key] = [];
    groups[key].push(ch);
  }
  let result = '';
  Object.keys(groups).sort().forEach(k => {
    const arr = groups[k];
    arr.sort((a,b) => (a === k ? -1 : 1));
    result += arr.join('');
  });
  return result;
}
function eqGeno(a,b) { const x = normalizeGeno(a), y = normalizeGeno(b); return x !== '' && x === y; }

function parseGametList(raw, expectedLength) {
  const letters = parseGametInput(raw);
  if (expectedLength === 1) return letters;
  const out = [];
  for (let i = 0; i + expectedLength <= letters.length; i += expectedLength) {
    out.push(letters.slice(i, i + expectedLength).join(''));
  }
  return out;
}

/* ================= MONOHIBRID: HEADER AUTO ================= */
function syncMonoF1Header() {
  const gam1 = parseGametList(document.getElementById('m-g1').value, 1);
  const gam2 = parseGametList(document.getElementById('m-g2').value, 1);
  const g1 = normalizeGeno(gam1[0] || '') || '?';
  const g2 = normalizeGeno(gam2[0] || '') || '?';

  const t = document.getElementById('punnett-f1');
  if (!t) return;
  const prev = ['f1-1','f1-2','f1-3','f1-4'].map(id => document.getElementById(id)?.value || '');

  // Atas: gamet induk 2 (bb -> b,b). Samping: gamet induk 1 (BB -> B,B)
  t.innerHTML = `
    <tr><th>×</th>
      <th class="${g2!=='?'?'auto-filled':''}">${g2}</th>
      <th class="${g2!=='?'?'auto-filled':''}">${g2}</th></tr>
    <tr><th class="${g1!=='?'?'auto-filled':''}">${g1}</th>
      <td><input id="f1-1" class="punnett-input" maxlength="4"></td>
      <td><input id="f1-2" class="punnett-input" maxlength="4"></td></tr>
    <tr><th class="${g1!=='?'?'auto-filled':''}">${g1}</th>
      <td><input id="f1-3" class="punnett-input" maxlength="4"></td>
      <td><input id="f1-4" class="punnett-input" maxlength="4"></td></tr>`;

  prev.forEach((v,i) => { const el = document.getElementById('f1-'+(i+1)); if (el) el.value = v; });
}

function syncMonoF2Header() {
  const gam3 = parseGametList(document.getElementById('m-g3').value, 1);
  const gam4 = parseGametList(document.getElementById('m-g4').value, 1);
  const h1a = normalizeGeno(gam3[0] || '') || '?';
  const h1b = normalizeGeno(gam3[1] || gam3[0] || '') || '?';
  const h2a = normalizeGeno(gam4[0] || '') || '?';
  const h2b = normalizeGeno(gam4[1] || gam4[0] || '') || '?';

  const t = document.getElementById('punnett-f2');
  if (!t) return;
  const prev = ['f2-1','f2-2','f2-3','f2-4'].map(id => document.getElementById(id)?.value || '');

  t.innerHTML = `
    <tr><th>×</th>
      <th class="${h1a!=='?'?'auto-filled':''}">${h1a}</th>
      <th class="${h1b!=='?'?'auto-filled':''}">${h1b}</th></tr>
    <tr><th class="${h2a!=='?'?'auto-filled':''}">${h2a}</th>
      <td><input id="f2-1" class="punnett-input" maxlength="4"></td>
      <td><input id="f2-2" class="punnett-input" maxlength="4"></td></tr>
    <tr><th class="${h2b!=='?'?'auto-filled':''}">${h2b}</th>
      <td><input id="f2-3" class="punnett-input" maxlength="4"></td>
      <td><input id="f2-4" class="punnett-input" maxlength="4"></td></tr>`;

  prev.forEach((v,i) => { const el = document.getElementById('f2-'+(i+1)); if (el) el.value = v; });
}

/* ================= DIHIBRID: PUNNETT ================= */
function getDiGametsFromInput() {
  return ['d-g3a','d-g3b','d-g3c','d-g3d'].map(id => normalizeGeno(document.getElementById(id)?.value || ''));
}

function buildDiPunnett() {
  const t = document.getElementById('punnett-di');
  if (!t) return;
  const warn = document.getElementById('di-punnett-warning');
  const gamets = getDiGametsFromInput();
  const filledCount = gamets.filter(Boolean).length;

  const prev = [];
  for (let r=0; r<4; r++) {
    prev[r] = [];
    for (let c=0; c<4; c++) prev[r][c] = document.getElementById('di-c'+r+'-'+c)?.value || '';
  }

  if (filledCount === 0) {
    if (warn) warn.style.display = 'block';
    t.innerHTML = '';
    return;
  }
  if (warn) warn.style.display = 'none';

  let html = '<tr><th>×</th>';
  gamets.forEach(g => html += `<th>${g || '?'}</th>`);
  html += '</tr>';
  for (let r=0; r<4; r++) {
    html += `<tr><th>${gamets[r] || '?'}</th>`;
    for (let c=0; c<4; c++) html += `<td><input id="di-c${r}-${c}" class="punnett-input" maxlength="4"></td>`;
    html += '</tr>';
  }
  t.innerHTML = html;
  for (let r=0; r<4; r++)
    for (let c=0; c<4; c++) {
      const el = document.getElementById('di-c'+r+'-'+c);
      if (el) el.value = prev[r][c];
    }
}

/* ================= MARK CONCLUSION ================= */
function markConclusion(which) {
  const el = document.getElementById(which === 'mono' ? 'm-conclusion' : 'd-conclusion');
  const status = document.getElementById(which === 'mono' ? 'm-conclusion-status' : 'd-conclusion-status');
  const filled = el.value.trim().length >= 10;
  status.textContent = filled ? '✓ Sudah diisi — dinilai guru' : 'Belum diisi';
  status.classList.toggle('filled', filled);
  state[which].conclusionFilled = filled;
}

/* ================= CHECK MONOHIBRID (maks 50) =================
   T1 = 10 (2 gamet × 5)
   T2 = 10 (4 kotak × 1,5 = 6? → gunakan 4×1=4 + geno 3 + feno 3 = 10)
   T3 = 20 (2 gamet × 2 = 4 + 4 kotak F2 × 4 = 16)
   T4 = 10 (rasio geno 5 + rasio feno 5)
============================================================== */
function checkMono() {
  const A = {
    g1: document.getElementById('m-g1').value.trim(),
    g2: document.getElementById('m-g2').value.trim(),
    f1_geno: document.getElementById('m-f1-geno').value.trim(),
    f1_feno: document.getElementById('m-f1-feno').value.trim(),
    g3: document.getElementById('m-g3').value.trim(),
    g4: document.getElementById('m-g4').value.trim(),
    punnettF1: ['f1-1','f1-2','f1-3','f1-4'].map(id => document.getElementById(id)?.value || ''),
    punnettF2: ['f2-1','f2-2','f2-3','f2-4'].map(id => document.getElementById(id)?.value || ''),
    ratio_geno: document.getElementById('m-ratio-geno').value.trim(),
    ratio_feno: document.getElementById('m-ratio-feno').value.trim(),
    conclusion: document.getElementById('m-conclusion').value.trim()
  };
  state.mono.answers = A;

  const fb = document.getElementById('feedback-mono');
  fb.innerHTML = '';
  const items = [];

  /* --- TAHAP 1: 10 poin (2 × 5) --- */
  let t1 = 0;
  const g1list = parseGametList(A.g1, 1);
  const g2list = parseGametList(A.g2, 1);
  const g1ok = g1list.length >= 1 && eqGeno(g1list[0],'B');
  const g2ok = g2list.length >= 1 && eqGeno(g2list[0],'b');
  if (g1ok) t1 += 5;
  if (g2ok) t1 += 5;
  items.push({ ok:g1ok, msg:`Gamet Induk 1 (BB) = ${A.g1||'—'}`, hint:'Homozigot BB → gamet B.' });
  items.push({ ok:g2ok, msg:`Gamet Induk 2 (bb) = ${A.g2||'—'}`, hint:'Homozigot bb → gamet b.' });

  /* --- TAHAP 2: 10 poin (4 kotak × 1 + geno 3 + feno 3) --- */
  let t2 = 0;
  A.punnettF1.forEach((v,i) => {
    const ok = eqGeno(v,'Bb');
    if (ok) t2 += 1; // 4×1 = 4
    items.push({ ok, msg:`Kotak F1 #${i+1} = ${v||'—'}`, hint:'B + b = Bb.' });
  });
  // Genotipe F1 (3 poin): "100% Bb", "Bb", "semua Bb"
  const f1gCheck = eqGeno(A.f1_geno,'Bb') || /100\s*%.*Bb/i.test(A.f1_geno) || /semua.*Bb/i.test(A.f1_geno) || /\bBb\b/.test(A.f1_geno);
  if (f1gCheck) t2 += 3;
  // Fenotipe F1 (3 poin): mengandung "hitam"
  const f1fOk = /hitam/i.test(A.f1_feno);
  if (f1fOk) t2 += 3;
  items.push({ ok:f1gCheck, msg:`Genotipe F1 = ${A.f1_geno||'—'}`, hint:'Semua Bb (100% Bb).' });
  items.push({ ok:f1fOk, msg:`Fenotipe F1 = ${A.f1_feno||'—'}`, hint:'Semua bulu hitam (100%).' });

  /* --- TAHAP 3: 20 poin (2 gamet × 2 + 4 kotak × 4) --- */
  let t3 = 0;
  const g3list = parseGametList(A.g3, 1);
  const g4list = parseGametList(A.g4, 1);
  const g3ok = ['B','b'].every(x => g3list.map(normalizeGeno).includes(x));
  const g4ok = ['B','b'].every(x => g4list.map(normalizeGeno).includes(x));
  if (g3ok) t3 += 2;
  if (g4ok) t3 += 2;
  items.push({ ok:g3ok, msg:`Gamet Induk 1 (Bb) = ${A.g3||'—'}`, hint:'Bb → B dan b.' });
  items.push({ ok:g4ok, msg:`Gamet Induk 2 (Bb) = ${A.g4||'—'}`, hint:'Bb → B dan b.' });

  const expectedF2 = ['BB','Bb','Bb','bb'];
  A.punnettF2.forEach((v,i) => {
    const ok = eqGeno(v, expectedF2[i]);
    if (ok) t3 += 4; // 4×4 = 16
    items.push({ ok, msg:`Kotak F2 #${i+1} = ${v||'—'}`, hint:`Seharusnya ${expectedF2[i]}.` });
  });

  /* --- TAHAP 4: 10 poin (rasio geno 5 + rasio feno 5) --- */
  let t4 = 0;
  const rgOk = /^1\s*:\s*2\s*:\s*1$/i.test(A.ratio_geno.replace(/\s/g,''));
  if (rgOk) t4 += 5;
  const rfOk = /^3\s*:\s*1$/i.test(A.ratio_feno.replace(/\s/g,''));
  if (rfOk) t4 += 5;
  const conOk = A.conclusion.length >= 10;
  items.push({ ok:rgOk, msg:`Perbandingan Genotipe = ${A.ratio_geno||'—'}`, hint:'1:2:1' });
  items.push({ ok:rfOk, msg:`Perbandingan Fenotipe = ${A.ratio_feno||'—'}`, hint:'3:1' });
  items.push({ ok:conOk, msg:`Kesimpulan ${conOk?'sudah diisi (dinilai guru)':'belum diisi'}`, hint:'Tulis kesimpulan minimal satu kalimat.' });

  state.mono.breakdown = { t1, t2, t3, t4 };
  const score = t1 + t2 + t3 + t4;
  state.mono.score = score;
  state.mono.correct = items.filter(i=>i.ok).length;
  state.mono.wrong = items.filter(i=>!i.ok).length;
  state.mono.checked = true;

  items.forEach(it => {
    const d = document.createElement('div');
    d.className = 'feedback-item ' + (it.ok ? 'correct' : 'wrong');
    d.innerHTML = (it.ok ? '✅ ' : '❌ ') + it.msg + (!it.ok && it.hint ? `<br><small>💡 ${it.hint}</small>` : '');
    fb.appendChild(d);
  });
  fb.insertAdjacentHTML('afterbegin',
    `<div class="feedback-item correct"><b>NILAI MONOHIBRID: ${score}/50</b>
      <br><small>T1: ${t1}/10 · T2: ${t2}/10 · T3: ${t3}/20 · T4: ${t4}/10</small>
      <br><small>⚠️ Kesimpulan dinilai oleh guru.</small></div>`);

  updateBadges();
  saveProgress();
}

/* ================= CHECK DIHIBRID (maks 50) =================
   T1 = 5 (2 gamet: 2,5 + 2,5 → bulatkan 2 + 3)
   T2 = 8 (geno 4 + feno 4)
   T3 = 8 (4 gamet × 2)
   T4 = 16 (16 kotak × 1)
   T5 = 13 (4 fenotipe × 2 = 8 + rasio 5)
============================================================== */
function checkDi() {
  const A = {
    g1: document.getElementById('d-g1').value.trim(),
    g2: document.getElementById('d-g2').value.trim(),
    f1_geno: document.getElementById('d-f1-geno').value.trim(),
    f1_feno: document.getElementById('d-f1-feno').value.trim(),
    gamets: ['d-g3a','d-g3b','d-g3c','d-g3d'].map(id => document.getElementById(id).value.trim()),
    punnett: [],
    fen: {
      kh: +document.getElementById('d-fen-kh').value || 0,
      kk: +document.getElementById('d-fen-kk').value || 0,
      ph: +document.getElementById('d-fen-ph').value || 0,
      pk: +document.getElementById('d-fen-pk').value || 0
    },
    ratio: document.getElementById('d-ratio').value.trim(),
    genotypes: {},
    conclusion: document.getElementById('d-conclusion').value.trim()
  };
  for (let r=0; r<4; r++) {
    A.punnett[r] = [];
    for (let c=0; c<4; c++) A.punnett[r][c] = document.getElementById('di-c'+r+'-'+c)?.value || '';
  }
  ['YYSS','YYSs','YYss','YySS','YySs','Yyss','yySS','yySs','yyss'].forEach(g => {
    const el = document.getElementById('g-'+g);
    if (el) A.genotypes[g] = +el.value || 0;
  });
  state.di.answers = A;

  const fb = document.getElementById('feedback-di');
  fb.innerHTML = '';
  const items = [];

  /* --- TAHAP 1: 5 poin (2 + 3) --- */
  let t1 = 0;
  const g1ok = eqGeno(A.g1,'YS');
  const g2ok = eqGeno(A.g2,'ys');
  if (g1ok) t1 += 2;
  if (g2ok) t1 += 3;
  items.push({ ok:g1ok, msg:`Gamet Induk 1 (YYSS) = ${A.g1||'—'}`, hint:'YYSS → gamet YS.' });
  items.push({ ok:g2ok, msg:`Gamet Induk 2 (yyss) = ${A.g2||'—'}`, hint:'yyss → gamet ys.' });

  /* --- TAHAP 2: 8 poin (geno 4 + feno 4) --- */
  let t2 = 0;
  const f1gOk = eqGeno(A.f1_geno,'YySs');
  if (f1gOk) t2 += 4;
  const f1fOk = /kuning.*halus/i.test(A.f1_feno);
  if (f1fOk) t2 += 4;
  items.push({ ok:f1gOk, msg:`Genotipe F1 = ${A.f1_geno||'—'}`, hint:'YySs.' });
  items.push({ ok:f1fOk, msg:`Fenotipe F1 = ${A.f1_feno||'—'}`, hint:'Kuning-halus.' });

  /* --- TAHAP 3: 8 poin (4 gamet × 2) --- */
  const given = A.gamets.map(normalizeGeno).filter(Boolean);
  const matchedCount = DI_ORDER.filter(g => given.includes(g)).length;
  const t3 = matchedCount * 2; // 4×2 = 8
  items.push({
    ok: matchedCount === 4,
    msg: `Gamet F1 terisi: ${given.join(', ')||'—'} (${matchedCount}/4 benar → ${t3}/8)`,
    hint: 'Gamet dari YySs: YS, Ys, yS, ys.'
  });

  /* --- TAHAP 4: 16 poin (16 kotak × 1) --- */
  const headerGamets = A.gamets.map(normalizeGeno);
  let cellOK = 0;
  for (let r=0; r<4; r++) {
    for (let c=0; c<4; c++) {
      if (!headerGamets[r] || !headerGamets[c]) continue;
      const expected = normalizeGeno(headerGamets[r] + headerGamets[c]);
      if (normalizeGeno(A.punnett[r][c]) === expected) cellOK++;
    }
  }
  const t4 = cellOK; // 16×1 = 16
  items.push({
    ok: cellOK === 16,
    msg: `Kotak Punnett 4×4: ${cellOK}/16 benar → ${t4}/16`,
    hint: 'Isi kotak = gamet baris + gamet kolom. Contoh: YS + ys = YySs.'
  });

  /* --- TAHAP 5: 13 poin (4 fenotipe × 2 = 8 + rasio 5) --- */
  let t5 = 0;
  if (A.fen.kh === 9) t5 += 2;
  if (A.fen.kk === 3) t5 += 2;
  if (A.fen.ph === 3) t5 += 2;
  if (A.fen.pk === 1) t5 += 2;
  const ratioOk = /^9\s*:\s*3\s*:\s*3\s*:\s*1$/i.test(A.ratio.replace(/\s/g,''));
  if (ratioOk) t5 += 5;
  items.push({ ok:A.fen.kh===9, msg:`Kuning-Halus = ${A.fen.kh}`, hint:'9 dari 16.' });
  items.push({ ok:A.fen.kk===3, msg:`Kuning-Keriput = ${A.fen.kk}`, hint:'3 dari 16.' });
  items.push({ ok:A.fen.ph===3, msg:`Putih-Halus = ${A.fen.ph}`, hint:'3 dari 16.' });
  items.push({ ok:A.fen.pk===1, msg:`Putih-Keriput = ${A.fen.pk}`, hint:'1 dari 16.' });
  items.push({ ok:ratioOk, msg:`Rasio Fenotipe = ${A.ratio||'—'}`, hint:'9:3:3:1' });

  state.di.breakdown = { t1, t2, t3, t4, t5 };
  const score = t1 + t2 + t3 + t4 + t5;
  state.di.score = score;
  state.di.correct = items.filter(i=>i.ok).length;
  state.di.wrong = items.filter(i=>!i.ok).length;
  state.di.checked = true;

  items.forEach(it => {
    const d = document.createElement('div');
    d.className = 'feedback-item ' + (it.ok ? 'correct' : 'wrong');
    d.innerHTML = (it.ok ? '✅ ' : '❌ ') + it.msg + (!it.ok && it.hint ? `<br><small>💡 ${it.hint}</small>` : '');
    fb.appendChild(d);
  });
  fb.insertAdjacentHTML('afterbegin',
    `<div class="feedback-item correct"><b>NILAI DIHIBRID: ${score}/50</b>
      <br><small>T1: ${t1}/5 · T2: ${t2}/8 · T3: ${t3}/8 · T4: ${t4}/16 · T5: ${t5}/13</small>
      <br><small>⚠️ Kesimpulan &amp; Analisis Genotipe dinilai oleh guru.</small></div>`);

  updateBadges();
  saveProgress();
}

/* ================= LOCALSTORAGE ================= */
function collectAllInputs() {
  const data = { identity: state.identity, mono:{}, di:{}, meta:{} };
  const monoIds = ['m-g1','m-g2','m-f1-geno','m-f1-feno','m-g3','m-g4',
                   'm-ratio-geno','m-ratio-feno','m-conclusion',
                   'f1-1','f1-2','f1-3','f1-4','f2-1','f2-2','f2-3','f2-4'];
  const diIds = ['d-g1','d-g2','d-f1-geno','d-f1-feno','d-g3a','d-g3b','d-g3c','d-g3d',
                 'd-fen-kh','d-fen-kk','d-fen-ph','d-fen-pk','d-ratio','d-conclusion',
                 'g-YYSS','g-YYSs','g-YYss','g-YySS','g-YySs','g-Yyss','g-yySS','g-yySs','g-yyss'];
  monoIds.forEach(id => { const el = document.getElementById(id); if (el) data.mono[id] = el.value; });
  diIds.forEach(id => { const el = document.getElementById(id); if (el) data.di[id] = el.value; });
  for (let r=0; r<4; r++) for (let c=0; c<4; c++) {
    const el = document.getElementById('di-c'+r+'-'+c);
    if (el) data.di['di-c'+r+'-'+c] = el.value;
  }
  data.meta = {
    startDate: state.startDate,
    monoChecked: state.mono.checked,
    diChecked: state.di.checked,
    monoScore: state.mono.score,
    diScore: state.di.score,
    monoBreakdown: state.mono.breakdown,
    diBreakdown: state.di.breakdown,
    monoCorrect: state.mono.correct,
    monoWrong: state.mono.wrong,
    diCorrect: state.di.correct,
    diWrong: state.di.wrong
  };
  return data;
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(collectAllInputs()));
    const btns = document.querySelectorAll('.btn-secondary');
    btns.forEach(btn => {
      if (btn.textContent.includes('SIMPAN')) {
        const orig = btn.textContent;
        btn.textContent = '✓ Tersimpan';
        setTimeout(() => { btn.textContent = orig; }, 1200);
      }
    });
  } catch(e) { console.warn('saveProgress error', e); }
}

function loadProgress() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return;
  try {
    const data = JSON.parse(raw);
    if (data.identity) {
      state.identity = data.identity;
      ['name','class','absen','school'].forEach(k => {
        const el = document.getElementById('inp-'+k);
        if (el && data.identity[k]) el.value = data.identity[k];
      });
    }
    if (data.meta) {
      state.startDate = data.meta.startDate || null;
      state.mono.checked = !!data.meta.monoChecked;
      state.di.checked = !!data.meta.diChecked;
      state.mono.score = data.meta.monoScore || 0;
      state.di.score = data.meta.diScore || 0;
      state.mono.breakdown = data.meta.monoBreakdown || {t1:0,t2:0,t3:0,t4:0};
      state.di.breakdown = data.meta.diBreakdown || {t1:0,t2:0,t3:0,t4:0,t5:0};
      state.mono.correct = data.meta.monoCorrect || 0;
      state.mono.wrong = data.meta.monoWrong || 0;
      state.di.correct = data.meta.diCorrect || 0;
      state.di.wrong = data.meta.diWrong || 0;
    }
    const restore = (obj) => {
      if (!obj) return;
      Object.entries(obj).forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (el) el.value = val;
      });
    };
    restore(data.mono);
    restore(data.di);
  } catch(e) { console.warn('loadProgress error', e); }
}

/* ================= RESET ================= */
function resetMono() {
  const ids = ['m-g1','m-g2','m-f1-geno','m-f1-feno','m-g3','m-g4',
               'm-ratio-geno','m-ratio-feno','m-conclusion',
               'f1-1','f1-2','f1-3','f1-4','f2-1','f2-2','f2-3','f2-4'];
  ids.forEach(id => { const el = document.getElementById(id); if (el) el.value=''; });
  document.getElementById('feedback-mono').innerHTML = '';
  document.getElementById('m-conclusion-status').textContent = 'Belum diisi';
  document.getElementById('m-conclusion-status').classList.remove('filled');
  state.mono = { checked:false, score:0, correct:0, wrong:0, breakdown:{t1:0,t2:0,t3:0,t4:0}, answers:{}, conclusionFilled:false };
  syncMonoF1Header(); syncMonoF2Header();
  updateBadges(); saveProgress();
}

function resetDi() {
  const ids = ['d-g1','d-g2','d-f1-geno','d-f1-feno','d-g3a','d-g3b','d-g3c','d-g3d',
               'd-fen-kh','d-fen-kk','d-fen-ph','d-fen-pk','d-ratio','d-conclusion',
               'g-YYSS','g-YYSs','g-YYss','g-YySS','g-YySs','g-Yyss','g-yySS','g-yySs','g-yyss'];
  ids.forEach(id => { const el = document.getElementById(id); if (el) el.value=''; });
  for (let r=0; r<4; r++) for (let c=0; c<4; c++) {
    const el = document.getElementById('di-c'+r+'-'+c);
    if (el) el.value = '';
  }
  document.getElementById('feedback-di').innerHTML = '';
  document.getElementById('d-conclusion-status').textContent = 'Belum diisi';
  document.getElementById('d-conclusion-status').classList.remove('filled');
  state.di = { checked:false, score:0, correct:0, wrong:0, breakdown:{t1:0,t2:0,t3:0,t4:0,t5:0}, answers:{}, conclusionFilled:false };
  buildDiPunnett();
  updateBadges(); saveProgress();
}

/* ================= BADGES ================= */
function updateBadges() {
  const bm = document.getElementById('badge-mono');
  const bd = document.getElementById('badge-di');
  if (state.mono.checked) { bm.textContent = `Selesai · Nilai ${state.mono.score}/50`; bm.classList.add('done'); }
  else { bm.textContent = 'Belum dikerjakan'; bm.classList.remove('done'); }
  if (state.di.checked)   { bd.textContent = `Selesai · Nilai ${state.di.score}/50`; bd.classList.add('done'); }
  else { bd.textContent = 'Belum dikerjakan'; bd.classList.remove('done'); }
}

/* ================= REPORT ================= */
function genSubmissionCode() {
  const n = (state.identity.name || 'XXX').replace(/\s/g,'').slice(0,3).toUpperCase() || 'XXX';
  const d = new Date();
  const stamp = d.getFullYear().toString().slice(2)
    + String(d.getMonth()+1).padStart(2,'0')
    + String(d.getDate()).padStart(2,'0');
  return `MCL-${n}-${stamp}`;
}

function renderReport() {
  const id = state.identity;
  document.getElementById('report-identity').innerHTML = `
    <p><b>Nama:</b> ${id.name||'-'}</p>
    <p><b>Kelas:</b> ${id.class||'-'}</p>
    <p><b>Nomor Absen:</b> ${id.absen||'-'}</p>
    <p><b>Sekolah:</b> ${id.school||'-'}</p>
    <p><b>Tanggal:</b> ${state.startDate ? new Date(state.startDate).toLocaleDateString('id-ID') : '-'}</p>`;

  // Tampilkan nilai per lab atau "belum dikerjakan"
  document.getElementById('report-mono-score').textContent =
    state.mono.checked ? `${state.mono.score}/50` : 'belum dikerjakan';
  document.getElementById('report-di-score').textContent =
    state.di.checked ? `${state.di.score}/50` : 'belum dikerjakan';

  // Total: hanya jika kedua lab sudah dikerjakan
  if (state.mono.checked && state.di.checked) {
    const total = state.mono.score + state.di.score;
    document.getElementById('report-total').textContent = `${total}/100`;
  } else {
    document.getElementById('report-total').textContent = 'belum dikerjakan';
  }

  document.getElementById('report-correct').textContent = (state.mono.correct||0) + (state.di.correct||0);
  document.getElementById('report-wrong').textContent   = (state.mono.wrong||0)   + (state.di.wrong||0);

  let status;
  if (!state.mono.checked && !state.di.checked) status = 'BELUM SELESAI';
  else if (!state.mono.checked || !state.di.checked) status = 'SEBAGIAN SELESAI';
  else {
    const total = state.mono.score + state.di.score;
    status = total >= 75 ? 'SELESAI · TUNTAS' : 'SELESAI · PERLU PERBAIKAN';
  }
  document.getElementById('report-status').textContent = status;
  document.getElementById('report-code').textContent = genSubmissionCode();
}

/* ================= DOWNLOAD PDF ================= */
function downloadPDF() {
  if (!state.mono.checked && !state.di.checked) {
    alert('Selesaikan minimal satu laboratorium dan periksa jawaban terlebih dahulu!');
    return;
  }
  if (!state.identity.name || !state.identity.class) {
    alert('Nama dan Kelas wajib diisi sebelum mengunduh PDF.');
    return;
  }

  const id = state.identity;
  const m = state.mono.answers || {};
  const d = state.di.answers || {};
  const bm = state.mono.breakdown || {};
  const bd = state.di.breakdown || {};

  const punnettTable = (grid, headers) => {
    let html = '<table style="border-collapse:collapse; width:100%; margin:10px 0; font-size:11px;">';
    html += '<tr><th style="border:1px solid #999; padding:6px; background:#e0d7ff;">×</th>';
    headers.forEach(h => html += `<th style="border:1px solid #999; padding:6px; background:#e0d7ff;">${h||''}</th>`);
    html += '</tr>';
    grid.forEach((row, i) => {
      html += `<tr><th style="border:1px solid #999; padding:6px; background:#e0d7ff;">${headers[i]||''}</th>`;
      row.forEach(cell => html += `<td style="border:1px solid #999; padding:6px; text-align:center;">${cell||''}</td>`);
      html += '</tr>';
    });
    return html + '</table>';
  };

  const monoF1 = [[m.punnettF1?.[0], m.punnettF1?.[1]],[m.punnettF1?.[2], m.punnettF1?.[3]]];
  const monoF2 = [[m.punnettF2?.[0], m.punnettF2?.[1]],[m.punnettF2?.[2], m.punnettF2?.[3]]];
  const diGrid = d.punnett || [['','','',''],['','','',''],['','','',''],['','','','']];
  const diHeaders = (d.gamets || ['','','','']).map(g => normalizeGeno(g));

  const totalScore = (state.mono.checked && state.di.checked) ? (state.mono.score + state.di.score) : null;

  const monoScoreLine = state.mono.checked ? `${state.mono.score}/50` : 'belum dikerjakan';
  const diScoreLine   = state.di.checked   ? `${state.di.score}/50`   : 'belum dikerjakan';
  const totalScoreLine = totalScore !== null ? `${totalScore}/100` : 'belum dikerjakan (kedua lab belum selesai)';

  const html = `
  <div style="font-family:Arial,sans-serif; color:#222; padding:20px; font-size:12px; line-height:1.5;">
    <h2 style="text-align:center; color:#5b4bcf; margin-bottom:4px;">MENDEL CROSSING LAB</h2>
    <h3 style="text-align:center; margin-top:0;">LAPORAN PRAKTIKUM PEWARISAN SIFAT</h3>
    <hr>
    <p><b>Nama:</b> ${id.name||'-'}</p>
    <p><b>Kelas:</b> ${id.class||'-'}</p>
    <p><b>Nomor Absen:</b> ${id.absen||'-'}</p>
    <p><b>Sekolah:</b> ${id.school||'-'}</p>
    <p><b>Tanggal:</b> ${state.startDate ? new Date(state.startDate).toLocaleDateString('id-ID') : '-'}</p>
    <p><b>Kode Pengumpulan:</b> ${genSubmissionCode()}</p>
    <hr>

    <h3 style="color:#5b4bcf;">BAGIAN 1: PERSILANGAN MONOHIBRID</h3>
    <p><b>Kasus:</b> Kelinci hitam BB × Kelinci putih bb</p>
    <p><b>Gamet Parental:</b> ${m.g1||'—'} dan ${m.g2||'—'}</p>
    <p><b>Genotipe F1:</b> ${m.f1_geno||'—'} | <b>Fenotipe F1:</b> ${m.f1_feno||'—'}</p>
    <p><b>Kotak Punnett F1:</b> (atas = gamet induk bb, samping = gamet induk BB)</p>
    ${punnettTable(monoF1, ['b','b'])}
    <p><b>Gamet F1:</b> ${m.g3||'—'} dan ${m.g4||'—'}</p>
    <p><b>Kotak Punnett F2:</b></p>
    ${punnettTable(monoF2, [normalizeGeno(m.g3||'?'), normalizeGeno(m.g4||'?')])}
    <p><b>Perbandingan Genotipe:</b> ${m.ratio_geno||'—'}</p>
    <p><b>Perbandingan Fenotipe:</b> ${m.ratio_feno||'—'}</p>
    <p><b>Kesimpulan siswa:</b> ${m.conclusion||'—'}</p>
    <p style="background:#fff3d4; padding:8px; border-left:4px solid #f39c12;">
      <b>Nilai Monohibrid:</b> ${monoScoreLine}
      ${state.mono.checked ? `<br><small>T1:${bm.t1||0}/10 · T2:${bm.t2||0}/10 · T3:${bm.t3||0}/20 · T4:${bm.t4||0}/10</small>` : ''}
      <br><small>⚠️ Kesimpulan dinilai oleh guru.</small>
    </p>
    <hr>

    <h3 style="color:#5b4bcf;">BAGIAN 2: PERSILANGAN DIHIBRID</h3>
    <p><b>Kasus:</b> Biji jagung YYSS × yyss</p>
    <p><b>Gamet Parental:</b> ${d.g1||'—'} dan ${d.g2||'—'}</p>
    <p><b>Genotipe F1:</b> ${d.f1_geno||'—'} | <b>Fenotipe F1:</b> ${d.f1_feno||'—'}</p>
    <p><b>4 Gamet F1:</b> ${(d.gamets||[]).join(', ')||'—'}</p>
    <p><b>Tabel Punnett 4×4:</b></p>
    ${punnettTable(diGrid, diHeaders)}
    <p><b>Pengelompokan Fenotipe:</b></p>
    <ul style="margin:6px 0 6px 20px;">
      <li>Kuning Halus: ${d.fen?.kh||0}</li>
      <li>Kuning Keriput: ${d.fen?.kk||0}</li>
      <li>Putih Halus: ${d.fen?.ph||0}</li>
      <li>Putih Keriput: ${d.fen?.pk||0}</li>
    </ul>
    <p><b>Rasio Fenotipe:</b> ${d.ratio||'—'}</p>
    <p><b>Analisis Genotipe F2 (opsional):</b> ${Object.entries(d.genotypes||{}).filter(([k,v])=>v>0).map(([k,v])=>`${k}=${v}`).join(', ')||'—'}</p>
    <p><b>Kesimpulan siswa:</b> ${d.conclusion||'—'}</p>
    <p style="background:#fff3d4; padding:8px; border-left:4px solid #f39c12;">
      <b>Nilai Dihibrid:</b> ${diScoreLine}
      ${state.di.checked ? `<br><small>T1:${bd.t1||0}/5 · T2:${bd.t2||0}/8 · T3:${bd.t3||0}/8 · T4:${bd.t4||0}/16 · T5:${bd.t5||0}/13</small>` : ''}
      <br><small>⚠️ Kesimpulan &amp; Analisis Genotipe dinilai oleh guru.</small>
    </p>
    <hr>

    <h3 style="color:#5b4bcf;">BAGIAN 3: REKAPITULASI</h3>
    <p><b>Nilai Monohibrid:</b> ${monoScoreLine}</p>
    <p><b>Nilai Dihibrid:</b> ${diScoreLine}</p>
    <p><b>Nilai Total:</b> ${totalScoreLine}</p>
    <p><b>Jumlah Benar:</b> ${(state.mono.correct||0)+(state.di.correct||0)}</p>
    <p><b>Jumlah Salah:</b> ${(state.mono.wrong||0)+(state.di.wrong||0)}</p>
    <p><b>Status:</b> ${
      (!state.mono.checked && !state.di.checked) ? 'BELUM SELESAI' :
      (!state.mono.checked || !state.di.checked) ? 'SEBAGIAN SELESAI' :
      (state.mono.score + state.di.score >= 75 ? 'TUNTAS' : 'PERLU PERBAIKAN')
    }</p>
    <hr>
    <p style="background:#fff3d4; padding:10px; border-radius:6px; font-size:11px;">
      ⚠️ <b>Catatan untuk Guru:</b> Nilai di atas adalah nilai otomatis untuk soal objektif (gamet, Punnett, rasio).
      Bagian <b>Kesimpulan</b> dan <b>Analisis Genotipe F2</b> <u>BELUM dinilai</u> dan perlu diperiksa oleh guru.
    </p>
    <p style="background:#e0d7ff; padding:10px; border-radius:6px; font-size:11px; color:#3a2ba0;">
      📤 <b>Petunjuk:</b> Unduh PDF lalu kirim ke guru lewat WhatsApp/Google Classroom.
    </p>
    <div style="margin-top:30px; display:flex; justify-content:space-between;">
      <div>Tanda Tangan Siswa:<br><br><br>___________________</div>
      <div>Tanda Tangan Guru:<br><br><br>___________________</div>
    </div>
  </div>`;

  const safeName = (id.name||'Siswa').replace(/\s/g,'_');
  const safeClass = (id.class||'Kelas').replace(/\s/g,'_');
  const filename = `MENDEL_CROSSING_LAB_${safeName}_${safeClass}.pdf`;

  if (typeof html2pdf === 'undefined') {
    alert('Pustaka PDF belum siap. Periksa koneksi internet lalu muat ulang halaman.');
    return;
  }

  html2pdf().set({
    margin: 10, filename,
    image: { type:'jpeg', quality:0.98 },
    html2canvas: { scale:2, useCORS:true },
    jsPDF: { unit:'mm', format:'a4', orientation:'portrait' }
  }).fromHTML(html).save();
}

/* ================= INIT ================= */
window.addEventListener('DOMContentLoaded', () => {
  loadProgress();
  syncMonoF1Header();
  syncMonoF2Header();
  buildDiPunnett();
  updateBadges();

  if (state.identity.name) {
    document.getElementById('student-greeting').textContent =
      `Halo, ${state.identity.name} (${state.identity.class})! 👋`;
  } else {
    document.getElementById('student-greeting').textContent = '';
  }

  document.querySelectorAll('.menu-card').forEach(card => {
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    });
  });

  setInterval(() => { if (state.identity.name) saveProgress(); }, 20000);

  if (document.getElementById('m-conclusion').value.trim().length >= 10)
    markConclusion('mono');
  if (document.getElementById('d-conclusion').value.trim().length >= 10)
    markConclusion('di');
});