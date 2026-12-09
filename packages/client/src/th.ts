import { ADVENTURERS, type AdventurerDef, type Effect, type Scoring } from '@night-bazaar/engine';

const suits = {
  seers: 'โหราจารย์',
  alchemists: 'นักปรุงธาตุ',
  enchanters: 'นักร่ายมนตร์',
  hunters: 'นักล่า',
  mercenaries: 'ทหารรับจ้าง',
  smiths: 'ช่างตีเหล็ก',
};
const markets = { moonlit: 'แผงจันทรา', daylight: 'แผงสุริยัน' };
const targets = { self: 'คุณ', neighbor: 'เพื่อนบ้าน 1 คน', opponents: 'คู่แข่งทุกคน' };

// Card text built from the card data, e.g. "คุณได้ เหรียญเงิน 1 ต่อ นักล่า ในกิลด์".
const effectText = (e: Effect) => {
  const gains = [e.silver && `เหรียญเงิน ${e.silver}`, e.charms && `เครื่องราง ${e.charms}`].filter(Boolean).join(' + ');
  const per = !e.per ? '' : ` ต่อ ${'suit' in e.per ? suits[e.per.suit] : 'market' in e.per ? markets[e.per.market] : 'ขวดต้องสาป'} ในกิลด์`;
  return `${targets[e.to]}ได้ ${gains}${per}`;
};
const areas = { row: 'ในแถวนี้', column: 'ในคอลัมน์นี้', cross: 'ในแถวและคอลัมน์นี้' };
const scoringText = (s: Scoring) => {
  switch (s.type) {
    case 'per':
      return `${s.points} แต้ม ต่อ${s.suit ? suits[s.suit] : 'นักผจญภัย'} ${s.area ? areas[s.area] : 'ในกิลด์'}`;
    case 'distinct':
      return `${s.points} แต้ม ต่ออาชีพที่ต่างกัน`;
    case 'missing':
      return s.suit ? `${s.points} แต้ม ถ้าไม่มี${suits[s.suit]}` : `${s.points} แต้ม ต่ออาชีพที่ไม่มีในกิลด์`;
    case 'sets':
      return `${s.points} แต้ม ต่อชุด ${s.suits.map((x) => suits[x]).join(' + ')}`;
    case 'vial':
      return `ขวดยา: เก็บเหรียญเงินได้ ${s.capacity} (เหรียญละ 1 แต้ม)`;
  }
};
const cardText = (a: AdventurerDef) =>
  [
    a.suits?.map((s) => suits[s]).join(' · '),
    ...(a.ability ?? []).map(effectText),
    a.discount && `ลดราคา${markets[a.discount.market]} ${a.discount.amount}`,
    a.scoring && `★ ${scoringText(a.scoring)}`,
  ].filter(Boolean) as string[];

// Every Thai string shown in the game. No UI text is written anywhere else.
export const th = {
  title: 'ตลาดราตรี',
  home: {
    nameLabel: 'ชื่อที่แสดง',
    createTable: 'เปิดโต๊ะใหม่',
    codeLabel: 'รหัสห้อง',
    joinTable: 'เข้าร่วมโต๊ะ',
    nameRequired: 'กรุณาใส่ชื่อที่แสดง',
    codeRequired: 'กรุณาใส่รหัสห้อง 6 ตัว',
    joinFailed: 'เข้าร่วมโต๊ะไม่ได้ ตรวจสอบรหัสห้องอีกครั้ง',
    connectFailed: 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้',
    disconnected: 'การเชื่อมต่อกับโต๊ะหลุด',
  },
  joinError: {
    missing: 'ไม่พบโต๊ะนี้ ตรวจสอบรหัสห้องอีกครั้ง',
    full: 'โต๊ะนี้เต็มแล้ว',
    started: 'โต๊ะนี้เริ่มเกมไปแล้ว',
  },
  waiting: {
    title: 'ห้องรอ',
    shareCode: 'แชร์รหัสห้องนี้ให้เพื่อน',
    seat: (n: number) => `ที่นั่ง ${n}`,
    open: 'ว่าง',
    closed: 'ปิด',
    host: 'โฮสต์',
    closeSeat: 'ปิดที่นั่ง',
    openSeat: 'เปิดที่นั่ง',
    turnTimer: 'เวลาต่อตา',
    timer: (seconds: number) => (seconds === 0 ? 'ไม่จำกัดเวลา' : `${seconds} วินาที`),
    start: 'เริ่มเกม',
    needPlayers: 'ต้องมีผู้เล่นอย่างน้อย 2 คนจึงเริ่มเกมได้',
    waitingForHost: 'รอโฮสต์เริ่มเกม',
    leave: 'ออกจากห้อง',
  },
  table: {
    roomCode: 'รหัสห้อง',
    yourTurn: 'ตาของคุณ: เลือกนักผจญภัยจากตลาดที่เปิด แล้ววางในกิลด์',
    theirTurn: (name: string) => `ตาของ ${name}`,
    pickSpot: 'เลือกช่องในกิลด์ของคุณ',
    gameOver: 'เกมจบแล้ว',
    you: 'คุณ',
    guild: 'กิลด์',
    moon: 'พระจันทร์',
    deckCount: (n: number) => `เหลือในกอง ${n} ใบ`,
    cost: (n: number) => `ราคา ${n}`,
    rejected: 'การกระทำนี้ไม่ถูกกติกา',
    resources: (silver: number, charms: number) => `เหรียญเงิน ${silver} · เครื่องราง ${charms}`,
    bottle: 'รับเป็นขวดต้องสาป',
    bottledCurse: 'ขวดต้องสาป',
    moveMoon: 'ใช้เครื่องราง: ย้ายพระจันทร์ไปอีกแผง',
    refreshMarket: 'ใช้เครื่องราง: ทิ้งการ์ดแผงที่เปิดแล้วเปิดใหม่ 3 ใบ',
    discard: (n: number) => `กองทิ้ง ${n} ใบ`,
    neighborBefore: (name: string) => `ให้เพื่อนบ้านก่อนหน้า (${name})`,
    neighborAfter: (name: string) => `ให้เพื่อนบ้านถัดไป (${name})`,
    moonfallIn: (n: number) => `เดือนลับในอีก ${n} ตา`,
    moonfall: (market: string) => `เดือนลับ! พระจันทร์ย้ายไปที่${market}`,
  },
  final: {
    title: 'คะแนนสุดท้าย',
    winner: (names: string[]) => (names.length > 1 ? `เสมอ! ผู้ชนะร่วม: ${names.join(', ')}` : `ผู้ชนะ: ${names[0]}`),
    points: (n: number) => `${n} แต้ม`,
    vial: (n: number) => `(เก็บเหรียญเงิน ${n})`,
    charms: (n: number) => `เครื่องราง ${n}: ${n} แต้ม`,
    silverLeft: (n: number) => `เหรียญเงินเหลือ ${n} (ใช้ตัดสินเมื่อคะแนนเท่ากัน)`,
  },
  markets,
  suits,
  cardText: Object.fromEntries(ADVENTURERS.map((a) => [a.id, cardText(a)])) as Record<string, string[]>,
  // shortcut: numbered placeholder names, ticket 13 writes a Thai name for each original adventurer
  adventurers: Object.fromEntries(
    ADVENTURERS.map((a) => [a.id, `${a.market === 'moonlit' ? 'นักผจญภัยจันทรา' : 'นักผจญภัยสุริยัน'} ${Number(a.id.slice(-2))}`]),
  ) as Record<string, string>,
};
