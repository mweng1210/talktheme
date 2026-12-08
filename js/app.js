import { COLOR_GROUPS, IMAGE_GROUPS, IMAGE_BY_KEY, defaultTheme, parseColor, toAndroid, toCss, shade, sanitizeId } from './model.js';
import { fileToDataURL, loadImage } from './assets.js';
import { renderPreview } from './preview.js';
import { exportIos, exportAndroid, download } from './exporters.js';
import { importAny } from './importers.js';
import { icon } from './icons.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const h = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

let theme = defaultTheme();
let section = 'start';
let screen = 'friends';
let showAdv = false;

// ---------------- 저장 (IndexedDB) ----------------
const DB = 'talktheme', STORE = 'kv';
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function dbGet(k) { try { const d = await idb(); return await new Promise(r => { const q = d.transaction(STORE).objectStore(STORE).get(k); q.onsuccess = () => r(q.result); q.onerror = () => r(null); }); } catch { return null; } }
async function dbSet(k, v) { try { const d = await idb(); d.transaction(STORE, 'readwrite').objectStore(STORE).put(v, k); } catch { /* 저장 불가 환경 */ } }
let saveTimer;
function persist() { clearTimeout(saveTimer); saveTimer = setTimeout(() => dbSet('theme', theme), 400); }

// ---------------- 공통 ----------------
let previewTimer, previewSeq = 0;
function refreshPreview(now) {
  clearTimeout(previewTimer);
  const run = async () => { const seq = ++previewSeq; const tmp = document.createElement('div'); await renderPreview(tmp, theme, screen); if (seq === previewSeq) $('#phoneWrap').replaceChildren(...tmp.childNodes); };
  if (now) run(); else previewTimer = setTimeout(run, 60);
}
function changed() { persist(); refreshPreview(); }

function toast(msg, err) {
  const t = $('#toast'); t.textContent = msg; t.className = 'toast on' + (err ? ' err' : '');
  clearTimeout(toast._t); toast._t = setTimeout(() => { t.className = 'toast'; }, 2600);
}

function setScreen(s) {
  screen = s;
  $$('#previewTabs .chip').forEach(b => b.classList.toggle('active', b.dataset.screen === s));
  refreshPreview(true);
}

function go(sec) {
  section = sec;
  $$('#sidenav .nav-pill').forEach(b => b.classList.toggle('active', b.dataset.sec === sec));
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ---------------- 색 계산 ----------------
function mix(a, b, t) {
  const pa = parseColor(a), pb = parseColor(b);
  const ch = i => Math.round(parseInt(pa.hex.slice(i, i + 2), 16) * (1 - t) + parseInt(pb.hex.slice(i, i + 2), 16) * t);
  return '#' + [1, 3, 5].map(i => ch(i).toString(16).padStart(2, '0')).join('').toUpperCase();
}
function lum(hex) { const p = parseColor(hex); const [r, g, b] = [1, 3, 5].map(i => parseInt(p.hex.slice(i, i + 2), 16) / 255); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
const withA = (hex, a) => toAndroid(hex, a);

function applyPalette(base, accent, ink) {
  const dark = lum(base) < 0.4;
  const c = theme.colors;
  const soft = mix(ink, base, 0.28), press = mix(ink, base, 0.45), faint = mix(ink, base, 0.62);
  Object.assign(c, {
    bg: base, headerBg: base, bgSecondary: base, header: ink, title: ink, titlePressed: press,
    description: soft, descriptionPressed: press, paragraph: soft, paragraphPressed: press,
    sectionTitle: accent, border: withA(ink, 0.14), cell: '#00FFFFFF', cellPressed: withA(ink, 0.08),
    featurePrimary: soft, featurePrimaryPressed: press, tabText: faint, tabTextActive: ink,
    tabBarBg: '#00FFFFFF', tabIcon: faint, tabIconActive: accent, bannerBg: dark ? shade(base, 0.16) : ink, bannerLightBg: dark ? shade(base, 0.16) : ink,
    chatBg: dark ? shade(base, 0.05) : mix(base, accent, 0.12),
    bubbleMeFill: accent, bubbleMeText: lum(accent) > 0.62 ? ink : '#FFFFFF',
    bubbleYouFill: dark ? shade(base, 0.14) : '#FFFFFF', bubbleYouText: dark ? '#F2F2F2' : ink,
    unread: accent, inputBg: dark ? shade(base, 0.07) : '#FFFFFF', inputText: dark ? '#F2F2F2' : '#191919',
    inputField: dark ? '#1AFFFFFF' : '#0F000000', inputMenuIcon: accent, inputMenuIconPressed: shade(accent, -0.18),
    sendBg: accent, sendBgPressed: shade(accent, -0.15), sendIcon: lum(accent) > 0.62 ? ink : '#FFFFFF', sendIconPressed: lum(accent) > 0.62 ? ink : mix('#FFFFFF', accent, 0.2),
    passcodeBg: dark ? base : mix(base, accent, 0.18), passcodeText: ink, keypadBg: dark ? shade(base, 0.05) : mix(base, '#FFFFFF', 0.6),
    keypadText: ink, keypadPressedText: faint, keypadPressedBg: withA(accent, 0.3), patternLine: mix(accent, base, 0.35),
    notiBg: dark ? shade(base, 0.1) : mix(base, accent, 0.1), notiBgPressed: dark ? shade(base, 0.18) : mix(base, accent, 0.22),
    notiName: ink, notiMessage: soft, shareBg: dark ? shade(base, 0.08) : mix(base, '#FFFFFF', 0.6), shareText: ink, shareButton: accent,
  });
  theme.meta.dark = dark;
  theme.palette = { base, accent, ink };
}

const PRESETS = [
  ['블루', '#F2F6FF', '#2E6BF6', '#14233B'],
  ['복숭아', '#FFF1EA', '#FF8A65', '#4E342E'],
  ['민트', '#EAF8F3', '#22B07D', '#1F3A33'],
  ['라벤더', '#F3EFFF', '#8E7CF0', '#2F2A4A'],
  ['레몬', '#FFFBE3', '#F2B300', '#3D3420'],
  ['하늘', '#EAF4FF', '#4A90E2', '#1E2F45'],
  ['벚꽃', '#FFF0F4', '#F06292', '#4A2530'],
  ['밤하늘', '#1B1E2B', '#7C9CFF', '#E8EAF6'],
  ['먹색', '#141414', '#FF7A59', '#EDEDED'],
];

// ---------------- 섹션 렌더링 ----------------
function render() {
  const ed = $('#editor');
  ed.innerHTML = ({ start: secStart, palette: secPalette, colors: secColors, images: secImages, bubbles: secBubbles, export: secExport })[section]();
  bind(ed);
}

function secStart() {
  const m = theme.meta;
  return `
  <section class="card">
    <h2>나만의 카카오톡 테마 만들기</h2>
    <p class="lead">색과 이미지를 고르면 미리보기에 바로 반영돼요. 다 만들면 <b>아이폰용 .ktheme 파일</b>과 <b>안드로이드용 테마 프로젝트</b>로 내보낼 수 있어요. 작업 내용은 이 브라우저에 자동 저장돼요.</p>
    <div class="dropzone" data-drop="import">
      <b>기존 테마를 이어서 편집하기</b>
      <span>.ktheme · Android 소스 zip(샘플 테마 포함) · 프로젝트 .json 파일을 끌어다 놓거나</span>
      <label class="btn ghost"><input type="file" accept=".ktheme,.zip,.json" data-act="import" hidden>파일 고르기</label>
    </div>
    <div class="steps">
      <div class="step"><i>1</i><b>색 고르기</b>프리셋이나 대표색 3개로 전체 색을 한 번에 맞춰요.</div>
      <div class="step"><i>2</i><b>이미지 넣기</b>배경·아이콘·말풍선을 올리면 규격에 맞게 자동 변환돼요.</div>
      <div class="step"><i>3</i><b>내보내기</b>iOS는 바로 설치 파일, Android는 GitHub로 APK까지.</div>
    </div>
  </section>
  <section class="card">
    <div class="sec-title"><h2>기본 정보</h2><button class="btn ghost sm" data-act="reset">처음부터 다시</button></div>
    <div class="grid2">
      <label class="field"><span>테마 이름 (한국어)</span><input class="input" data-meta="nameKo" value="${h(m.nameKo)}" maxlength="30"></label>
      <label class="field"><span>테마 이름 (영어·기본)</span><input class="input" data-meta="name" value="${h(m.name)}" maxlength="30"></label>
      <label class="field"><span>테마 ID</span><input class="input" data-meta="id" value="${h(m.id)}" maxlength="40"><em>영문 소문자·숫자만. 패키지명 com.kakao.talk.theme.<b>${h(sanitizeId(m.id))}</b></em></label>
      <label class="field"><span>제작자</span><input class="input" data-meta="author" value="${h(m.author)}" maxlength="40" placeholder="닉네임"></label>
      <label class="field"><span>버전</span><input class="input" data-meta="version" value="${h(m.version)}" maxlength="12"></label>
      <label class="field"><span>테마 이름 (일본어·선택)</span><input class="input" data-meta="nameJa" value="${h(m.nameJa)}" maxlength="30"></label>
    </div>
    <div style="height:14px"></div>
    <label class="switch"><div><b>다크 모드 테마</b><small>켜면 카카오톡 시스템 UI가 어두운 모드로 동작해요 (11.4.0+)</small></div><input type="checkbox" data-meta="dark" ${m.dark ? 'checked' : ''}></label>
  </section>`;
}

function secPalette() {
  const p = theme.palette || { base: theme.colors.bg, accent: theme.colors.sectionTitle, ink: theme.colors.title };
  return `
  <section class="card">
    <h2>빠른 색 조합</h2>
    <p class="lead">대표색 세 가지만 고르면 40여 개 색상을 자동으로 맞춰 드려요. 이후 <b>세부 색상</b>에서 하나씩 다듬을 수 있어요.</p>
    <div class="presets">${PRESETS.map(([n, b, a, i]) => `<button class="preset" data-preset="${b},${a},${i}"><span class="dots"><i style="background:${b}"></i><i style="background:${a}"></i><i style="background:${i}"></i></span>${n}</button>`).join('')}</div>
    <div class="quick">
      ${[['base', '바탕색', '배경 전체'], ['accent', '포인트색', '말풍선·버튼·강조'], ['ink', '글자색', '이름·제목']].map(([k, l, d]) => `
        <label class="quick-pick"><span class="swatch"><span style="background:${p[k]}"></span><input type="color" data-pal="${k}" value="${parseColor(p[k]).hex.toLowerCase()}"></span><div><b>${l}</b><small>${d}</small></div></label>`).join('')}
    </div>
    <button class="btn primary" data-act="applyPal">이 조합으로 전체 색 맞추기</button>
  </section>`;
}

function colorRow(c) {
  const p = parseColor(theme.colors[c.k]) || { hex: '#000000', a: 1 };
  const badges = [c.a.length ? '<span class="badge a">Android</span>' : '', c.i.length ? '<span class="badge i">iOS</span>' : '', c.gen ? '<span class="badge g">이미지 생성용</span>' : ''].join('');
  return `<div class="crow ${c.adv ? 'adv' : ''}" data-ck="${c.k}">
    <span class="swatch"><span style="background:${toCss(theme.colors[c.k])}"></span><input type="color" value="${p.hex.toLowerCase()}" data-color="${c.k}" aria-label="${h(c.label)} 색상"></span>
    <div class="clabel"><b>${h(c.label)} ${badges}</b>${c.hint ? `<small>${h(c.hint)}</small>` : ''}</div>
    <input class="hex" value="${p.hex}" data-hex="${c.k}" maxlength="9" aria-label="${h(c.label)} HEX">
    <label class="alpha"><input type="range" min="0" max="100" value="${Math.round(p.a * 100)}" data-alpha="${c.k}" aria-label="투명도"><output>${Math.round(p.a * 100)}%</output></label>
  </div>`;
}

const GROUP_SCREEN = { main: 'friends', tab: 'friends', chat: 'room', passcode: 'passcode', noti: 'chats' };
function secColors() {
  return `
  <section class="card ${showAdv ? 'show-adv' : ''}" id="colorCard">
    <div class="sec-title"><div><h2>세부 색상</h2><small>배지가 붙은 플랫폼에만 적용돼요. 투명도는 Android에서 그대로, iOS에서는 지원하는 항목만 반영돼요.</small></div>
      <label class="switch" style="padding:8px 14px"><b style="font-size:13px">눌림·세부 항목</b><input type="checkbox" data-act="adv" ${showAdv ? 'checked' : ''}></label></div>
    ${COLOR_GROUPS.map((g, i) => `<details class="group" data-group="${g.id}" ${i === 0 ? 'open' : ''}><summary><span class="gi">${icon(g.icon)}</span>${g.label} <span class="count">${g.items.length}개</span></summary><div class="rows">${g.items.map(colorRow).join('')}</div></details>`).join('')}
  </section>`;
}

function imgCard(d) {
  const up = theme.images[d.k];
  const [w, hgt] = d.size;
  const tag = up?.src ? '<span class="badge a tag">내 이미지</span>' : d.gen ? '<span class="badge g tag">자동 생성</span>' : '<span class="badge tag">없음 · 색으로 표시</span>';
  return `<div class="img-card" data-drop="${d.k}">
    <div class="thumb" data-thumb="${d.k}">${up?.src ? `<img src="${up.src}" alt="">` : '<div class="empty">불러오는 중</div>'}</div>
    <div><b>${h(d.label)}</b><small>${w}×${hgt}px 기준${d.hint ? ` · ${h(d.hint)}` : ''}</small></div>
    ${tag}
    <div class="img-actions">
      <label class="btn soft sm"><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-upload="${d.k}" hidden>올리기</label>
      ${up?.src ? `<button class="btn ghost sm" data-clear="${d.k}">${d.gen ? '기본으로' : '지우기'}</button>` : ''}
    </div>
  </div>`;
}

function secImages() {
  return `
  <section class="card">
    <h2>이미지</h2>
    <p class="lead">이미지를 올리면 iOS(@2x·@3x)와 Android(xxhdpi·태블릿) 규격으로 알아서 잘라서 넣어요. 올리지 않은 아이콘·말풍선·잠금 이미지는 지금 색으로 자동 생성돼요. 카드 위로 파일을 끌어 놓아도 돼요.</p>
    ${IMAGE_GROUPS.filter(g => g.id !== 'bubbles').map(g => `<div class="subhead"><h3>${g.label}</h3></div><div class="img-grid">${g.items.map(imgCard).join('')}</div>`).join('')}
  </section>`;
}

function secBubbles() {
  const b = theme.bubble;
  const side = (s, label) => `
    <div class="side-box">
      <b>${label}</b>
      <div><small>글자 여백 (pt, 위·왼쪽·아래·오른쪽)</small>
        <div class="num4">${['위', '왼쪽', '아래', '오른쪽'].map((l, i) => `<label>${l}<input type="number" min="0" max="60" value="${b[s].insets[i]}" data-ins="${s},${i}"></label>`).join('')}</div></div>
      <div><small>늘어나는 지점 (pt, 가로·세로)</small>
        <div class="num2">${['가로', '세로'].map((l, i) => `<label>${l}<input type="number" min="1" max="60" value="${b[s].cap[i]}" data-cap="${s},${i}"></label>`).join('')}</div></div>
    </div>`;
  return `
  <section class="card">
    <h2>말풍선</h2>
    <p class="lead">색은 <b>세부 색상 › 채팅방</b>의 “말풍선 (자동 생성용)”을 따라가요. 직접 그린 말풍선을 올리면 3배(@3x) 크기로 보고, Android용 9-patch 테두리는 자동으로 붙여 드려요.</p>
    <div class="range"><b style="font-size:14px">모서리 둥글기</b><input type="range" min="2" max="16" value="${b.radius}" data-act="radius"><output>${b.radius}</output></div>
    <div class="subhead"><h3>말풍선 이미지</h3><small>권장 120×105px · 첫 번째는 꼬리 있음</small></div>
    <div class="img-grid">${IMAGE_GROUPS.find(g => g.id === 'bubbles').items.map(imgCard).join('')}</div>
    <div class="subhead"><h3>여백·늘림 설정</h3><small>보통은 그대로 두면 돼요</small></div>
    <div class="grid2">${side('me', '보낸 말풍선')}${side('you', '받은 말풍선')}</div>
  </section>`;
}

function secExport() {
  const id = sanitizeId(theme.meta.id);
  return `
  <section class="card">
    <h2>내보내기</h2>
    <p class="lead">파일은 모두 이 브라우저 안에서 만들어져요. 서버로 업로드되지 않아요.</p>
    <div class="export-grid">
      <div class="export-card">
        <div class="os">${icon('phone')}</div>
        <h3>iPhone · .ktheme</h3>
        <ol>
          <li><code>${id}.ktheme</code> 파일을 내려받아요.</li>
          <li>카카오톡 <b>나와의 채팅</b>에 파일을 보내거나, 웹에 올린 링크를 Safari로 열어요.</li>
          <li><b>카카오톡으로 열기</b>를 누르면 설치돼요.</li>
        </ol>
        <div class="progress" id="pIos"><i></i></div>
        <button class="btn primary lg block" data-act="expIos">.ktheme 내려받기</button>
      </div>
      <div class="export-card">
        <div class="os">${icon('package')}</div>
        <h3>Android · 테마 프로젝트</h3>
        <ol>
          <li>프로젝트 zip을 내려받아 압축을 풀어요.</li>
          <li>새 GitHub 저장소에 폴더 내용을 통째로 올려요 (<code>.github</code> 포함).</li>
          <li><b>Actions</b> 탭에서 빌드가 끝나면 <b>theme-apk</b>를 받아 휴대폰에 설치해요.</li>
        </ol>
        <div class="progress" id="pAnd"><i></i></div>
        <button class="btn primary lg block" data-act="expAnd">Android 프로젝트 내려받기</button>
      </div>
    </div>
    <div style="height:16px"></div>
    <div class="callout"><b>왜 Android는 한 단계가 더 있나요?</b><br>
      안드로이드 테마는 APK(앱)로 컴파일하고 서명해야 해서 브라우저만으로는 만들 수 없어요. 대신 내보낸 프로젝트에 GitHub Actions 설정이 들어 있어서,
      저장소에 올리기만 하면 GitHub가 무료로 APK를 빌드해 줘요. Android Studio가 있다면 폴더를 열고 <b>Build APK</b>로 만들어도 돼요.
      설치 후 카카오톡 › 더보기 › 설정 › 테마에서 적용하세요.</div>
  </section>
  <section class="card">
    <div class="sec-title"><div><h2>작업 파일</h2><small>이미지까지 포함된 편집 상태를 저장해 두었다가 나중에 다시 불러올 수 있어요.</small></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost" data-act="saveJson">프로젝트 .json 저장</button><label class="btn ghost"><input type="file" accept=".json,.ktheme,.zip" data-act="import" hidden>불러오기</label></div></div>
  </section>`;
}

// ---------------- 이벤트 ----------------
function setColor(k, hex, a) {
  const cur = parseColor(theme.colors[k]) || { hex: '#000000', a: 1 };
  theme.colors[k] = toAndroid(hex ?? cur.hex, a ?? cur.a);
  const row = $(`.crow[data-ck="${k}"]`);
  if (row) {
    const p = parseColor(theme.colors[k]);
    $('.swatch span', row).style.background = toCss(theme.colors[k]);
    const hx = $('.hex', row); if (document.activeElement !== hx) hx.value = p.hex;
    $('input[type=color]', row).value = p.hex.toLowerCase();
    $('.alpha input', row).value = Math.round(p.a * 100); $('.alpha output', row).textContent = Math.round(p.a * 100) + '%';
  }
  changed();
}

async function handleUpload(key, file) {
  if (!file || !file.type.startsWith('image/')) { toast('이미지 파일만 올릴 수 있어요', true); return; }
  try {
    const src = await fileToDataURL(file);
    const im = await loadImage(src);
    const def = IMAGE_BY_KEY[key];
    theme.images[key] = { src, name: file.name };
    if (def.gen === 'bubble') {
      const side = def.side;
      const cap = [Math.round(im.naturalWidth / 6), Math.round(im.naturalHeight / 6)];
      theme.bubble[side].cap = cap;
      toast('말풍선은 가운데를 늘림 지점으로 잡았어요. 필요하면 아래에서 조정하세요');
    } else {
      const [w, hh] = def.size;
      if (im.naturalWidth < w * 0.5 || im.naturalHeight < hh * 0.5) toast(`이미지가 작아요. ${w}×${hh}px 이상을 권장해요`);
      else toast(`${def.label} 이미지를 넣었어요`);
    }
    changed(); render(); refreshPreview(true);
  } catch (e) { toast(e.message, true); }
}

async function doImport(file) {
  if (!file) return;
  try {
    toast('불러오는 중…');
    const { theme: t, kind } = await importAny(file);
    theme = t; persist(); go('start'); refreshPreview(true);
    toast(`${kind}를 불러왔어요`);
  } catch (e) { console.error(e); toast(e.message || '불러오지 못했어요', true); }
}

function bind(root) {
  $$('[data-drop]', root).forEach(z => {
    z.addEventListener('dragover', e => { e.preventDefault(); e.stopPropagation(); z.classList.add('drag'); });
    z.addEventListener('dragleave', () => z.classList.remove('drag'));
    z.addEventListener('drop', e => {
      e.preventDefault(); e.stopPropagation(); z.classList.remove('drag'); $('#dropveil').classList.remove('on');
      const f = e.dataTransfer.files[0];
      if (z.dataset.drop === 'import') doImport(f); else handleUpload(z.dataset.drop, f);
    });
  });
  $$('details.group', root).forEach(d => d.addEventListener('toggle', () => { if (d.open && GROUP_SCREEN[d.dataset.group]) setScreen(GROUP_SCREEN[d.dataset.group]); }));
  fillThumbs(root);
}

async function fillThumbs(root) {
  const { renderSlot } = await import('./assets.js');
  for (const el of $$('[data-thumb]', root)) {
    const k = el.dataset.thumb; if (theme.images[k]?.src) continue;
    const d = IMAGE_BY_KEY[k];
    if (!d.gen) { el.innerHTML = '<div class="empty">비어 있어요<br>(배경색 사용)</div>'; continue; }
    const s = Math.min(1, 200 / Math.max(...d.size));
    const cv = await renderSlot(theme, k, Math.round(d.size[0] * s), Math.round(d.size[1] * s));
    el.innerHTML = `<img src="${cv.toDataURL()}" alt="">`;
  }
}

function onInput(e) {
  const t = e.target;
  if (t.dataset.color) setColor(t.dataset.color, t.value.toUpperCase());
  else if (t.dataset.alpha) setColor(t.dataset.alpha, null, t.value / 100);
  else if (t.dataset.hex) { const p = parseColor(t.value); if (p) setColor(t.dataset.hex, p.hex, t.value.replace('#', '').length === 8 ? p.a : null); }
  else if (t.dataset.meta && t.type !== 'checkbox') { theme.meta[t.dataset.meta] = t.value; changed(); if (t.dataset.meta === 'id') { const em = t.closest('.field').querySelector('em b'); em.textContent = sanitizeId(t.value); } }
  else if (t.dataset.pal) { t.previousElementSibling.style.background = t.value; }
  else if (t.dataset.act === 'radius') { theme.bubble.radius = +t.value; t.nextElementSibling.textContent = t.value; changed(); fillThumbs($('#editor')); }
  else if (t.dataset.ins) { const [s, i] = t.dataset.ins.split(','); theme.bubble[s].insets[+i] = +t.value || 0; changed(); }
  else if (t.dataset.cap) { const [s, i] = t.dataset.cap.split(','); theme.bubble[s].cap[+i] = Math.max(1, +t.value || 1); changed(); }
}

function onChange(e) {
  const t = e.target;
  if (t.dataset.meta && t.type === 'checkbox') { theme.meta[t.dataset.meta] = t.checked; changed(); }
  else if (t.dataset.upload) { handleUpload(t.dataset.upload, t.files[0]); t.value = ''; }
  else if (t.dataset.act === 'import') { doImport(t.files[0]); t.value = ''; }
  else if (t.dataset.act === 'adv') { showAdv = t.checked; $('#colorCard').classList.toggle('show-adv', showAdv); }
  else if (t.dataset.hex) { const p = parseColor(t.value); t.value = (parseColor(theme.colors[t.dataset.hex]) || p).hex; }
}

async function onClick(e) {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.preset) {
    const [b, a, i] = t.dataset.preset.split(',');
    applyPalette(b, a, i); changed(); render(); refreshPreview(true); toast('색 조합을 적용했어요');
  } else if (t.dataset.clear) {
    delete theme.images[t.dataset.clear]; changed(); render();
  } else if (t.dataset.act === 'applyPal') {
    const v = k => $(`[data-pal="${k}"]`).value.toUpperCase();
    applyPalette(v('base'), v('accent'), v('ink')); changed(); toast('전체 색을 맞췄어요. 세부 색상에서 다듬어 보세요');
  } else if (t.dataset.act === 'reset') {
    if (confirm('지금 작업한 내용을 지우고 처음부터 시작할까요? (되돌릴 수 없어요)')) { theme = defaultTheme(); changed(); render(); refreshPreview(true); }
  } else if (t.dataset.act === 'expIos' || t.dataset.act === 'expAnd') {
    const ios = t.dataset.act === 'expIos';
    const bar = $(ios ? '#pIos' : '#pAnd'); bar.classList.add('on'); t.disabled = true;
    const old = t.textContent; t.textContent = '만드는 중…';
    try {
      const { blob, filename } = await (ios ? exportIos : exportAndroid)(theme, p => { bar.firstElementChild.style.width = Math.round(p * 100) + '%'; });
      download(blob, filename); toast(`${filename} 를 만들었어요`);
    } catch (err) { console.error(err); toast('내보내기 중 문제가 생겼어요: ' + err.message, true); }
    t.disabled = false; t.textContent = old; setTimeout(() => bar.classList.remove('on'), 800);
  } else if (t.dataset.act === 'saveJson') saveJson();
}

function saveJson() {
  const blob = new Blob([JSON.stringify(theme)], { type: 'application/json' });
  download(blob, `${sanitizeId(theme.meta.id)}-project.json`); toast('프로젝트 파일을 저장했어요');
}

// ---------------- 시작 ----------------
async function init() {
  const saved = await dbGet('theme');
  if (saved?.colors) {
    const base = defaultTheme();
    theme = { ...base, ...saved, meta: { ...base.meta, ...saved.meta }, colors: { ...base.colors, ...saved.colors }, bubble: { ...base.bubble, ...saved.bubble } };
  } else applyPalette('#F2F6FF', '#2E6BF6', '#14233B');

  const ed = $('#editor');
  ed.addEventListener('input', onInput); ed.addEventListener('change', onChange); ed.addEventListener('click', onClick);
  $$('#sidenav .nav-pill').forEach(b => b.addEventListener('click', () => go(b.dataset.sec)));
  $$('[data-go]').forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
  $$('#previewTabs .chip').forEach(b => b.addEventListener('click', () => setScreen(b.dataset.screen)));
  $('#importInput').addEventListener('change', e => { doImport(e.target.files[0]); e.target.value = ''; });
  $('#saveProject').addEventListener('click', saveJson);

  // 페이지 어디에든 파일을 끌어 놓으면 불러오기
  let depth = 0;
  window.addEventListener('dragenter', e => { if (e.dataTransfer?.types?.includes('Files')) { depth++; $('#dropveil').classList.add('on'); } });
  window.addEventListener('dragleave', () => { depth = Math.max(0, depth - 1); if (!depth) $('#dropveil').classList.remove('on'); });
  window.addEventListener('dragover', e => e.preventDefault());
  window.addEventListener('drop', e => {
    e.preventDefault(); depth = 0; $('#dropveil').classList.remove('on');
    const f = e.dataTransfer.files[0]; if (!f) return;
    if (/\.(ktheme|zip|json)$/i.test(f.name)) doImport(f); else toast('이미지는 이미지 카드 위에 놓아 주세요');
  });

  render(); refreshPreview(true);
}
init();
