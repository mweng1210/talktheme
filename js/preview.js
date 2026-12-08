// 폰 미리보기 (실제 카카오톡 화면을 단순화한 근사치)
import { toCss, IMAGE_BY_KEY } from './model.js';
import { renderSlot, bubbleNaturalSize } from './assets.js';

const urlCache = new Map(); // key -> {sig, url}

async function slotURL(theme, key, opts = {}) {
  const def = IMAGE_BY_KEY[key];
  const up = theme.images[key];
  if (up?.src && def.gen !== 'bubble') return up.src;
  if (!up?.src && !def.gen) return '';
  const sig = JSON.stringify([up?.src?.length || 0, up?.src?.slice(-32), theme.colors, theme.bubble.radius, theme.meta.nameKo, opts]);
  const ck = key + JSON.stringify(opts);
  const c = urlCache.get(ck);
  if (c && c.sig === sig) return c.url;
  let w, h;
  if (def.gen === 'bubble') [w, h] = await bubbleNaturalSize(theme, key);
  else { const s = Math.min(1, 240 / Math.max(...def.size)); [w, h] = def.size.map(v => Math.round(v * s)); }
  const cv = await renderSlot(theme, key, w, h, opts);
  const url = cv ? cv.toDataURL('image/png') : '';
  urlCache.set(ck, { sig, url });
  return url;
}

const SVG = {
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>',
  addUser: '<svg viewBox="0 0 24 24"><circle cx="10" cy="8" r="3.6"/><path d="M3.5 19.5c.6-3.4 3.3-5.2 6.5-5.2s5.9 1.8 6.5 5.2M18.5 8v6M15.5 11h6"/></svg>',
  chatPlus: '<svg viewBox="0 0 24 24"><path d="M12 4c-4.7 0-8.5 3-8.5 6.9 0 2.4 1.4 4.4 3.6 5.7l-.7 3.2 3.4-2.1c.7.1 1.4.2 2.2.2 4.7 0 8.5-3.1 8.5-7S16.7 4 12 4z"/><path d="M12 8v6M9 11h6"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg>',
  emoji: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M8.5 14c1.8 2.2 5.2 2.2 7 0"/><circle cx="9.3" cy="10" r=".6"/><circle cx="14.7" cy="10" r=".6"/></svg>',
  send: '<svg viewBox="0 0 24 24"><path d="M12 18V6M7 11l5-5 5 5"/></svg>',
  hash: '<svg viewBox="0 0 24 24"><path d="M9 4L7.5 20M16.5 4L15 20M4.5 9h16M3.5 15h16"/></svg>',
};

const FRIENDS = [
  ['김민지', '오늘도 힘내자 ☀️'], ['이서준', '고구마 먹는 중'], ['박하은', ''], ['최도윤', '여행 가고 싶다'], ['정지우', '산책 중 🐾'], ['한유나', '바빠요'],
];
const CHATS = [
  ['우리 가족', '저녁 뭐 먹을까?', '오후 6:12', 3], ['김민지', '내일 몇 시에 만나?', '오후 5:40', 1], ['스터디 모임', '자료 올려두었습니다!', '오후 2:03', 0],
  ['이서준', '사진', '오전 11:20', 0], ['동네 친구들', '주말에 날씨 좋대', '어제', 12], ['최도윤', 'ㅋㅋㅋㅋ 그거 진짜 웃기다', '어제', 0],
];

export async function renderPreview(el, theme, screen) {
  const c = theme.colors;
  const v = (k) => toCss(c[k]);
  const img = (k, o) => slotURL(theme, k, o);
  const [mainBg, chatBg, tabBg, pcBg, profile, keypad, addFriend] = await Promise.all(['mainBg', 'chatBg', 'tabBg', 'passcodeBg', 'profile', 'keypadPressed', 'addFriend'].map(k => img(k)));
  const tabKeys = ['Friends', 'Chats', 'Now', 'Shopping', 'More'];
  const activeTab = screen === 'chats' ? 'Chats' : 'Friends';
  const tabIcons = await Promise.all(tabKeys.map(k => img(`ico${k}${k === activeTab ? 'On' : ''}`)));
  const bubbles = {};
  for (const k of ['bubbleMe1', 'bubbleMe2', 'bubbleYou1', 'bubbleYou2']) {
    bubbles[k] = { url: await img(k), size: await bubbleNaturalSize(theme, k) };
  }
  const pc = await Promise.all([1, 2, 3, 4].map(i => img(`pc${i}${i <= 2 ? 'On' : ''}`)));

  const vars = {
    '--bg': v('bg'), '--headerBg': v('headerBg'), '--header': v('header'), '--title': v('title'), '--desc': v('description'),
    '--para': v('paragraph'), '--section': v('sectionTitle'), '--border': v('border'), '--cellPressed': v('cellPressed'),
    '--tabBar': v('tabBarBg'), '--tabText': v('tabText'), '--tabTextOn': v('tabTextActive'), '--chatBg': v('chatBg'),
    '--meText': v('bubbleMeText'), '--youText': v('bubbleYouText'), '--unread': v('unread'), '--inputBg': v('inputBg'),
    '--inputText': v('inputText'), '--inputField': v('inputField'), '--menuIcon': v('inputMenuIcon'), '--sendBg': v('sendBg'),
    '--sendIcon': v('sendIcon'), '--pcBg': v('passcodeBg'), '--pcText': v('passcodeText'), '--keyBg': v('keypadBg'),
    '--keyText': v('keypadText'), '--notiBg': v('notiBg'), '--notiName': v('notiName'), '--notiMsg': v('notiMessage'),
    '--banner': v('bannerBg'), '--feature': v('featurePrimary'),
  };
  const style = Object.entries(vars).map(([k, val]) => `${k}:${val}`).join(';');
  const status = `<div class="ph-status" style="color:var(--header)"><b>9:41</b><span>●●● ▮</span></div>`;
  const tabbar = `<div class="ph-tabbar" style="${tabBg ? `background-image:url(${tabBg})` : ''}">${tabIcons.map(u => `<i style="background-image:url(${u})"></i>`).join('')}</div>`;
  const av = (i) => `<div class="ph-av" style="background-image:url(${profile})"></div>`;

  const bubble = (k, text, side) => {
    const b = bubbles[k]; const [w, h] = b.size; const s = side === 'me' ? theme.bubble.me : theme.bubble.you;
    const cx = Math.round(s.cap[0] * 3), cy = Math.round(s.cap[1] * 3);
    const sl = [cy, Math.max(0, w - cx - 3), Math.max(0, h - cy - 3), cx];
    const bw = sl.map(x => (x / 3).toFixed(2) + 'px').join(' ');
    // insets는 [위, 왼쪽, 아래, 오른쪽] 순서, CSS padding은 위·오른쪽·아래·왼쪽 순서
    const [pt, pl, pb, pr] = s.insets;
    const pad = `${pt}px ${pr}px ${pb}px ${pl}px`;
    return `<div class="ph-bubble ${side}" style="padding:${pad};min-width:${w / 3}px;min-height:${h / 3}px;color:var(--${side === 'me' ? 'meText' : 'youText'})"><span class="bimg" style="border-width:${bw};border-image:url(${b.url}) ${sl.join(' ')} fill stretch"></span><span class="btxt">${text}</span></div>`;
  };

  let body = '';
  if (screen === 'friends') {
    body = `<div class="ph-screen" style="background-color:var(--bg);${mainBg ? `background-image:url(${mainBg})` : ''}">
      ${status}
      <div class="ph-head"><h4>친구</h4><span class="ph-icons">${SVG.search}${SVG.addUser}${SVG.gear}</span></div>
      <div class="ph-chips"><span class="on">친구</span><span>소식</span></div>
      <div class="ph-row me">${av()}<div><b>나</b><small>상태메시지를 입력해 보세요</small></div></div>
      <div class="ph-sec">친구 ${FRIENDS.length}</div>
      ${FRIENDS.map(([n, d], i) => `<div class="ph-row ${i === 1 ? 'pressed' : ''}">${av()}<div><b>${n}</b>${d ? `<small>${d}</small>` : ''}</div>${i === 0 ? `<em class="ph-gift">선물하기</em>` : ''}</div>`).join('')}
      <div class="ph-banner">🎁 이번 주 추천 이모티콘 보러가기</div>
      ${tabbar}
    </div>`;
  } else if (screen === 'chats') {
    body = `<div class="ph-screen" style="background-color:var(--bg);${mainBg ? `background-image:url(${mainBg})` : ''}">
      ${status}
      <div class="ph-head"><h4>채팅</h4><span class="ph-icons">${SVG.search}${SVG.chatPlus}${SVG.gear}</span></div>
      <div class="ph-chips"><span class="on">전체</span><span>안읽음</span><span>그룹</span></div>
      <div class="ph-noti"><div class="ph-av sm" style="background-image:url(${profile})"></div><div><b>김민지</b><small>지금 출발했어! 10분 뒤 도착</small></div></div>
      ${CHATS.map(([n, m, t, u], i) => `<div class="ph-row chat ${i === 2 ? 'pressed' : ''}">${av()}<div><b>${n}</b><small class="p">${m}</small></div><div class="meta"><time>${t}</time>${u ? `<em>${u}</em>` : ''}</div></div>`).join('')}
      ${tabbar}
    </div>`;
  } else if (screen === 'room') {
    body = `<div class="ph-screen room" style="background-color:var(--chatBg);${chatBg ? `background-image:url(${chatBg})` : ''}">
      ${status}
      <div class="ph-roomhead">${SVG.back}<b>김민지</b><span class="ph-icons">${SVG.search}${SVG.menu}</span></div>
      <div class="ph-msgs">
        <div class="ph-date">2026년 12월 8일 화요일</div>
        <div class="ph-in">${av()}<div><b class="nm">김민지</b>
          <div class="ln">${bubble('bubbleYou1', '안녕! 테마 바꿨어?', 'you')}<time>오후 5:38</time></div>
          <div class="ln">${bubble('bubbleYou2', '색 너무 예쁘다 😊', 'you')}<time>오후 5:38</time></div></div></div>
        <div class="ph-out"><div class="ln"><span class="rd"><em>1</em><time>오후 5:40</time></span>${bubble('bubbleMe1', '응! 직접 만들었어', 'me')}</div>
          <div class="ln"><span class="rd"><em>1</em><time>오후 5:40</time></span>${bubble('bubbleMe2', '말풍선도 바꿨지롱', 'me')}</div></div>
      </div>
      <div class="ph-input"><span class="ib">${SVG.plus}</span><span class="ph-field">메시지 입력${SVG.emoji}</span><span class="send">${SVG.send}</span></div>
    </div>`;
  } else {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];
    body = `<div class="ph-screen pc">
      <div class="pc-top" style="background-color:var(--pcBg);${pcBg ? `background-image:url(${pcBg})` : ''}">
        ${status}
        <p>암호를 입력해 주세요</p>
        <div class="pc-dots">${pc.map(u => `<i style="background-image:url(${u})"></i>`).join('')}</div>
      </div>
      <div class="pc-pad">${keys.map(k => `<span class="${k === '5' ? 'pressed' : ''}" ${k === '5' && keypad ? `style="background-image:url(${keypad})"` : ''}>${k}</span>`).join('')}</div>
    </div>`;
  }
  el.innerHTML = `<div class="phone" style="${style}">${body}</div>`;
  void addFriend;
}
