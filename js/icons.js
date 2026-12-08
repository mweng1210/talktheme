// UI 라인 아이콘 (24 단위, stroke=currentColor)
const P = {
  home: '<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
  tab: '<rect x="3.5" y="4" width="17" height="16" rx="3"/><path d="M3.5 15.5h17M8 18h.01M12 18h.01M16 18h.01"/>',
  chat: '<path d="M12 4.5c-4.7 0-8.5 3-8.5 6.8 0 2.3 1.4 4.4 3.6 5.6l-.7 3.1 3.3-2c.7.1 1.5.2 2.3.2 4.7 0 8.5-3 8.5-6.9S16.7 4.5 12 4.5z"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2"/>',
  bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2H5z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
  phone: '<rect x="6.5" y="3" width="11" height="18" rx="2.5"/><path d="M10.5 18h3"/>',
  package: '<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
};
export const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${P[name] || ''}</svg>`;
