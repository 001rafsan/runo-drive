// The four cars: words and numbers for the menu and the game (the shapes are in vbody.js). Speed, grip, corners.
export const KEY = 'runo-drive-car';
export const GARAGE = {
  shark: { name: 'শার্ক', word: 'SHARK GT', stats: [92, 84, 86], line: 'সব রাস্তায় সমান ভালো' },
  tiger: { name: 'টাইগার', word: 'TIGER S', stats: [88, 95, 80], line: 'ভেজা রাস্তায় সবচেয়ে বেশি গ্রিপ' },
  doyel: { name: 'দোয়েল', word: 'DOYEL R', stats: [80, 90, 97], line: 'বাঁকে সবার সেরা' },
  chitra: { name: 'চিত্রা', word: 'CHITRA X', stats: [98, 80, 82], line: 'সোজা রাস্তায় সবচেয়ে দ্রুত' },
};
export const chosen = () => { try { const c = localStorage.getItem(KEY); if (GARAGE[c]) return c; } catch { /* private window */ } return 'shark'; };
