/* ============================================================
   MENDEL CROSSING LAB — Final Script
   ============================================================ */

const STORAGE_KEY = 'mcl_state_v2';
const DI_ORDER = ['YS','Ys','yS','ys'];

let state = {
  identity: { name:'', class:'', absen:'', school:'' },
  mono: { checked:false, score:0, correct:0, wrong:0, breakdown:{t1:0,t2:0,t3:0,t4:0}, answers:{}, conclusionFilled:false },
  di:   { checked:false, score:0, correct:0, wrong:0, breakdown:{t1:0,t2:0,t3:0,t4:0,t5:0}, answers:{}, conclusionFilled:false },
  startDate: null
};

/* ================= NAVIGASI ================= */
function goTo(pageId) {
  const target = document.getElementById(pageId);
  if (!target) { console.warn('Halaman tidak ditemukan:', pageId); return; }

  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  target.classList.add('active');

  // Reset scroll ke atas dengan aman
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;

  // Aksi per halaman
  if (pageId === 'page-mono') { syncMonoHeader(); syncMonoF2Header(); }
  if (pageId === 'page-di')   { buildDiPunnett(); }
  if (pageId === 'page-result') renderReport();
}

/* ================= IDENTITAS ================= */
function saveIdentity(e) {
  e.preventDefault();
  state.identity = {
    name:   document.getElementById('inp-name').value.trim(),
    class:  document.getElementById('inp-class').value.trim(),
    absen:  document.getElementById('inp-absen').value.trim(),
    school: document.getElementById('inp-school').value.trim()
  };
  state.startDate = state.startDate || new Date().toISOString();
  document.getElementById('student-greeting').textContent =
    `Halo, ${state.identity.name} (${state.identity.class})! 👋`;
  saveProgress();
  goTo('page-menu');
}

/* ================= NORMALISASI GENOTIPE ================= */
function normalizeGeno(str) {
  if (!str) return '';
  str = str.replace(/\s+/g,'').replace(/[^A-Za-z]/g,'');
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
function eqGeno(a,b) { return normalizeGeno(a) === normalizeGeno(b) && normalizeGeno(a) !== ''; }

/* ================= MONOHIBRID: HEADER AUTO ================= */
function syncMonoHeader() {
  const g1 = normalizeGeno(document.getElementById('m-g1').value) || '?';
  const g2 = normalizeGeno(document.getElementById('m-g2').value) || '?';
  const t = document.getElementById('punnett-f1');
  if (!t) return;

  // Simpan isi kotak yang sudah ada
  const prev = ['f1-1','f1-2','f1-3','f1-4'].map(id => document.getElementById(id)?.value || '');

  t.innerHTML = `
    <tr><th>×</th><th class="${g1!=='?'?'auto-filled':''}">${g1}</th><th class="${g2!=='?'?'auto-filled':''}">${g2}</th></tr>
    <tr><th class="${g1!=='?'?'auto-filled':''}">${g1}</th>
      <td><input id="f1-1" class="punnett-input" maxlength="4"></td>
      <td><input id="f1-2" class="punnett-input" maxlength="4"></td></tr>
    <tr><th class="${g2!=='?'?'auto-filled':''}">${g2}</th>
      <td><input id="f1-3" class="punnett-input" maxlength="4"></td>
      <td><input id="f1-4" class="punnett-input" maxlength="4"></td></tr>`;

  prev.forEach((v,i) => { const el = document.getElementById('f1-'+(i+1)); if (el) el.value = v; });
}

function syncMonoF2Header() {
  const g3 = normalizeGeno(document.getElementById('m-g3').value) || '?';
  const g4 = normalizeGeno(document.getElementById('m-g4').value) || '?';
  const t = document.getElementById('punnett-f2');
  if (!t) return;

  const prev = ['f2-1','f2-2','f2-3','f2-4'].map(id => document.getElementById(id)?.value || '');

  t.innerHTML = `
    <tr><th>×</th><th class="${g3!=='?'?'auto-filled':''}">${g3}</th><th class="${g4!=='?'?'auto-filled':''}">${g4}</th></tr>
    <tr><th class="${g3!=='?'?'auto-filled':''}">${g3}</th>
      <td><input id="f2-1" class="punnett-input" maxlength="4"></td>
      <td><input id="f2-2" class="punnett-input" maxlength="4"></td></tr>
    <tr><th class="${g4!=='?'?'auto-filled':''}">${g4}</th>
      <td><input id="f2-3" class="punnett-input" maxlength="4"></td>
      <td><input id="f2-4" class="punnett-input" maxlength="4"></td></tr>`;

  prev.forEach((v,i) => { const el = document.getElementById('f2-'+(i+1)); if (el) el.value = v; });
}

/* ================= DIHIBRID: PUNNETT ================= */
function getDiGametsForPunnett() {
  const raw = ['d-g3a','d-g3b','d-g3c','d-g3d']
    .map(id => normalizeGeno(document.getElementById(id)?.value || ''))
    .filter(Boolean);
  const hasAll = DI_ORDER.every(g => raw.includes(g));
  if (hasAll) return DI_ORDER;
  return DI_ORDER; // tetap pakai urutan konsisten
}

function buildDiPunnett() {
  const t = document.getElementById('punnett-di');
  if (!t) return;
  const gamets = getDiGametsForPunnett();

  const prev = [];
  for (let r=0; r<4; r++) {
    prev[r] = [];
    for (let c=0; c<4; c++) prev[r][c] = document.getElementById('di-c'+r+'-'+c)?.value || '';
  }

  let html = '<tr><th>×</th>';
  gamets.forEach(g => html += `<th class="auto-filled">${g}</th>`);
  html += '</tr>';
  for (let r=0; r<4; r++) {
    html += `<tr><th class="auto-filled">${gamets[r]}</th>`;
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

/* ================= CHECK MONOHIBRID ================= */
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

  // Tahap 1 (10)
  let t1 = 0;
  const g1ok = eqGeno(A.g1,'B');
  const g2ok = eqGeno(A.g2,'b');
  if (g1ok) t1 += 5;
  if (g2ok) t1 += 5;
  items.push({ ok:g1ok, msg:`Gamet Induk 1 (BB) = ${A.g1||'—'}`, hint:'Homozigot BB → gamet B.' });
  items.push({ ok:g2ok, msg:`Gamet Induk 2 (bb) = ${A.g2||'—'}`, hint:'Homozigot bb → gamet b.' });

  // Tahap 2 (25): 4 kotak × 4 = 16, + genotipe 4, + fenotipe 5
  let t2 = 0;
  A.punnettF1.forEach((v,i) => {
    const ok = eqGeno(v,'Bb');
    if (ok) t2 += 4;
    items.push({ ok, msg:`Kotak F1 #${i+1} = ${v||'—'}`, hint:'B + b = Bb.' });
  });
  const f1gOk = eqGeno(A.f1_geno,'Bb');
  if (f1gOk) t2 += 4;
  const f1fOk = /hitam/i.test(A.f1_feno);
  if (f1fOk) t2 += 5;
  items.push({ ok:f1gOk, msg:`Genotipe F1 = ${A.f1_geno||'—'}`, hint:'Semua Bb.' });
  items.push({ ok:f1fOk, msg:`Fenotipe F1 = ${A.f1_feno||'—'}`, hint:'Bb → bulu hitam.' });

  // Tahap 3 (15): 7 + 8
  let t3 = 0;
  const g3ok = eqGeno(A.g3,'B') || eqGeno(A.g3,'b');
  const g4ok = eqGeno(A.g4,'B') || eqGeno(A.g4,'b');
  if (g3ok) t3 += 7;
  if (g4ok) t3 += 8;
  items.push({ ok:g3ok, msg:`Gamet Induk 1 (Bb) = ${A.g3||'—'}`, hint:'Bb → gamet B atau b.' });
  items.push({ ok:g4ok, msg:`Gamet Induk 2 (Bb) = ${A.g4||'—'}`, hint:'Bb → gamet B atau b.' });

  // Tahap 4 (50): 4 kotak × 6 = 24, + rasio geno 10, + rasio feno 10, + kesimpulan 6
  let t4 = 0;
  const expectedF2 = ['BB','Bb','Bb','bb'];
  A.punnettF2.forEach((v,i) => {
    const ok = eqGeno(v, expectedF2[i]);
    if (ok) t4 += 6;
    items.push({ ok, msg:`Kotak F2 #${i+1} = ${v||'—'}`, hint:`Seharusnya ${expectedF2[i]}.` });
  });
  const rgOk = /^1\s*:\s*2\s*:\s*1$/i.test(A.ratio_geno.replace(/\s/g,''));
  if (rgOk) t4 += 10;
  const rfOk = /^3\s*:\s*1$/i.test(A.ratio_feno.replace(/\s/g,''));
  if (rfOk) t4 += 10;
  const conOk = A.conclusion.length >= 10;
  if (conOk) t4 += 6;
  items.push({ ok:rgOk, msg:`Perbandingan Genotipe = ${A.ratio_geno||'—'}`, hint:'1:2:1' });
  items.push({ ok:rfOk, msg:`Perbandingan Fenotipe = ${A.ratio_feno||'—'}`, hint:'3:1' });
  items.push({ ok:conOk, msg:`Kesimpulan ${conOk?'sudah diisi (dinilai guru)':'belum diisi'}`, hint:'Tulis kesimpulan minimal satu kalimat.' });

  state.mono.breakdown = { t1, t2:Math.min(t2,25), t3, t4:Math.min(t4,50) };
  const score = state.mono.breakdown.t1 + state.mono.breakdown.t2 + state.mono.breakdown.t3 + state.mono.breakdown.t4;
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
    `<div class="feedback-item correct"><b>NILAI MONOHIBRID: ${score}/100</b>
      <br><small>T1: ${state.mono.breakdown.t1}/10 · T2: ${state.mono.breakdown.t2}/25 · T3: ${state.mono.breakdown.t3}/15 · T4: ${state.mono.breakdown.t4}/50</small></div>`);

  updateBadges();
  saveProgress();
}

/* ================= CHECK DIHIBRID ================= */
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

  // Tahap 1 (10)
  let t1 = 0;
  const g1ok = eqGeno(A.g1,'YS');
  const g2ok = eqGeno(A.g2,'ys');
  if (g1ok) t1 += 5;
  if (g2ok) t1 += 5;
  items.push({ ok:g1ok, msg:`Gamet Induk 1 (YYSS) = ${A.g1||'—'}`, hint:'YYSS → gamet YS.' });
  items.push({ ok:g2ok, msg:`Gamet Induk 2 (yyss) = ${A.g2||'—'}`, hint:'yyss → gamet ys.' });

  // Tahap 2 (15)
  let t2 = 0;
  const f1gOk = eqGeno(A.f1_geno,'YySs');
  if (f1gOk) t2 += 8;
  const f1fOk = /kuning.*halus/i.test(A.f1_feno);
  if (f1fOk) t2 += 7;
  items.push({ ok:f1gOk, msg:`Genotipe F1 = ${A.f1_geno||'—'}`, hint:'YySs.' });
  items.push({ ok:f1fOk, msg:`Fenotipe F1 = ${A.f1_feno||'—'}`, hint:'Kuning-halus (dominan keduanya).' });

  // Tahap 3 (15)
  const given = A.gamets.map(normalizeGeno).filter(Boolean);
  const matched = DI_ORDER.filter(g => given.includes(g)).length;
  const t3 = Math.round((matched/4) * 15);
  items.push({
    ok: matched === 4,
    msg: `Gamet F1 terisi: ${given.join(', ')||'—'} (${matched}/4 benar)`,
    hint: 'Gamet dari YySs: YS, Ys, yS, ys.'
  });

  // Tahap 4 (40)
  let cellOK = 0;
  for (let r=0; r<4; r++)
    for (let c=0; c<4; c++) {
      const expected = normalizeGeno(DI_ORDER[r] + DI_ORDER[c]);
      if (normalizeGeno(A.punnett[r][c]) === expected) cellOK++;
    }
  const t4 = Math.round((cellOK/16) * 40);
  items.push({
    ok: cellOK === 16,
    msg: `Kotak Punnett 4×4: ${cellOK}/16 benar`,
    hint: 'Gabungkan alel dari gamet baris & kolom. Contoh: YS + ys = YySs.'
  });

  // Tahap 5 (20)
  let t5 = 0;
  if (A.fen.kh === 9) t5 += 4;
  if (A.fen.kk === 3) t5 += 4;
  if (A.fen.ph === 3) t5 += 4;
  if (A.fen.pk === 1) t5 += 4;
  const ratioOk = /^9\s*:\s*3\s*:\s*3\s*:\s*1$/i.test(A.ratio.replace(/\s/g,''));
  if (ratioOk) t5 += 4;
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
    `<div class="feedback-item correct"><b>NILAI DIHIBRID: ${score}/100</b>
      <br><small>T1: ${t1}/10 · T2: ${t2}/15 · T3: ${t3}/15 · T4: ${t4}/40 · T5: ${t5}/20</small></div>`);

  updateBadges();
  saveProgress();
}

/* ================= LOCALSTORAGE ================= */
function collectAllInputs() {
  const data = { identity: state.identity, mono:{}, di:{}, meta:{} };
  const ids = [
    'm-g1','m-g2','m-f1-geno','m-f1-feno','m-g3','m-g4',
    'm-ratio-geno','m-ratio-feno','m-conclusion',
    'f1-1','f1-2','f1-3','f1-4','f2-1','f2-2','f2-3','f2-4',
    'd-g1','d-g2','d-f1-geno','d-f1-feno','d-g3a','d-g3b','d-g3c','d-g3d',
    'd-fen-kh','d-fen-kk','d-fen-ph','d-fen-pk','d-ratio','d-conclusion',
    'g-YYSS','g-YYSs','g-YYss','g-YySS','g-YySs','g-Yyss','g-yySS','g-yySs','g-yyss'
  ];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if (id.startsWith('d-') && !id.startsWith('d-c')) data.di[id] = el.value;
    else if (id.startsWith('m-') || id.startsWith('f1-') || id.startsWith('f2-')) data.mono[id] = el.value;
    else data.di[id] = el.value;
  });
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
    // Feedback tombol simpan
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
    // Restore input values
    const restore = (obj) => {
      if (!obj) return;
      Object.entries(obj).forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (el) el.value = val;
      });
    };
    // Simpan sementara ke DOM dulu sebelum header sync (supaya header konsisten)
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
  syncMonoHeader(); syncMonoF2Header();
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
  if (state.mono.checked) { bm.textContent = `Selesai · Nilai ${state.mono.score}/100`; bm.classList.add('done'); }
  if (state.di.checked)   { bd.textContent = `Selesai · Nilai ${state.di.score}/100`; bd.classList.add('done'); }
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
  document.getElementById('report-mono-score').textContent = state.mono.checked ? state.mono.score : 'Belum';
  document.getElementById('report-di-score').textContent   = state.di.checked   ? state.di.score   : 'Belum';
  document.getElementById('report-correct').textContent = (state.mono.correct||0) + (state.di.correct||0);
  document.getElementById('report-wrong').textContent   = (state.mono.wrong||0)   + (state.di.wrong||0);
  const final = (state.mono.checked && state.di.checked) ? Math.round((state.mono.score+state.di.score)/2) : '-';
  document.getElementById('report-final').textContent = final;
  document.getElementById('report-status').textContent =
    (state.mono.checked && state.di.checked)
      ? (final >= 75 ? 'SELESAI · TUNTAS' : 'SELESAI · PERLU PERBAIKAN')
      : 'BELUM SELESAI';
  document.getElementById('report-code').textContent = genSubmissionCode();
}

/* ================= DOWNLOAD PDF ================= */
function downloadPDF() {
  if (!state.mono.checked || !state.di.checked) {
    alert('Selesaikan kedua laboratorium dan periksa jawaban terlebih dahulu!');
    return;
  }
  // Ambil langsung dari state (hasil check terakhir)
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
    <p><b>Kotak Punnett F1:</b></p>
    ${punnettTable(monoF1, [normalizeGeno(m.g1||'?'), normalizeGeno(m.g2||'?')])}
    <p><b>Gamet F1:</b> ${m.g3||'—'} dan ${m.g4||'—'}</p>
    <p><b>Kotak Punnett F2:</b></p>
    ${punnettTable(monoF2, [normalizeGeno(m.g3||'?'), normalizeGeno(m.g4||'?')])}
    <p><b>Perbandingan Genotipe:</b> ${m.ratio_geno||'—'}</p>
    <p><b>Perbandingan Fenotipe:</b> ${m.ratio_feno||'—'}</p>
    <p><b>Kesimpulan siswa:</b> ${m.conclusion||'—'}</p>
    <p style="background:#fff3d4; padding:8px; border-left:4px solid #f39c12;">
      <b>Nilai Monohibrid:</b> ${bm.t1||0}+${bm.t2||0}+${bm.t3||0}+${bm.t4||0} = <b>${state.mono.score}/100</b>
      <br><small>T1:${bm.t1||0}/10 · T2:${bm.t2||0}/25 · T3:${bm.t3||0}/15 · T4:${bm.t4||0}/50</small>
    </p>
    <hr>

    <h3 style="color:#5b4bcf;">BAGIAN 2: PERSILANGAN DIHIBRID</h3>
    <p><b>Kasus:</b> Biji jagung YYSS × yyss</p>
    <p><b>Gamet Parental:</b> ${d.g1||'—'} dan ${d.g2||'—'}</p>
    <p><b>Genotipe F1:</b> ${d.f1_geno||'—'} | <b>Fenotipe F1:</b> ${d.f1_feno||'—'}</p>
    <p><b>4 Gamet F1:</b> ${(d.gamets||[]).join(', ')||'—'}</p>
    <p><b>Tabel Punnett 4×4:</b></p>
    ${punnettTable(diGrid, DI_ORDER)}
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
      <b>Nilai Dihibrid:</b> ${bd.t1||0}+${bd.t2||0}+${bd.t3||0}+${bd.t4||0}+${bd.t5||0} = <b>${state.di.score}/100</b>
      <br><small>T1:${bd.t1||0}/10 · T2:${bd.t2||0}/15 · T3:${bd.t3||0}/15 · T4:${bd.t4||0}/40 · T5:${bd.t5||0}/20</small>
    </p>
    <hr>

    <h3 style="color:#5b4bcf;">BAGIAN 3: REKAPITULASI</h3>
    <p><b>Nilai Monohibrid:</b> ${state.mono.score}/100</p>
    <p><b>Nilai Dihibrid:</b> ${state.di.score}/100</p>
    <p><b>Nilai Akhir:</b> ${Math.round((state.mono.score+state.di.score)/2)}/100</p>
    <p><b>Jumlah Benar:</b> ${(state.mono.correct||0)+(state.di.correct||0)}</p>
    <p><b>Jumlah Salah:</b> ${(state.mono.wrong||0)+(state.di.wrong||0)}</p>
    <p><b>Status:</b> ${((state.mono.score+state.di.score)/2)>=75?'TUNTAS':'PERLU PERBAIKAN'}</p>
    <hr>
    <p style="background:#fff3d4; padding:10px; border-radius:6px; font-size:11px;">
      ⚠️ <b>Catatan untuk Guru:</b> Nilai di atas adalah nilai otomatis untuk soal objektif (gamet, Punnett, rasio).
      Bagian <b>Kesimpulan</b> siswa <u>BELUM dinilai</u> dan perlu diperiksa serta diberi nilai oleh guru.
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
  syncMonoHeader();
  syncMonoF2Header();
  buildDiPunnett();
  updateBadges();

  if (state.identity.name) {
    document.getElementById('student-greeting').textContent =
      `Halo, ${state.identity.name} (${state.identity.class})! 👋`;
  } else {
    document.getElementById('student-greeting').textContent = '';
  }

  // Keyboard support untuk menu-card (aksesibilitas)
  document.querySelectorAll('.menu-card').forEach(card => {
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    });
  });

  // Auto save setiap 20 detik jika ada identitas
  setInterval(() => { if (state.identity.name) saveProgress(); }, 20000);

  // Reset status kesimpulan saat load
  if (document.getElementById('m-conclusion').value.trim().length >= 10)
    markConclusion('mono');
  if (document.getElementById('d-conclusion').value.trim().length >= 10)
    markConclusion('di');
});