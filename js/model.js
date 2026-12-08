// 통합 테마 모델: 하나의 값을 Android(colors.xml)와 iOS(KakaoTalkTheme.css) 양쪽에 매핑합니다.
// a: Android color 이름 목록, i: [CSS 셀렉터, 속성, (알파 속성)] 목록

export const COLOR_GROUPS = [
  {
    id: 'main', label: '메인 화면', icon: 'home',
    items: [
      { k: 'bg', label: '메인 배경', d: '#FFF4E6', a: ['theme_background_color'], i: [['MainViewStyle-Primary', 'background-color']] },
      { k: 'header', label: '헤더 타이틀·아이콘', d: '#4A3B2F', a: ['theme_header_color'], i: [['HeaderStyle-Main', '-ios-text-color']] },
      { k: 'headerBg', label: '헤더·상태바 배경', d: '#FFF4E6', a: ['theme_header_cell_color'], i: [], hint: 'Android 전용 (iOS는 메인 배경을 사용)' },
      { k: 'title', label: '이름·채팅방 제목', d: '#4A3B2F', a: ['theme_title_color'], i: [['MainViewStyle-Primary', '-ios-text-color']] },
      { k: 'titlePressed', label: '이름 (눌림)', d: '#8C6E57', a: ['theme_title_pressed_color'], i: [['MainViewStyle-Primary', '-ios-highlighted-text-color']], adv: true },
      { k: 'description', label: '상태메시지', d: '#7A6553', a: ['theme_description_color'], i: [['MainViewStyle-Primary', '-ios-description-text-color']] },
      { k: 'descriptionPressed', label: '상태메시지 (눌림)', d: '#8C6E57', a: ['theme_description_pressed_color'], i: [['MainViewStyle-Primary', '-ios-description-highlighted-text-color']], adv: true },
      { k: 'paragraph', label: '마지막 메시지', d: '#7A6553', a: ['theme_paragraph_color'], i: [['MainViewStyle-Primary', '-ios-paragraph-text-color']] },
      { k: 'paragraphPressed', label: '마지막 메시지 (눌림)', d: '#8C6E57', a: ['theme_paragraph_pressed_color'], i: [['MainViewStyle-Primary', '-ios-paragraph-highlighted-text-color']], adv: true },
      { k: 'sectionTitle', label: '섹션 타이틀', d: '#F08A4B', a: ['theme_section_title_color'], i: [['SectionTitleStyle-Main', '-ios-text-color', '-ios-text-alpha']] },
      { k: 'border', label: '리스트 구분선', d: '#264A3B2F', a: ['theme_body_cell_border_color'], i: [['SectionTitleStyle-Main', 'border-color', 'border-alpha']] },
      { k: 'cell', label: '리스트 배경', d: '#00FFFFFF', a: ['theme_body_cell_color'], i: [['MainViewStyle-Primary', '-ios-normal-background-color', '-ios-normal-background-alpha']], adv: true },
      { k: 'cellPressed', label: '리스트 배경 (눌림)', d: '#14000000', a: ['theme_body_cell_pressed_color'], i: [['MainViewStyle-Primary', '-ios-selected-background-color', '-ios-selected-background-alpha']] },
      { k: 'bgSecondary', label: '지금·더보기 탭 배경', d: '#FFF4E6', a: ['theme_body_secondary_cell_color'], i: [['MainViewStyle-Secondary', 'background-color']] },
      { k: 'featurePrimary', label: '서비스 버튼 텍스트', d: '#7A6553', a: ['theme_feature_primary_color'], i: [['FeatureStyle-Primary', '-ios-text-color']] },
      { k: 'featurePrimaryPressed', label: '서비스 버튼 (눌림)', d: '#8C6E57', a: ['theme_feature_primary_pressed_color'], i: [], adv: true },
      { k: 'tabText', label: '헤더 탭·페이지 점', d: '#C4AE9B', a: ['theme_feature_browse_tab_color'], i: [['HeaderStyle-Main', '-ios-tab-text-color']] },
      { k: 'tabTextActive', label: '헤더 탭 (선택)', d: '#4A3B2F', a: ['theme_feature_browse_tab_focused_color'], i: [['HeaderStyle-Main', '-ios-tab-highlighted-text-color']] },
    ],
  },
  {
    id: 'tab', label: '하단 탭바', icon: 'tab',
    items: [
      { k: 'tabBarBg', label: '탭바 배경', d: '#00FFFFFF', a: ['theme_maintab_cell_color'], i: [['TabBarStyle-Main', 'background-color']] },
      { k: 'tabIcon', label: '탭 아이콘 (자동 생성용)', d: '#C4AE9B', a: [], i: [], gen: true, hint: '아이콘을 직접 올리지 않으면 이 색으로 그려요' },
      { k: 'tabIconActive', label: '탭 아이콘 선택 (자동 생성용)', d: '#F08A4B', a: [], i: [], gen: true },
      { k: 'bannerBg', label: '탭 배너 배경', d: '#4A3B2F', a: ['theme_tab_bannerbadge_background_color'], i: [['BottomBannerStyle', 'background-color']], hint: '어두운 색 권장' },
      { k: 'bannerLightBg', label: '라이트 배너 배경', d: '#4A3B2F', a: ['theme_tab_lightbannerbadge_background_color'], i: [['BottomBannerStyle-Light', 'background-color']], adv: true },
    ],
  },
  {
    id: 'chat', label: '채팅방', icon: 'chat',
    items: [
      { k: 'chatBg', label: '채팅방 배경', d: '#FBE3C8', a: ['theme_chatroom_background_color'], i: [['BackgroundStyle-ChatRoom', 'background-color']] },
      { k: 'bubbleMeFill', label: '보낸 말풍선 (자동 생성용)', d: '#F08A4B', a: [], i: [], gen: true },
      { k: 'bubbleMeText', label: '보낸 말풍선 글자', d: '#FFFFFF', a: ['theme_chatroom_bubble_me_color'], i: [['MessageCellStyle-Send', '-ios-text-color'], ['MessageCellStyle-Send', '-ios-selected-text-color']] },
      { k: 'bubbleYouFill', label: '받은 말풍선 (자동 생성용)', d: '#FFFFFF', a: [], i: [], gen: true },
      { k: 'bubbleYouText', label: '받은 말풍선 글자', d: '#4A3B2F', a: ['theme_chatroom_bubble_you_color'], i: [['MessageCellStyle-Receive', '-ios-text-color'], ['MessageCellStyle-Receive', '-ios-selected-text-color']] },
      { k: 'unread', label: '안 읽음 숫자', d: '#F08A4B', a: ['theme_chatroom_unread_count_color'], i: [['MessageCellStyle-Send', '-ios-unread-text-color'], ['MessageCellStyle-Receive', '-ios-unread-text-color']] },
      { k: 'inputBg', label: '입력창 배경', d: '#FFFFFF', a: ['theme_chatroom_input_bar_background_color'], i: [['InputBarStyle-Chat', 'background-color']] },
      { k: 'inputText', label: '입력창 글자', d: '#191919', a: ['theme_chatroom_input_bar_color'], i: [['InputBarStyle-Chat', '-ios-button-text-color']], hint: '권장: #191919 또는 #F2F2F2' },
      { k: 'inputField', label: '입력칸·메뉴 버튼 배경', d: '#0F000000', a: ['theme_chatroom_input_bar_menu_button_color'], i: [['InputBarStyle-Chat', '-ios-button-normal-background-color', '-ios-button-normal-background-alpha']], hint: '권장: 검정 6% 또는 흰색 10%' },
      { k: 'inputMenuIcon', label: '입력창 메뉴 아이콘', d: '#F08A4B', a: ['theme_chatroom_input_bar_menu_icon_color'], i: [['InputBarStyle-Chat', '-ios-button-normal-foreground-color']] },
      { k: 'inputMenuIconPressed', label: '메뉴 아이콘 (눌림)', d: '#C96A31', a: [], i: [['InputBarStyle-Chat', '-ios-button-highlighted-foreground-color']], adv: true },
      { k: 'sendBg', label: '보내기 버튼', d: '#F08A4B', a: ['theme_chatroom_input_bar_send_button_color'], i: [['InputBarStyle-Chat', '-ios-send-normal-background-color']] },
      { k: 'sendBgPressed', label: '보내기 버튼 (눌림)', d: '#C96A31', a: [], i: [['InputBarStyle-Chat', '-ios-send-highlighted-background-color']], adv: true },
      { k: 'sendIcon', label: '보내기 아이콘', d: '#FFFFFF', a: ['theme_chatroom_input_bar_send_icon_color'], i: [['InputBarStyle-Chat', '-ios-send-normal-foreground-color']] },
      { k: 'sendIconPressed', label: '보내기 아이콘 (눌림)', d: '#FFF4E6', a: [], i: [['InputBarStyle-Chat', '-ios-send-highlighted-foreground-color']], adv: true },
    ],
  },
  {
    id: 'passcode', label: '잠금화면', icon: 'lock',
    items: [
      { k: 'passcodeBg', label: '잠금화면 배경', d: '#FBE3C8', a: ['theme_passcode_background_color'], i: [['BackgroundStyle-Passcode', 'background-color']] },
      { k: 'passcodeText', label: '타이틀 글자', d: '#4A3B2F', a: ['theme_passcode_color'], i: [['LabelStyle-PasscodeTitle', '-ios-text-color']] },
      { k: 'keypadBg', label: '키패드 배경', d: '#FFF9F2', a: ['theme_passcode_keypad_background_color'], i: [['PasscodeStyle', '-ios-keypad-background-color']] },
      { k: 'keypadText', label: '키패드 숫자', d: '#4A3B2F', a: ['theme_passcode_keypad_color'], i: [['PasscodeStyle', '-ios-keypad-text-normal-color']] },
      { k: 'keypadPressedText', label: '키패드 숫자 (눌림)', d: '#C4AE9B', a: ['theme_passcode_keypad_pressed_color'], i: [], adv: true },
      { k: 'keypadPressedBg', label: '키패드 눌림 원', d: '#99FBE3C8', a: ['theme_passcode_keypad_pressed_background_color'], i: [], hint: 'iOS는 이 색으로 눌림 이미지를 만들어요' },
      { k: 'patternLine', label: '패턴 잠금 선', d: '#F0B98B', a: ['theme_passcode_pattern_line_color'], i: [], adv: true },
    ],
  },
  {
    id: 'noti', label: '알림·배너', icon: 'bell',
    items: [
      { k: 'notiBg', label: '알림 배경', d: '#FFE7CF', a: ['theme_notification_background_color'], i: [['BackgroundStyle-MessageNotificationBar', 'background-color']] },
      { k: 'notiBgPressed', label: '알림 배경 (눌림)', d: '#FBD3AE', a: ['theme_notification_background_pressed_color'], i: [], adv: true },
      { k: 'notiName', label: '알림 이름', d: '#4A3B2F', a: ['theme_notification_color'], i: [['LabelStyle-MessageNotificationBarName', '-ios-text-color']] },
      { k: 'notiMessage', label: '알림 메시지', d: '#7A6553', a: [], i: [['LabelStyle-MessageNotificationBarMessage', '-ios-text-color']] },
      { k: 'shareBg', label: '전달완료 배너 배경', d: '#FFF9F2', a: ['theme_direct_share_background_color'], i: [['BackgroundStyle-DirectShareBar', 'background-color']] },
      { k: 'shareText', label: '전달완료 배너 글자', d: '#4A3B2F', a: ['theme_direct_share_color'], i: [['LabelStyle-DirectShareBarName', '-ios-text-color']] },
      { k: 'shareButton', label: '전달완료 버튼·메시지', d: '#F08A4B', a: ['theme_direct_share_button_color'], i: [['LabelStyle-DirectShareBarMessage', '-ios-text-color']] },
    ],
  },
];

export const COLOR_ITEMS = COLOR_GROUPS.flatMap(g => g.items);
export const COLOR_BY_KEY = Object.fromEntries(COLOR_ITEMS.map(c => [c.k, c]));

// 이미지 슬롯. base: 기준 크기(iOS @3x == Android xxhdpi 근사). gen: 자동 생성 가능 여부.
// fit: cover(꽉 채우기) / contain, anchor: top | center
export const IMAGE_GROUPS = [
  {
    id: 'bg', label: '배경 이미지',
    items: [
      { k: 'mainBg', label: '메인 배경', size: [1125, 2250], fit: 'cover', anchor: 'top', opt: true, hint: '가로 1 : 세로 2, 상단 기준으로 잘려요' },
      { k: 'chatBg', label: '채팅방 배경', size: [1125, 2250], fit: 'cover', anchor: 'center', opt: true, hint: '가로 1 : 세로 2' },
      { k: 'tabBg', label: '탭바 배경', size: [1410, 147], fit: 'cover', anchor: 'center', opt: true },
      { k: 'passcodeBg', label: '잠금화면 배경', size: [1200, 1200], fit: 'cover', anchor: 'center', opt: true, hint: '키패드 위 영역, 가운데 기준으로 잘려요' },
    ],
  },
  {
    id: 'tabicons', label: '탭 아이콘',
    items: [
      { k: 'icoFriends', label: '친구', size: [114, 114], gen: 'friends' },
      { k: 'icoFriendsOn', label: '친구 (선택)', size: [114, 114], gen: 'friends', on: true },
      { k: 'icoChats', label: '채팅', size: [114, 114], gen: 'chats' },
      { k: 'icoChatsOn', label: '채팅 (선택)', size: [114, 114], gen: 'chats', on: true },
      { k: 'icoNow', label: '지금·오픈채팅', size: [114, 114], gen: 'now' },
      { k: 'icoNowOn', label: '지금 (선택)', size: [114, 114], gen: 'now', on: true },
      { k: 'icoShopping', label: '쇼핑', size: [114, 114], gen: 'shopping' },
      { k: 'icoShoppingOn', label: '쇼핑 (선택)', size: [114, 114], gen: 'shopping', on: true },
      { k: 'icoMore', label: '더보기', size: [114, 114], gen: 'more' },
      { k: 'icoMoreOn', label: '더보기 (선택)', size: [114, 114], gen: 'more', on: true },
      { k: 'icoCall', label: '통화·게임', size: [114, 114], gen: 'call' },
      { k: 'icoCallOn', label: '통화 (선택)', size: [114, 114], gen: 'call', on: true },
    ],
  },
  {
    id: 'bubbles', label: '말풍선',
    items: [
      { k: 'bubbleMe1', label: '보낸 말풍선 · 첫 번째', size: [120, 105], gen: 'bubble', side: 'me', tail: true },
      { k: 'bubbleMe2', label: '보낸 말풍선 · 이어서', size: [120, 105], gen: 'bubble', side: 'me', tail: false },
      { k: 'bubbleYou1', label: '받은 말풍선 · 첫 번째', size: [120, 105], gen: 'bubble', side: 'you', tail: true },
      { k: 'bubbleYou2', label: '받은 말풍선 · 이어서', size: [120, 105], gen: 'bubble', side: 'you', tail: false },
    ],
  },
  {
    id: 'passcode', label: '잠금화면',
    items: [
      { k: 'pc1', label: '비밀번호 1', size: [132, 132], gen: 'bullet' },
      { k: 'pc1On', label: '비밀번호 1 (입력)', size: [132, 132], gen: 'bullet', on: true },
      { k: 'pc2', label: '비밀번호 2', size: [132, 132], gen: 'bullet' },
      { k: 'pc2On', label: '비밀번호 2 (입력)', size: [132, 132], gen: 'bullet', on: true },
      { k: 'pc3', label: '비밀번호 3', size: [132, 132], gen: 'bullet' },
      { k: 'pc3On', label: '비밀번호 3 (입력)', size: [132, 132], gen: 'bullet', on: true },
      { k: 'pc4', label: '비밀번호 4', size: [132, 132], gen: 'bullet' },
      { k: 'pc4On', label: '비밀번호 4 (입력)', size: [132, 132], gen: 'bullet', on: true },
      { k: 'keypadPressed', label: '키패드 눌림 (iOS)', size: [180, 180], gen: 'keypad' },
    ],
  },
  {
    id: 'etc', label: '아이콘·프로필',
    items: [
      { k: 'themeIcon', label: '테마 아이콘 (앱/목록)', size: [432, 432], gen: 'themeIcon', fit: 'cover', anchor: 'center', hint: 'iOS 설정 목록·Android 앱 아이콘에 쓰여요' },
      { k: 'profile', label: '기본 프로필', size: [360, 360], gen: 'profile', fit: 'cover', anchor: 'center' },
      { k: 'addFriend', label: '친구 추가 버튼', size: [126, 102], gen: 'addFriend' },
      { k: 'addFriendOn', label: '친구 추가 버튼 (눌림)', size: [126, 102], gen: 'addFriend', on: true },
      { k: 'splash', label: '스플래시 (Android 11 이하)', size: [1440, 2560], gen: 'splash', fit: 'cover', anchor: 'center', hint: 'Android 12 이상에서는 표시되지 않아요' },
    ],
  },
];

export const IMAGE_ITEMS = IMAGE_GROUPS.flatMap(g => g.items);
export const IMAGE_BY_KEY = Object.fromEntries(IMAGE_ITEMS.map(c => [c.k, c]));

export function defaultTheme() {
  const colors = {};
  COLOR_ITEMS.forEach(c => { colors[c.k] = c.d; });
  return {
    v: 1,
    meta: {
      name: 'My Theme', nameKo: '나의 테마', nameJa: '',
      id: 'mytheme', author: '', version: '1.0.0', url: '', dark: false,
    },
    colors,
    images: {}, // key -> { src: dataURL, w, h }
    bubble: {
      radius: 14, // 1x pt
      me: { insets: [10, 11, 7, 17], cap: [17, 17] },   // top,left,bottom,right / capX,capY (1x)
      you: { insets: [10, 17, 7, 11], cap: [22, 17] },
    },
  };
}

// ---- 색 유틸 ----
// 내부 표기: #RRGGBB 또는 #AARRGGBB(Android 방식)
export function parseColor(str) {
  let s = String(str || '').trim().replace(/^#/, '');
  if (s.length === 3) s = s.split('').map(c => c + c).join('');
  if (s.length === 4) s = s.split('').map(c => c + c).join('');
  if (!/^[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(s)) return null;
  let a = 1, rgb = s;
  if (s.length === 8) { a = parseInt(s.slice(0, 2), 16) / 255; rgb = s.slice(2); }
  return { hex: '#' + rgb.toUpperCase(), a };
}
export function toAndroid(hex, a) {
  const p = parseColor(hex); if (!p) return '#FF000000';
  const alpha = a ?? p.a;
  if (alpha >= 0.999) return p.hex;
  return '#' + Math.round(alpha * 255).toString(16).padStart(2, '0').toUpperCase() + p.hex.slice(1);
}
export function toCss(str) {
  const p = parseColor(str) || { hex: '#000000', a: 1 };
  const r = parseInt(p.hex.slice(1, 3), 16), g = parseInt(p.hex.slice(3, 5), 16), b = parseInt(p.hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${+p.a.toFixed(3)})`;
}
export function shade(str, amt) { // amt -1..1 (음수 = 어둡게)
  const p = parseColor(str) || { hex: '#000000', a: 1 };
  const ch = [1, 3, 5].map(i => parseInt(p.hex.slice(i, i + 2), 16)).map(v => amt < 0 ? v * (1 + amt) : v + (255 - v) * amt);
  return '#' + ch.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
}
export function sanitizeId(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9_]/g, '').replace(/^[0-9_]+/, '') || 'mytheme';
}

// Android 9-patch 내용 영역 = iOS 인셋 - 앱 내부 여백 (샘플 테마 실측값, pt)
// [위, 왼쪽, 아래, 오른쪽]
export const ANDROID_PAD_OFFSET = { me: [6, 4.3, 3, 7], you: [6, 7, 3, 4.3] };
export const insetsToAndroid = (side, ins) => ins.map((v, i) => Math.max(1, v - ANDROID_PAD_OFFSET[side][i]));
export const insetsFromAndroid = (side, pad) => pad.map((v, i) => Math.round(v + ANDROID_PAD_OFFSET[side][i]));
