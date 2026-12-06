/* ============================================================
   MENDEL CROSSING LAB — Logika Aplikasi
   ============================================================ */

const STORAGE_KEY = 'mcl_state_v8';
const DI_ORDER = ['YS','Ys','yS','ys'];

let state = {
  identity: { name:'', class:'', absen:'', school:'' },
  mono: { submitted:false, score:0, correct:0, wrong:0 },
  di:   { submitted:false, score:0, correct:0, wrong:0 },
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

  if (pageId === 'page-mono') { buildMonoPunnettF2(); applyLock('mono'); }
  if (pageId === 'page-di')   { buildDiPunnett(); applyLock('di'); }
  if (pageId === 'page-result') renderKartuHasil();
}

/* ================= IDENTITAS ================= */
function saveIdentity(e) {
  e.preventDefault();
  const name = document.getElementById('inp-name').value.trim();
  const cls  = document.getElementById('inp-class').value.trim();
  if (!name || !cls) { alert('Nama dan Kelas wajib diisi.'); return; }
  state.identity = {
    name, class: cls,
    absen: document.getElementById('inp-absen').value.trim(),
    school: document.getElementById('inp-school').value.trim()
  };
  state.startDate = state.startDate || new Date().toISOString();
  document.getElementById('student-greeting').textContent =
    `Halo, ${state.identity.name} (${state.identity.class})! 👋`;
  saveProgress();
  goTo('page-menu');
}

/* ================= PARSING ================= */
function parseGametInput(raw) {
  if (!raw) return [];
  let s = raw.replace(/\bdan\b/gi, ' ');
  s = s.replace(/[^A-Za-z]/g, '');
  return s.split('');
}
function normalizeGeno(str) {
  if (!str) return '';
  str = String(str).replace(/[^A-Za-z]/g, '');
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
function parseGametList(raw, len) {
  const letters = parseGametInput(raw);
  if (len === 1) return letters;
  const out = [];
  for (let i = 0; i + len <= letters.length; i += len) out.push(letters.slice(i, i+len).join(''));
  return out;
}

/* ================= PUNNETT MONO ================= */
function buildMonoPunnettF2() {
  const t = document.getElementById('punnett-f2');
  if (!t) return;
  const gam3 = parseGametList(document.getElementById('m-g3').value, 1);
  const gam4 = parseGametList(document.getElementById('m-g4').value, 1);
  const prev = ['f2-1','f2-2','f2-3','f2-4'].map(id => document.getElementById(id)?.value || '');
  const h1a = normalizeGeno(gam3[0] || '') || '—';
  const h1b = normalizeGeno(gam3[1] || '') || (h1a !== '—' ? h1a : '—');
  const h2a = normalizeGeno(gam4[0] || '') || '—';
  const h2b = normalizeGeno(gam4[1] || '') || (h2a !== '—' ? h2a : '—');

  t.innerHTML = `
    <tr><th>×</th><th>${h1a}</th><th>${h1b}</th></tr>
    <tr><th>${h2a}</th>
      <td><input id="f2-1" class="punnett-input" maxlength="4"></td>
      <td><input id="f2-2" class="punnett-input" maxlength="4"></td></tr>
    <tr><th>${h2b}</th>
      <td><input id="f2-3" class="punnett-input" maxlength="4"></td>
      <td><input id="f2-4" class="punnett-input" maxlength="4"></td></tr>`;
  prev.forEach((v,i) => { const el = document.getElementById('f2-'+(i+1)); if (el) el.value = v; });
  applyLock('mono');
}

/* ================= PUNNETT DI ================= */
function buildDiPunnett() {
  const t = document.getElementById('punnett-di');
  if (!t) return;
  const gamets = ['d-g3a','d-g3b','d-g3c','d-g3d']
    .map(id => normalizeGeno(document.getElementById(id)?.value || ''));
  const headers = gamets.map(g => g || '—');
  const prev = [];
  for (let r=0; r<4; r++) {
    prev[r] = [];
    for (let c=0; c<4; c++) prev[r][c] = document.getElementById('di-c'+r+'-'+c)?.value || '';
  }
  let html = '<tr><th>×</th>';
  headers.forEach(h => html += `<th>${h}</th>`);
  html += '</tr>';
  for (let r=0; r<4; r++) {
    html += `<tr><th>${headers[r]}</th>`;
    for (let c=0; c<4; c++) html += `<td><input id="di-c${r}-${c}" class="punnett-input" maxlength="4"></td>`;
    html += '</tr>';
  }
  t.innerHTML = html;
  for (let r=0; r<4; r++) for (let c=0; c<4; c++) {
    const el = document.getElementById('di-c'+r+'-'+c);
    if (el) el.value = prev[r][c];
  }
  applyLock('di');
}

/* ================= MARK CONCLUSION ================= */
function markConclusion(which) {
  const el = document.getElementById(which === 'mono' ? 'm-conclusion' : 'd-conclusion');
  const status = document.getElementById(which === 'mono' ? 'm-conclusion-status' : 'd-conclusion-status');
  const filled = el.value.trim().length >= 10;
  status.textContent = filled ? '✓ Sudah diisi' : 'Belum diisi';
  status.classList.toggle('filled', filled);
}

/* ================= COLLECT ================= */
function collectMonoAnswers() {
  return {
    g1: document.getElementById('m-g1').value.trim(),
    g2: document.getElementById('m-g2').value.trim(),
    f1_geno: document.getElementById('m-f1-geno').value.trim(),
    f1_feno: document.getElementById('m-f1-feno').value.trim(),
    g3: document.getElementById('m-g3').value.trim(),
    g4: document.getElementById('m-g4').value.trim(),
    punnettF2: ['f2-1','f2-2','f2-3','f2-4'].map(id => document.getElementById(id)?.value || ''),
    ratio_geno: document.getElementById('m-ratio-geno').value.trim(),
    ratio_feno: document.getElementById('m-ratio-feno').value.trim(),
    conclusion: document.getElementById('m-conclusion').value.trim()
  };
}
function collectDiAnswers() {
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
    conclusion: document.getElementById('d-conclusion').value.trim()
  };
  for (let r=0; r<4; r++) {
    A.punnett[r] = [];
    for (let c=0; c<4; c++) A.punnett[r][c] = document.getElementById('di-c'+r+'-'+c)?.value || '';
  }
  return A;
}

/* ================= HITUNG SKOR ================= */
function computeMonoScore(A) {
  let s = 0;
  const g1l = parseGametList(A.g1, 1);
  const g2l = parseGametList(A.g2, 1);
  if (g1l.length >= 1 && normalizeGeno(g1l[0]) === 'B') s += 5;
  if (g2l.length >= 1 && normalizeGeno(g2l[0]) === 'b') s += 5;
  const f1g = normalizeGeno(A.f1_geno);
  if (f1g === 'Bb' || /\bBb\b/.test(A.f1_geno)) s += 5;
  if (/hitam/i.test(A.f1_feno) && !/putih/i.test(A.f1_feno)) s += 5;
  const g3l = parseGametList(A.g3, 1).map(normalizeGeno);
  const g4l = parseGametList(A.g4, 1).map(normalizeGeno);
  if (['B','b'].every(x => g3l.includes(x))) s += 2;
  if (['B','b'].every(x => g4l.includes(x))) s += 2;
  const expF2 = ['BB','Bb','Bb','bb'];
  A.punnettF2.forEach((v,i) => { if (eqGeno(v, expF2[i])) s += 4; });
  if (A.ratio_geno.replace(/\s/g,'') === '1:2:1') s += 5;
  if (A.ratio_feno.replace(/\s/g,'') === '3:1') s += 5;
  return s;
}
function computeDiScore(A) {
  let s = 0;
  if (eqGeno(A.g1,'YS')) s += 2;
  if (eqGeno(A.g2,'ys')) s += 3;
  if (eqGeno(A.f1_geno,'YySs')) s += 4;
  if (/kuning.*halus/i.test(A.f1_feno) && !/putih/i.test(A.f1_feno)) s += 4;
  const givenG = A.gamets.map(normalizeGeno);
  DI_ORDER.forEach(g => { if (givenG.includes(g)) s += 2; });
  for (let r=0; r<4; r++) for (let c=0; c<4; c++) {
    const hr = givenG[r], hc = givenG[c];
    if (!hr || !hc) continue;
    const expected = normalizeGeno(hr + hc);
    if (normalizeGeno(A.punnett[r][c]) === expected) s += 1;
  }
  if (A.fen.kh === 9) s += 2;
  if (A.fen.kk === 3) s += 2;
  if (A.fen.ph === 3) s += 2;
  if (A.fen.pk === 1) s += 2;
  if (A.ratio.replace(/\s/g,'') === '9:3:3:1') s += 5;
  return s;
}

/* ================= COUNT CORRECT/WRONG ================= */
function countMono(A) {
  let c = 0, w = 0;
  const add = ok => ok ? c++ : w++;
  const g1l = parseGametList(A.g1, 1);
  const g2l = parseGametList(A.g2, 1);
  add(g1l.length >= 1 && normalizeGeno(g1l[0]) === 'B');
  add(g2l.length >= 1 && normalizeGeno(g2l[0]) === 'b');
  const f1g = normalizeGeno(A.f1_geno);
  add(f1g === 'Bb' || /\bBb\b/.test(A.f1_geno));
  add(/hitam/i.test(A.f1_feno) && !/putih/i.test(A.f1_feno));
  const g3l = parseGametList(A.g3, 1).map(normalizeGeno);
  const g4l = parseGametList(A.g4, 1).map(normalizeGeno);
  add(['B','b'].every(x => g3l.includes(x)));
  add(['B','b'].every(x => g4l.includes(x)));
  const expF2 = ['BB','Bb','Bb','bb'];
  A.punnettF2.forEach((v,i) => add(eqGeno(v, expF2[i])));
  add(A.ratio_geno.replace(/\s/g,'') === '1:2:1');
  add(A.ratio_feno.replace(/\s/g,'') === '3:1');
  return { correct:c, wrong:w };
}
function countDi(A) {
  let c = 0, w = 0;
  const add = ok => ok ? c++ : w++;
  add(eqGeno(A.g1,'YS'));
  add(eqGeno(A.g2,'ys'));
  add(eqGeno(A.f1_geno,'YySs'));
  add(/kuning.*halus/i.test(A.f1_feno) && !/putih/i.test(A.f1_feno));
  const givenG = A.gamets.map(normalizeGeno);
  DI_ORDER.forEach(g => add(givenG.includes(g)));
  for (let r=0; r<4; r++) for (let c2=0; c2<4; c2++) {
    const hr = givenG[r], hc = givenG[c2];
    if (!hr || !hc) { add(false); continue; }
    const expected = normalizeGeno(hr + hc);
    add(normalizeGeno(A.punnett[r][c2]) === expected);
  }
  add(A.fen.kh === 9);
  add(A.fen.kk === 3);
  add(A.fen.ph === 3);
  add(A.fen.pk === 1);
  add(A.ratio.replace(/\s/g,'') === '9:3:3:1');
  return { correct:c, wrong:w };
}

/* ================= KUMPULKAN ================= */
function kumpulkan(which) {
  if (which === 'mono' && state.mono.submitted) { alert('Jawaban Monohibrid sudah dikumpulkan.'); return; }
  if (which === 'di' && state.di.submitted) { alert('Jawaban Dihibrid sudah dikumpulkan.'); return; }

  const A = which === 'mono' ? collectMonoAnswers() : collectDiAnswers();
  const score = which === 'mono' ? computeMonoScore(A) : computeDiScore(A);
  const { correct, wrong } = which === 'mono' ? countMono(A) : countDi(A);

  if (which === 'mono') state.mono = { submitted:true, score, correct, wrong };
  else state.di = { submitted:true, score, correct, wrong };

  applyLock(which);
  updateBadges();
  saveProgress();

  const statusEl = document.getElementById('submit-status-' + which);
  if (statusEl) statusEl.textContent = '✅ Jawaban sudah dikumpulkan. Mengarahkan ke Kartu Hasil...';

  setTimeout(() => goTo('page-result'), 900);
}

/* ================= LOCK ================= */
function applyLock(which) {
  const submitted = which === 'mono' ? state.mono.submitted : state.di.submitted;
  const ids = which === 'mono'
    ? ['m-g1','m-g2','m-f1-geno','m-f1-feno','m-g3','m-g4','m-ratio-geno','m-ratio-feno','m-conclusion',
       'f2-1','f2-2','f2-3','f2-4']
    : ['d-g1','d-g2','d-f1-geno','d-f1-feno','d-g3a','d-g3b','d-g3c','d-g3d',
       'd-fen-kh','d-fen-kk','d-fen-ph','d-fen-pk','d-ratio','d-conclusion'];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.disabled = submitted;
  });
  if (which === 'di') {
    for (let r=0; r<4; r++) for (let c=0; c<4; c++) {
      const el = document.getElementById('di-c'+r+'-'+c);
      if (el) el.disabled = submitted;
    }
  }
  const btn = document.getElementById('btn-submit-' + which);
  if (btn) {
    btn.disabled = submitted;
    btn.textContent = submitted ? '✅ SUDAH DIKUMPULKAN' : '📤 SELESAI DAN KUMPULKAN';
  }
}

/* ================= STORAGE ================= */
function collectAllInputs() {
  const data = { identity: state.identity, mono:{}, di:{}, meta:{} };
  const monoIds = ['m-g1','m-g2','m-f1-geno','m-f1-feno','m-g3','m-g4',
                   'm-ratio-geno','m-ratio-feno','m-conclusion','f2-1','f2-2','f2-3','f2-4'];
  const diIds = ['d-g1','d-g2','d-f1-geno','d-f1-feno','d-g3a','d-g3b','d-g3c','d-g3d',
                 'd-fen-kh','d-fen-kk','d-fen-ph','d-fen-pk','d-ratio','d-conclusion'];
  monoIds.forEach(id => { const el = document.getElementById(id); if (el) data.mono[id] = el.value; });
  diIds.forEach(id => { const el = document.getElementById(id); if (el) data.di[id] = el.value; });
  for (let r=0; r<4; r++) for (let c=0; c<4; c++) {
    const el = document.getElementById('di-c'+r+'-'+c);
    if (el) data.di['di-c'+r+'-'+c] = el.value;
  }
  data.meta = { startDate: state.startDate, mono: state.mono, di: state.di };
  return data;
}
function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(collectAllInputs()));
    document.querySelectorAll('.btn-secondary').forEach(btn => {
      if (btn.textContent.includes('SIMPAN')) {
        const orig = btn.textContent;
        btn.textContent = '✓ Tersimpan';
        setTimeout(() => { btn.textContent = orig; }, 1200);
      }
    });
  } catch(e) {}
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
      if (data.meta.mono) state.mono = data.meta.mono;
      if (data.meta.di) state.di = data.meta.di;
    }
    const restore = obj => {
      if (!obj) return;
      Object.entries(obj).forEach(([id,val]) => {
        const el = document.getElementById(id);
        if (el) el.value = val;
      });
    };
    restore(data.mono);
    restore(data.di);
  } catch(e) {}
}

/* ================= RESET ================= */
function resetMono() {
  if (state.mono.submitted) { alert('Jawaban sudah dikumpulkan dan tidak bisa diubah.'); return; }
  const ids = ['m-g1','m-g2','m-f1-geno','m-f1-feno','m-g3','m-g4',
               'm-ratio-geno','m-ratio-feno','m-conclusion','f2-1','f2-2','f2-3','f2-4'];
  ids.forEach(id => { const el = document.getElementById(id); if (el) el.value=''; });
  document.getElementById('m-conclusion-status').textContent = 'Belum diisi';
  document.getElementById('m-conclusion-status').classList.remove('filled');
  buildMonoPunnettF2();
  saveProgress();
}
function resetDi() {
  if (state.di.submitted) { alert('Jawaban sudah dikumpulkan dan tidak bisa diubah.'); return; }
  const ids = ['d-g1','d-g2','d-f1-geno','d-f1-feno','d-g3a','d-g3b','d-g3c','d-g3d',
               'd-fen-kh','d-fen-kk','d-fen-ph','d-fen-pk','d-ratio','d-conclusion'];
  ids.forEach(id => { const el = document.getElementById(id); if (el) el.value=''; });
  for (let r=0; r<4; r++) for (let c=0; c<4; c++) {
    const el = document.getElementById('di-c'+r+'-'+c);
    if (el) el.value = '';
  }
  document.getElementById('d-conclusion-status').textContent = 'Belum diisi';
  document.getElementById('d-conclusion-status').classList.remove('filled');
  buildDiPunnett();
  saveProgress();
}

/* ================= BADGES ================= */
function updateBadges() {
  const bm = document.getElementById('badge-mono');
  const bd = document.getElementById('badge-di');
  if (state.mono.submitted) { bm.textContent = `Selesai · ${state.mono.score}/50`; bm.classList.add('done'); }
  else { bm.textContent = 'Belum dikerjakan'; bm.classList.remove('done'); }
  if (state.di.submitted) { bd.textContent = `Selesai · ${state.di.score}/50`; bd.classList.add('done'); }
  else { bd.textContent = 'Belum dikerjakan'; bd.classList.remove('done'); }
}

/* ================= KARTU HASIL ================= */
function kodePengumpulan() {
  const n = (state.identity.name || 'XXX').replace(/\s/g,'').slice(0,3).toUpperCase() || 'XXX';
  const d = new Date();
  const stamp = d.getFullYear().toString().slice(2)
    + String(d.getMonth()+1).padStart(2,'0')
    + String(d.getDate()).padStart(2,'0');
  return `MCL-${n}-${stamp}`;
}

function renderKartuHasil() {
  const kartu = document.getElementById('kartu-hasil');
  const id = state.identity;
  const bothDone = state.mono.submitted && state.di.submitted;
  const totalScore = bothDone ? (state.mono.score + state.di.score) : null;
  const totalBenar = (state.mono.correct||0) + (state.di.correct||0);
  const totalSalah = (state.mono.wrong||0) + (state.di.wrong||0);
  const tanggal = state.startDate ? new Date(state.startDate).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}) : '-';

  const monoStatus = state.mono.submitted
    ? `<span class="status-ok">✓ ${state.mono.score}/50</span>`
    : `<span class="status-no">belum dikerjakan</span>`;
  const diStatus = state.di.submitted
    ? `<span class="status-ok">✓ ${state.di.score}/50</span>`
    : `<span class="status-no">belum dikerjakan</span>`;

  const finalVal = bothDone ? `${totalScore}/100` : '—';

  kartu.innerHTML = `
    <div class="kartu-header">
      <h2>🧬 MENDEL CROSSING LAB</h2>
      <p>Kartu Hasil Praktikum</p>
    </div>
    <div class="kartu-body">
      <div class="kartu-identitas">
        <p><b>Nama:</b> ${id.name || '-'}</p>
        <p><b>Kelas:</b> ${id.class || '-'}</p>
        <p><b>No. Absen:</b> ${id.absen || '-'}</p>
        <p><b>Sekolah:</b> ${id.school || '-'}</p>
        <p><b>Tanggal:</b> ${tanggal}</p>
      </div>

      <div class="kartu-materi">
        <h4>Materi yang Dikerjakan</h4>
        <div class="materi-item"><span>🐇 Monohibrid</span>${monoStatus}</div>
        <div class="materi-item"><span>🌽 Dihibrid</span>${diStatus}</div>
      </div>

      <div class="kartu-nilai">
        <div class="box">
          <div class="label">Benar</div>
          <div class="val small">${bothDone ? totalBenar : '—'}</div>
        </div>
        <div class="box">
          <div class="label">Salah</div>
          <div class="val small">${bothDone ? totalSalah : '—'}</div>
        </div>
        <div class="box">
          <div class="label">Nilai Akhir</div>
          <div class="val">${finalVal}</div>
        </div>
      </div>

      ${!bothDone ? `<p class="grade-note">⚠️ Kartu ini belum final. Selesaikan kedua laboratorium untuk mendapatkan nilai akhir.</p>` : ''}
      <p class="grade-note">⚠️ Kesimpulan dinilai oleh guru (tidak dinilai otomatis).</p>
    </div>
    <div class="kartu-footer">
      Kode Pengumpulan: <span class="kartu-kode">${kodePengumpulan()}</span>
    </div>`;
}

/* ================= SHARE ================= */
function teksKartu() {
  const id = state.identity;
  const bothDone = state.mono.submitted && state.di.submitted;
  const totalScore = bothDone ? (state.mono.score + state.di.score) : null;
  const totalBenar = (state.mono.correct||0) + (state.di.correct||0);
  const totalSalah = (state.mono.wrong||0) + (state.di.wrong||0);
  const tanggal = state.startDate ? new Date(state.startDate).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}) : '-';

  return [
    '🧬 *MENDEL CROSSING LAB*',
    'Kartu Hasil Praktikum',
    '━━━━━━━━━━━━━━━',
    `👤 Nama: ${id.name||'-'}`,
    `🏫 Kelas: ${id.class||'-'}`,
    `🔢 No. Absen: ${id.absen||'-'}`,
    `🏫 Sekolah: ${id.school||'-'}`,
    `📅 Tanggal: ${tanggal}`,
    '━━━━━━━━━━━━━━━',
    '*Materi yang Dikerjakan:*',
    `🐇 Monohibrid: ${state.mono.submitted ? state.mono.score+'/50' : 'belum dikerjakan'}`,
    `🌽 Dihibrid: ${state.di.submitted ? state.di.score+'/50' : 'belum dikerjakan'}`,
    '━━━━━━━━━━━━━━━',
    `✅ Jumlah Benar: ${bothDone ? totalBenar : '-'}`,
    `❌ Jumlah Salah: ${bothDone ? totalSalah : '-'}`,
    `🏆 *NILAI AKHIR: ${bothDone ? totalScore+'/100' : 'belum final'}*`,
    '━━━━━━━━━━━━━━━',
    `Kode: ${kodePengumpulan()}`,
    '',
    '⚠️ Kesimpulan dinilai oleh guru.'
  ].join('\n');
}

function bagikanWhatsApp() {
  if (!state.mono.submitted && !state.di.submitted) {
    alert('Belum ada hasil. Selesaikan minimal satu laboratorium dulu.');
    return;
  }
  const text = encodeURIComponent(teksKartu());
  window.open('https://wa.me/?text=' + text, '_blank');
}

function salinHasil() {
  if (!state.mono.submitted && !state.di.submitted) {
    alert('Belum ada hasil untuk disalin.');
    return;
  }
  const text = teksKartu();
  const status = document.getElementById('copy-status');

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      status.textContent = '✅ Hasil disalin ke clipboard. Tempel di WhatsApp/GC.';
      setTimeout(() => { status.textContent = ''; }, 3000);
    }).catch(() => fallbackCopy(text, status));
  } else {
    fallbackCopy(text, status);
  }
}
function fallbackCopy(text, status) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    status.textContent = '✅ Hasil disalin.';
  } catch(e) {
    status.textContent = '❌ Gagal menyalin. Coba blok manual.';
  }
  document.body.removeChild(ta);
  setTimeout(() => { status.textContent = ''; }, 3000);
}

function simpanGambar() {
  if (!state.mono.submitted && !state.di.submitted) {
    alert('Belum ada hasil. Selesaikan minimal satu laboratorium dulu.');
    return;
  }
  const kartu = document.getElementById('kartu-hasil');
  const status = document.getElementById('copy-status');
  status.textContent = '⏳ Membuat gambar...';

  html2canvas(kartu, { scale:2, backgroundColor:'#ffffff', useCORS:true }).then(canvas => {
    const link = document.createElement('a');
    const safeName = (state.identity.name||'Siswa').replace(/\s/g,'_');
    const safeClass = (state.identity.class||'Kelas').replace(/\s/g,'_');
    link.download = `MENDEL_KARTU_${safeName}_${safeClass}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    status.textContent = '✅ Gambar kartu tersimpan.';
    setTimeout(() => { status.textContent = ''; }, 3000);
  }).catch(err => {
    console.error(err);
    status.textContent = '❌ Gagal membuat gambar.';
  });
}

/* ================= INIT ================= */
window.addEventListener('DOMContentLoaded', () => {
  loadProgress();
  buildMonoPunnettF2();
  buildDiPunnett();
  updateBadges();

  if (state.identity.name) {
    document.getElementById('student-greeting').textContent =
      `Halo, ${state.identity.name} (${state.identity.class})! 👋`;
  }

  document.querySelectorAll('.menu-card').forEach(card => {
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); }
    });
  });

  setInterval(() => { if (state.identity.name) saveProgress(); }, 20000);
});