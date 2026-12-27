// What the menu, the rules page and the cards of RUNO Drive say and look like
import { GARAGE, KEY } from './garage.js';
const BIG = { D: 'DRIVE', S: 'SHIFT', J: 'APEX', B: 'BRAKE' }, SUB = { D: 'গ্যাস', S: 'গিয়ার', J: 'বাঁক', B: 'ব্রেক' };
// one mountain road, three kinds of light; action.js knows which is which
export const WORLDS = [
  { n: 5, label: 'বৃষ্টিভেজা ভোর', ride: 'ভেজা পাহাড়ি পথ', title: 'MEGHLA', en: 'Rain Pass', chip: 'হ্রদের ঘাট থেকে মেঘ পেরিয়ে পাহাড়ি গ্রাম', light: ['#8fb4d8', '#d8a86a'] },
  { n: 6, label: 'সোনালি বিকেল', ride: 'শুকনো রাস্তা, নিচু সূর্য', title: 'SONALI', en: 'Golden Pass', chip: 'রোদ পড়ে আসছে, রাস্তা শুকনো, গতি তোলার সময়', light: ['#ffb45e', '#c86a3a'] },
  { n: 7, label: 'নীল সন্ধ্যা', ride: 'হেডলাইটের আলোয়', title: 'GODHULI', en: 'Blue Hour Pass', chip: 'আলো নিভে আসছে, হেডলাইট জ্বেলে পাহাড় পেরোও', light: ['#7c86d8', '#e08a9a'] },
];
const look = way => Object.fromEntries(WORLDS.map(w => [w.n, { ...w, facts: [['পথ', '৭.৮ কিমি'], ['ধরন', way]] }]));
export default {
  // the menu (vibe.js)
  vibe: { name: 'drive', start: 'গাড়িতে ওঠো', order: WORLDS.map(w => w.n), vars: { hot: '#ffffff', ink: '#0b0d12', track: '-.02em' }, garage: { key: KEY, title: 'তোমার গাড়ি', bars: ['গতি', 'গ্রিপ', 'বাঁক'], list: GARAGE }, keys: [['W S', 'গ্যাস, ব্রেক'], ['A D', 'ঘোরানো'], ['Space', 'হ্যান্ডব্রেক'], ['C', 'ক্যামেরা'], ['R', 'গাড়ি ঠিক'], ['P', 'বিরতি']] },
  key: 'drive', tag: 'DRIVE', top: 'LAKE · FOREST · PASS', piece: 'গাড়ি',
  showcase: [['r', 'D'], ['y', 'S'], ['b', 'J'], ['g', 'B'], ['o', 'D'], ['p', 'S'], ['r', 'J'], ['b', 'B'], ['y', 'D'], ['x', 'back']],
  toss: [['r', 'D'], ['y', 'S'], ['b', 'J'], ['g', 'B'], ['o', 'S'], ['p', 'J'], ['r', 'B'], ['b', 'D']],
  face(g, c, v, K) { K.card(c, BIG[v] || v, v, SUB[v] || ''); },
  labels: Object.fromEntries(WORLDS.map(w => [w.n, w.label])), foe: Object.fromEntries(WORLDS.map(w => [w.n, [3]])), modes: Object.fromEntries(WORLDS.map(w => [w.n, w.ride])),
  look: { classic: look('একা, সঙ্গে চলতি গাড়ি'), quick: look('চারজনের রেস') },
  variants: {
    classic: { name: 'ঘুরে বেড়াই', cards: 'সময়ের তাড়া নেই।', last: ['শেষ', 'পাহাড়ি গ্রামে পৌঁছানো।'], word: 'DRIVE' },
    quick: { name: 'রেস', cards: 'তিনজনের সঙ্গে রেস।', last: ['প্রথম', 'সবার আগে গ্রামে পৌঁছাও।'], word: 'DRIVE' },
  },
  rules: `<li>একটা পাহাড়ি রাস্তা, ৭.৮ কিলোমিটার: <b>হ্রদের ঘাট</b> থেকে বন আর গিরিপথ পেরিয়ে <b>পাহাড়ি গ্রাম</b>। আলো তিন রকম: বৃষ্টিভেজা ভোর, সোনালি বিকেল, নীল সন্ধ্যা।</li>
<li><b>কম্পিউটারে</b>: W / ↑ গ্যাস, S / ↓ ব্রেক আর পেছনে যাওয়া, A D / ← → ঘোরানো, <b>Space</b> হ্যান্ডব্রেক, C ক্যামেরা, H হর্ন, P বিরতি। গেমপ্যাডেও চলে।</li>
<li><b>ফোনে</b>: বাঁ দিকে আঙুল টেনে ঘোরাও, ডানে গ্যাস আর ব্রেকের প্যাডেল।</li>
<li><b>ভেজা রাস্তায়</b> চাকা কম ধরে, জমা পানিতে গাড়ি টানে। বাঁকের আগে ব্রেক করো, বাঁক পেরিয়ে গ্যাস দাও।</li>
<li><b>ধাক্কা</b> খেলে গাড়ি তোবড়ায় আর গতি কমে। <b>R</b> চাপলে গাড়ি ঠিক হয়ে রাস্তায় ফেরে।</li>
<li>চারটা গাড়ি, চার রকম স্বভাব। মেনু থেকে বেছে নাও।</li>
<li class="rm">ঘুরে বেড়াই: তাড়া নেই। রাস্তায় উল্টো দিক থেকেও গাড়ি আসে, দেখে চালাও।</li><li class="rc">রেস: তিনজন প্রতিদ্বন্দ্বী, তিন গোনা, তারপর গ্রাম পর্যন্ত। তোমার সেরা সময় জমা থাকে।</li>`,
};
