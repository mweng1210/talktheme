// 기존 테마(.ktheme / Android 프로젝트 zip / 프로젝트 .json) 불러오기
import { COLOR_ITEMS, defaultTheme, parseColor, toAndroid, sanitizeId, insetsFromAndroid } from './model.js';
import { IOS_NAME_TO_KEY, ANDROID_TAB_FILES } from './exporters.js';
import { loadImage, makeCanvas, parse9Patch } from './assets.js';

const blobToDataURL = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });

async function upscaleDataURL(src, f) {
  const im = await loadImage(src);
  const c = makeCanvas(im.naturalWidth * f, im.naturalHeight * f);
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
  return c.toDataURL('image/png');
}

export async function importAny(file) {
  const name = file.name.toLowerCase();
  if (name.endsWith('.json')) {
    const data = JSON.parse(await file.text());
    if (!data.colors || !data.meta) throw new Error('톡테마 메이커 프로젝트 파일이 아니에요');
    const base = defaultTheme();
    return { theme: { ...base, ...data, meta: { ...base.meta, ...data.meta }, colors: { ...base.colors, ...data.colors }, bubble: { ...base.bubble, ...data.bubble } }, kind: '프로젝트' };
  }
  if (name.endsWith('.apk')) throw new Error('APK는 컴파일된 파일이라 불러올 수 없어요. 소스 zip을 올려 주세요');
  const zip = await JSZip.loadAsync(file);
  const paths = Object.keys(zip.files).filter(p => !p.includes('__MACOSX') && !zip.files[p].dir);
  // 소스 zip 안에 또 zip이 있는 경우(샘플 배포 형태) 한 번 더 열어봄
  const css = paths.find(p => /KakaoTalkTheme\.css$/i.test(p));
  if (css) return { theme: await importIos(zip, paths, css), kind: 'iOS 테마' };
  const colors = paths.find(p => /theme\/values\/colors\.xml$/.test(p));
  if (colors) return { theme: await importAndroid(zip, paths, colors), kind: 'Android 테마' };
  const inner = paths.find(p => /\.(zip|ktheme)$/i.test(p));
  if (inner) {
    const blob = await zip.file(inner).async('blob');
    return importAny(new File([blob], inner.split('/').pop()));
  }
  throw new Error('KakaoTalkTheme.css 또는 theme/values/colors.xml 을 찾지 못했어요');
}

// ---------- iOS ----------
function parseCss(text) {
  const out = {};
  text = text.replace(/\/\*[\s\S]*?\*\//g, '');
  const re = /([A-Za-z0-9_\-.]+)\s*\{([^}]*)\}/g; let m;
  while ((m = re.exec(text))) {
    const sel = m[1].replace(/\.$/, ''); const body = m[2];
    const props = (out[sel] ||= {});
    body.split(';').forEach(line => {
      const i = line.indexOf(':'); if (i < 0) return;
      props[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    });
  }
  return out;
}

async function importIos(zip, paths, cssPath) {
  const t = defaultTheme();
  const css = parseCss(await zip.file(cssPath).async('string'));
  // 컴러
  for (const c of COLOR_ITEMS) {
    for (const [sel, prop, alphaProp] of c.i) {
      const v = css[sel]?.[prop];
      const p = parseColor(v); if (!p) continue;
      let a = p.a;
      if (alphaProp && css[sel][alphaProp] !== undefined) a = parseFloat(css[sel][alphaProp]);
      t.colors[c.k] = toAndroid(p.hex, isNaN(a) ? 1 : a);
      break;
    }
  }
  if (css['TabBarStyle-Main'] && !parseColor(css['TabBarStyle-Main']['background-color'])) t.colors.tabBarBg = '#00FFFFFF';
  // 생성용 색 추정
  t.colors.tabIcon = t.colors.tabText; t.colors.tabIconActive = t.colors.sectionTitle;
  t.colors.bubbleMeFill = t.colors.sendBg;
  // 메타
  const mf = css.ManifestStyle || {};
  const uq = v => (v || '').replace(/^['"‘’]|['"‘’]$/g, '');
  t.meta.nameKo = uq(mf['-kakaotalk-theme-name']) || t.meta.nameKo;
  t.meta.name = t.meta.nameKo;
  t.meta.version = uq(mf['-kakaotalk-theme-version']) || t.meta.version;
  t.meta.url = uq(mf['-kakaotalk-theme-url']);
  t.meta.author = uq(mf['-kakaotalk-author-name']);
  t.meta.id = sanitizeId(uq(mf['-kakaotalk-theme-id']).replace(/^com\.kakao\.talk\.theme\./, ''));
  t.meta.dark = /dark/i.test(mf['-kakaotalk-theme-style'] || '');
  // 말풍선 인셋/캡
  const capOf = v => { const m = /(\d+(?:\.\d+)?)px\s+(\d+(?:\.\d+)?)px\s*$/.exec(v || ''); return m ? [+m[1], +m[2]] : null; };
  const insOf = v => { const n = (v || '').match(/-?\d+(?:\.\d+)?/g); return n && n.length === 4 ? n.map(Number) : null; };
  for (const [side, sel] of [['me', 'MessageCellStyle-Send'], ['you', 'MessageCellStyle-Receive']]) {
    const s = css[sel] || {};
    t.bubble[side].cap = capOf(s['-ios-background-image']) || t.bubble[side].cap;
    t.bubble[side].insets = insOf(s['-ios-title-edgeinsets']) || t.bubble[side].insets;
  }
  // 이미지: @3x 우선, 없으면 @2x 확대
  const found = {};
  for (const p of paths) {
    const m = /([^/]+?)(@([23])x)?\.png$/i.exec(p); if (!m) continue;
    const key = IOS_NAME_TO_KEY[m[1]]; if (!key) continue;
    const sc = m[3] ? +m[3] : (key === 'themeIcon' ? 3 : 1);
    if (!found[key] || found[key].sc < sc) found[key] = { p, sc };
  }
  for (const [key, { p, sc }] of Object.entries(found)) {
    let src = await blobToDataURL(await zip.file(p).async('blob'));
    if (sc === 2) src = await upscaleDataURL(src, 1.5);
    t.images[key] = { src, name: p.split('/').pop() };
  }
  return t;
}

// ---------- Android ----------
async function importAndroid(zip, paths, colorsPath) {
  const t = defaultTheme();
  const root = colorsPath.replace(/src\/main\/theme\/values\/colors\.xml$/, '').replace(/theme\/values\/colors\.xml$/, '');
  const read = async rel => { const p = paths.find(x => x === root + rel) || paths.find(x => x.endsWith(rel)); return p ? zip.file(p).async('string') : null; };
  const doc = new DOMParser().parseFromString(await zip.file(colorsPath).async('string'), 'application/xml');
  const amap = {}; doc.querySelectorAll('color').forEach(n => { amap[n.getAttribute('name')] = n.textContent.trim(); });
  for (const c of COLOR_ITEMS) {
    for (const n of c.a) { if (amap[n] && parseColor(amap[n])) { const p = parseColor(amap[n]); t.colors[c.k] = toAndroid(p.hex, p.a); break; } }
  }
  // iOS 전용 값 추정
  t.colors.notiMessage = t.colors.notiName;
  t.colors.inputMenuIconPressed = t.colors.inputMenuIcon;
  t.colors.tabIcon = t.colors.tabText; t.colors.tabIconActive = t.colors.sectionTitle;
  t.colors.bubbleMeFill = t.colors.sendBg;

  const str = async rel => { const s = await read(rel); if (!s) return ''; const m = /name="theme_title">([^<]*)</.exec(s); return m ? m[1].replace(/\\'/g, "'") : ''; };
  t.meta.name = await str('theme/values/strings.xml') || t.meta.name;
  t.meta.nameKo = await str('theme/values-ko/strings.xml') || t.meta.name;
  t.meta.nameJa = await str('theme/values-ja/strings.xml');
  const man = await read('src/main/AndroidManifest.xml') || '';
  t.meta.dark = /com\.kakao\.talk\.theme_style"\s*android:value="dark"/.test(man);
  const gradle = await read('build.gradle.kts') || await read('build.gradle') || '';
  const app = /applicationId\s*=?\s*"([^"]+)"/.exec(gradle);
  if (app && !/template$/.test(app[1])) t.meta.id = sanitizeId(app[1].split('.').pop());
  const vn = /versionName\s*=?\s*"([^"]+)"/.exec(gradle); if (vn) t.meta.version = vn[1];

  // 이미지
  const pick = name => {
    for (const d of ['drawable-xxhdpi', 'drawable-sw600dp', 'drawable-xxxhdpi', 'drawable-xhdpi', 'drawable-nodpi', 'drawable']) {
      const p = paths.find(x => x.endsWith(`theme/${d}/${name}`)); if (p) return p;
    }
    return null;
  };
  const map = {
    mainBg: 'theme_background_image.png', chatBg: 'theme_chatroom_background_image.png', tabBg: 'theme_maintab_cell_image.png',
    passcodeBg: 'theme_passcode_background_image.png', profile: 'theme_profile_01_image.png',
    addFriend: 'theme_find_add_friend_button_image.png', addFriendOn: 'theme_find_add_friend_button_pressed_image.png', splash: 'theme_splash_image.png',
  };
  for (let i = 1; i <= 4; i++) { map[`pc${i}`] = `theme_passcode_0${i}_image.png`; map[`pc${i}On`] = `theme_passcode_0${i}_checked_image.png`; }
  const tabs = { friends: 'Friends', chats: 'Chats', now: 'Now', shopping: 'Shopping', more: 'More', call: 'Call' };
  for (const [tab, k] of Object.entries(tabs)) { map[`ico${k}`] = `theme_maintab_ico_${tab}_image.png`; map[`ico${k}On`] = `theme_maintab_ico_${tab}_focused_image.png`; }
  if (!pick(map.icoNow)) { map.icoNow = 'theme_maintab_ico_openchat_image.png'; map.icoNowOn = 'theme_maintab_ico_openchat_focused_image.png'; }
  void ANDROID_TAB_FILES;
  for (const [key, file] of Object.entries(map)) {
    const p = pick(file); if (!p) continue;
    t.images[key] = { src: await blobToDataURL(await zip.file(p).async('blob')), name: file };
  }
  const icon = paths.find(x => /mipmap-xxxhdpi\/ic_launcher\.png$/.test(x));
  if (icon) t.images.themeIcon = { src: await blobToDataURL(await zip.file(icon).async('blob')), name: 'ic_launcher.png' };

  // 9-patch 말풍선
  const bub = { bubbleMe1: 'me_01', bubbleMe2: 'me_02', bubbleYou1: 'you_01', bubbleYou2: 'you_02' };
  for (const [key, n] of Object.entries(bub)) {
    const p = pick(`theme_chatroom_bubble_${n}_image.9.png`) || pick(`theme_chatroom_bubble_${n}_image.png`);
    if (!p) continue;
    const src = await blobToDataURL(await zip.file(p).async('blob'));
    if (p.endsWith('.9.png')) {
      const info = parse9Patch(await loadImage(src));
      t.images[key] = { src: info.canvas.toDataURL('image/png'), name: p.split('/').pop() };
      const side = key.startsWith('bubbleMe') ? 'me' : 'you';
      if (key.endsWith('1')) { t.bubble[side].cap = info.cap; if (info.insets) t.bubble[side].insets = insetsFromAndroid(side, info.insets); }
    } else t.images[key] = { src, name: p.split('/').pop() };
  }
  return t;
}
