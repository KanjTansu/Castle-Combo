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
// It is the screen-reader wording of a card; the visible card draws the same data with icons (cardText.ts).
const countText = (c: NonNullable<Effect['per']>) => {
  if ('suit' in c) return suits[c.suit];
  if ('market' in c) return `นักผจญภัย${markets[c.market]}`;
  if ('bottled' in c) return 'ขวดต้องสาป';
  if ('discount' in c) return 'การ์ดลดราคา';
  if ('cells' in c) return c.cells === 'filled' ? 'ช่องที่มีการ์ด' : 'ช่องว่าง';
  return 'costAtMost' in c ? `นักผจญภัยราคาไม่เกิน ${c.costAtMost}` : `นักผจญภัยราคา ${c.costAtLeast} ขึ้นไป`;
};
const effectText = (e: Effect) => {
  if (e.fill) return `เติมเหรียญเงิน ${e.fill} ลงคลังทุกใบในกิลด์`;
  const gains = [e.silver && `เหรียญเงิน ${e.silver}`, e.charms && `เครื่องราง ${e.charms}`].filter(Boolean).join(' + ');
  const where = e.of ? 'ในกิลด์ของเพื่อนบ้าน 1 คน' : 'ในกิลด์';
  return `${e.or === 1 ? 'หรือ' : ''}${targets[e.to]}ได้ ${gains}${e.per ? ` ต่อ ${countText(e.per)} ${where}` : ''}`;
};
const positions = {
  'top-row': 'แถวบน',
  'middle-row': 'แถวกลาง',
  'bottom-row': 'แถวล่าง',
  'left-column': 'คอลัมน์ซ้าย',
  'center-column': 'คอลัมน์กลาง',
  'right-column': 'คอลัมน์ขวา',
  corner: 'มุม',
  edge: 'กลางขอบ',
};
const areas = { row: 'ในแถวนี้', column: 'ในคอลัมน์นี้', cross: 'ในแถวและคอลัมน์นี้' };
const scoringText = (s: Scoring) => {
  switch (s.type) {
    case 'per':
      return `${s.points} แต้ม ต่อ${countText(s)} ${s.area ? areas[s.area] : 'ในกิลด์'}`;
    case 'cursed':
      return `${s.points} แต้ม ถ้ามีขวดต้องสาปในกิลด์`;
    case 'position':
      return `${s.points} แต้ม ถ้าอยู่${positions[s.position]}ของกิลด์`;
    case 'distinct':
      return `${s.points} แต้ม ต่ออาชีพที่ต่างกัน ${s.area ? areas[s.area] : 'ในกิลด์'}`;
    case 'missing':
      return s.suit ? `${s.points} แต้ม ถ้าไม่มี${suits[s.suit]}` : `${s.points} แต้ม ต่ออาชีพที่ไม่มีในกิลด์`;
    case 'sets':
      return `${s.points} แต้ม ต่อชุด ${s.suits.map((x) => suits[x]).join(' + ')}`;
    case 'treasury':
      return `คลัง: เก็บเหรียญเงินได้ ${s.capacity} (เหรียญละ ${s.points ?? 1} แต้ม)`;
  }
};
const cardText = (a: AdventurerDef) =>
  [
    a.suits?.map((s) => suits[s]).join(' · '),
    ...(a.ability ?? []).map(effectText),
    a.discount && `ลดราคา${a.discount.market === 'both' ? 'ทั้งสองตลาด' : markets[a.discount.market]} ${a.discount.amount}`,
    a.moon && `ย้ายพระจันทร์ไป${markets[a.moon]}`,
    a.scoring && `★ ${scoringText(a.scoring)}`,
  ].filter(Boolean) as string[];

// Every Thai string shown in the game. No UI text is written anywhere else.
export const th = {
  title: 'ตลาดราตรี',
  home: {
    tagline: 'จ้างนักผจญภัย 9 คน จัดกิลด์ 3×3 แล้วชิงคะแนนกับเพื่อน',
    credit: 'ได้แรงบันดาลใจจาก Castle Combo',
    version: (v: string) => `v${v}`,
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
    apprentice: 'AI มือใหม่',
    veteran: 'AI ทหารผ่านศึก',
    seatSetting: (n: number) => `ตั้งค่าที่นั่ง ${n}`,
    // default names for AI Seats, picked by number by the server (AI_NAME_COUNT of them)
    aiNames: ['มะลิ', 'ตะวัน', 'พิมพ์', 'ภูผา', 'ชบา', 'เมฆา', 'ลำดวน', 'สายฟ้า', 'บัวบูชา', 'อัคนี'],
    // an AI Seat at the table: its name, marked as an AI
    aiName: (name: string) => `${name} (AI)`,
    aiNameLabel: (n: number) => `ชื่อ AI ที่นั่ง ${n}`,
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
    takeover: 'AI เล่นแทน',
    takeoverName: (name: string) => `${name} (AI เล่นแทน)`,
    takeoverYou: 'หมดเวลา: AI กำลังเล่นตานี้แทนคุณ',
    timeLeft: (seconds: number) => `เหลือ ${seconds} วินาที`,
    reconnecting: 'การเชื่อมต่อหลุด กำลังเชื่อมต่อใหม่…',
    pickSpot: 'เลือกช่องในกิลด์ของคุณ',
    gameOver: 'เกมจบแล้ว',
    you: 'คุณ',
    guild: 'กิลด์',
    moon: 'พระจันทร์',
    deckCount: (n: number) => `เหลือในกอง ${n} ใบ`,
    suitsLeft: 'อาชีพที่เหลือ',
    suitsLeftDeck: 'ในกอง',
    suitsLeftFaceUp: 'เปิดอยู่',
    suitsLeftDiscard: 'กองทิ้ง',
    cost: (n: number) => `ราคา ${n}`,
    treasuryStored: (stored: number, capacity: number) => `เก็บเหรียญเงินในคลังแล้ว ${stored} จาก ${capacity}`,
    rejected: 'การกระทำนี้ไม่ถูกกติกา',
    resources: (silver: number, charms: number) => `เหรียญเงิน ${silver} · เครื่องราง ${charms}`,
    bottle: 'รับเป็นขวดต้องสาป',
    bottleCard: (name: string) => `รับ ${name} เป็นขวดต้องสาป`,
    bottledCurse: 'ขวดต้องสาป',
    moveMoon: 'ใช้เครื่องราง: ย้ายพระจันทร์ไปอีกแผง',
    refreshMarket: 'ใช้เครื่องราง: ทิ้งการ์ดแผงที่เปิดแล้วเปิดใหม่ 3 ใบ',
    turnSound: 'ปิดเสียงเตือนเมื่อถึงตาคุณ',
    soundOn: 'เสียงเตือนเปิดอยู่ กดเพื่อปิด',
    soundOff: 'เสียงเตือนปิดอยู่ กดเพื่อเปิด',
    moveMoonShort: 'ย้ายพระจันทร์',
    refreshMarketShort: 'เปิดแผงใหม่',
    charmActions: 'ใช้เครื่องราง 1 อันต่อตา',
    discard: (n: number) => `กองทิ้ง ${n} ใบ`,
    // one wording for both neighbor families: the neighbor gains, or the neighbor's Guild is counted
    neighborChoice: 'เพื่อนบ้าน:',
    neighborBefore: (name: string) => `เพื่อนบ้านก่อนหน้า (${name})`,
    neighborAfter: (name: string) => `เพื่อนบ้านถัดไป (${name})`,
    abilityChoice: 'เลือกรับ:',
    // the mark on an opponent's panel; with 2 Seats the one opponent is both neighbors
    neighborMark: { before: 'เพื่อนบ้านก่อนหน้า', after: 'เพื่อนบ้านถัดไป', both: 'เพื่อนบ้าน' },
    neighborBeforeShort: (name: string) => `ก่อนหน้า ${name}`,
    neighborAfterShort: (name: string) => `ถัดไป ${name}`,
    // the mark on the opening Seat
    openingSeat: 'เปิดรอบ',
    openingSeatWhy: 'ที่นั่งเปิดรอบเล่นก่อนทุกรอบ',
    moonfallWhy: 'เดือนลับย้ายพระจันทร์ไปอีกตลาดหลังจบตาของผู้เล่นคนหนึ่ง และจะบอกตอนต้นรอบนั้น',
    moonfallIn: (n: number) => `เดือนลับในอีก ${n} ตา`,
    noMoonfall: 'รอบนี้ไม่มีเดือนลับ',
    moonfall: (market: string) => `เดือนลับ! พระจันทร์ย้ายไปที่${market}`,
    silver: 'เหรียญเงิน',
    charms: 'เครื่องราง',
    enlarge: (name: string) => `ขยายกิลด์ของ ${name}`,
    close: 'ปิด',
    legend: 'ความหมายไอคอน',
    emptySpot: (row: number, col: number) => `ช่องว่าง แถว ${row} คอลัมน์ ${col}`,
    opponents: 'คู่แข่ง',
    projected: 'คะแนนคาดการณ์',
    signed: (n: number) => (n > 0 ? `+${n}` : `${n}`),
    scoreChange: (n: number) => `${n > 0 ? '+' : ''}${n} แต้ม`,
    scoreAfter: (n: number) => `รวม ${n}`,
    spotPreview: (silver: number, charms: number, change: number, score: number) =>
      `ได้เหรียญเงิน ${silver} เครื่องราง ${charms} คะแนนคาดการณ์ ${score} แต้ม (${change > 0 ? '+' : ''}${change})`,
  },
  final: {
    title: 'คะแนนสุดท้าย',
    winner: (names: string[]) => (names.length > 1 ? `เสมอ! ผู้ชนะร่วม: ${names.join(', ')}` : `ผู้ชนะ: ${names[0]}`),
    points: (n: number) => `${n} แต้ม`,
    treasury: (n: number) => `(เก็บเหรียญเงิน ${n})`,
    charms: (n: number) => `เครื่องราง ${n}: ${n} แต้ม`,
    silverLeft: (n: number) => `เหรียญเงินเหลือ ${n} (ใช้ตัดสินเมื่อคะแนนเท่ากัน)`,
    ranking: 'อันดับ',
    rank: (n: number) => `อันดับ ${n}`,
    winnerBadge: 'ผู้ชนะ',
    total: 'รวม',
    breakdown: (name: string) => `คะแนนของ ${name} แยกตามนักผจญภัย`,
    playAgain: 'เล่นอีกครั้ง',
    waitingForRematch: 'รอโฮสต์เริ่มเกมใหม่',
    backHome: 'กลับหน้าแรก',
  },
  markets,
  suits,
  // Card text templates for the drawn card (cardText.ts): {res} {suit} {who} {grid} {kinds} {count} {set} {card} {missing} become inline icons, {n} {cap} {market} text, {gains} a filled part.
  card: {
    effect: { self: 'ได้ {gains}', neighbor: 'เพื่อนบ้านได้ {gains}', opponents: 'คู่แข่งทุกคนได้ {gains}' },
    gain: '{res} {n}',
    gainJoin: ' + ',
    or: 'หรือ {gains}',
    // the joiner line between two Effects on a card
    orWord: 'หรือ',
    andWord: 'และ',
    per: ' ต่อ {count}',
    // counted in the chosen neighbor's Guild; short, so the line still fits the card
    perNeighbor: ' ต่อ {count} เพื่อนบ้าน',
    fill: 'เติม {res} {n} ลงคลังทุกใบ',
    cells: { filled: 'ช่องที่มีการ์ด', empty: 'ช่องว่าง' },
    costAtMost: '{card}{res} ≤ {n}',
    costAtLeast: '{card}{res} ≥ {n}',
    scoring: {
      per: {
        // no area icon means the whole Guild
        guild: 'ต่อ {who}',
        // the grid icon shows the area, so the words stay off the card to keep the condition on one line
        row: 'ต่อ {who} {grid}',
        column: 'ต่อ {who} {grid}',
        cross: 'ต่อ {who} {grid}',
      },
      distinct: 'ต่อ {kinds}',
      distinctArea: 'ต่อ {kinds} {grid}',
      missingAny: 'ต่อ {missing}',
      missingSuit: 'ถ้าไม่มี {suit}',
      sets: 'ต่อ {set}',
      cursed: 'ถ้ามี {bottle}',
      position: 'ถ้าอยู่ {grid}',
      // the points badge holds the points per Silver; the chest beside the condition shows the capacity
      treasury: '{res} ต่อ',
    },
  },
  // What each card icon means, shown in the icon legend.
  legend: {
    silver: 'เหรียญเงิน',
    charm: 'เครื่องราง',
    moonlit: 'นักผจญภัยจากแผงจันทรา',
    daylight: 'นักผจญภัยจากแผงสุริยัน',
    bottle: 'ขวดต้องสาป',
    kinds: 'อาชีพที่ไม่ซ้ำกัน (นับอาชีพละ 1 ครั้ง)',
    missing: 'อาชีพที่ไม่มีในกิลด์',
    card: 'การ์ดตามราคาที่พิมพ์บนการ์ด',
    discount: 'การ์ดลดราคา',
    row: 'ในแถวเดียวกับการ์ดนี้ (นับการ์ดนี้ด้วย)',
    column: 'ในคอลัมน์เดียวกับการ์ดนี้ (นับการ์ดนี้ด้วย)',
    cross: 'ในแถวและคอลัมน์เดียวกับการ์ดนี้ (นับการ์ดนี้ครั้งเดียว)',
    position: 'การ์ดนี้อยู่ในช่องสีเข้มของกิลด์ 3×3 ตอนจบเกม',
    moon: 'พระจันทร์',
  },
  // Development-only ?mock flow: the real rules in the browser, with bot Seats and the sample card catalog.
  mock: {
    banner: 'โหมดทดลอง: ใช้กติกาจริง แต่ข้อมูลการ์ดเป็นค่าตัวอย่าง',
    seats: 'ที่นั่ง',
    seatBot: 'มือใหม่ (บอท)',
    seatToggle: (n: number, state: string) => `ที่นั่ง ${n}: ${state} กดเพื่อเปลี่ยน`,
    botName: (n: number) => `มือใหม่ ${n}`,
  },
  // Sample names for the development-only ?preview table.
  preview: {
    seatName: (seat: number) => ['มะลิ', 'ตะวัน', 'พิมพ์', 'ภูผา', 'ชบา'][seat % 5],
  },
  cardText: Object.fromEntries(ADVENTURERS.map((a) => [a.id, cardText(a)])) as Record<string, string[]>,
  /** the same lines for any catalog entry (the dev pages use a sample catalog) */
  cardLines: cardText,
  /** the screen-reader wording of one ability part */
  effectLine: effectText,
  adventurers: {
    'moonlit-01': 'ผู้เฝ้าตะเกียงดาว',
    'moonlit-02': 'เด็กฝึกปรุงยา',
    'moonlit-03': 'แม่ค้าเทียนเสก',
    'moonlit-04': 'หมอดูไพ่จันทร์',
    'moonlit-05': 'นักจับแสงหิ่งห้อย',
    'moonlit-06': 'พ่อค้าเกลือสีรุ้ง',
    'moonlit-07': 'นักอ่านเส้นลายมือ',
    'moonlit-08': 'หมอยาสนามรบ',
    'moonlit-09': 'นักขลุ่ยกล่อมเมฆ',
    'moonlit-10': 'ผู้ตามรอยดาวตก',
    'moonlit-11': 'โหรหลวงพลัดถิ่น',
    'moonlit-12': 'เจ้าของหม้อพันปี',
    'moonlit-13': 'ช่างสลักอักขระ',
    'moonlit-14': 'ปราชญ์สามธาตุ',
    'moonlit-15': 'แม่เฒ่าตาทิพย์',
    'moonlit-16': 'ราชินีผ้าคลุมหมอก',
    'moonlit-17': 'คนเก็บน้ำค้าง',
    'moonlit-18': 'นางพรานเงาจันทร์',
    'moonlit-19': 'ทหารยามผู้ฝันแม่น',
    'moonlit-20': 'นักดักควันพิษ',
    'moonlit-21': 'คนขายแผนที่ดาว',
    'moonlit-22': 'นักต้มยาโชคลาภ',
    'moonlit-23': 'นักเล่านิทานมนตร์',
    'moonlit-24': 'ช่างกระจกทำนาย',
    'moonlit-25': 'เด็กทำนายฝน',
    'moonlit-26': 'นักกลั่นน้ำหอม',
    'moonlit-27': 'ผู้เรียกจันทร์',
    'moonlit-28': 'นักดูดาวหอเอียง',
    'moonlit-29': 'เด็กขายลูกแก้ว',
    'moonlit-30': 'พลเสบียงยาดอง',
    'moonlit-31': 'องครักษ์ดาบแสง',
    'moonlit-32': 'ช่างเป่าขวดยา',
    'moonlit-33': 'ช่างตีระฆังปัดเป่า',
    'moonlit-34': 'พรานผู้ฟังเสียงลม',
    'moonlit-35': 'คนบดสมุนไพร',
    'moonlit-36': 'ครูคาถาแผงลอย',
    'moonlit-37': 'นักสะสมขวดสาป',
    'moonlit-38': 'แฝดผู้ร่ายเวท',
    'moonlit-39': 'ผู้ทำนายคืนเพ็ญ',
    'daylight-01': 'พรานหนุ่มนำขบวน',
    'daylight-02': 'ช่างซ่อมขวดร้าว',
    'daylight-03': 'ยามเฝ้าแผง',
    'daylight-04': 'คู่หูนักดักสัตว์',
    'daylight-05': 'ช่างกระปุกออมสิน',
    'daylight-06': 'หัวหน้าคาราวาน',
    'daylight-07': 'นายพรานธนูยาว',
    'daylight-08': 'ช่างลับมีด',
    'daylight-09': 'ทหารพกยาแก้พิษ',
    'daylight-10': 'พรานดาวเหนือ',
    'daylight-11': 'ช่างตีดาบตลาด',
    'daylight-12': 'พลหอกแถวหน้า',
    'daylight-13': 'คนขายหนังสัตว์',
    'daylight-14': 'ช่างเหล็กลงอาคม',
    'daylight-15': 'นายกองมือเก๋า',
    'daylight-16': 'คนเฝ้าหอคอย',
    'daylight-17': 'นักเลงค่าคุ้มครอง',
    'daylight-18': 'ช่างทำโคมจันทร์',
    'daylight-19': 'คนเก็บเห็ดป่า',
    'daylight-20': 'นักรบผู้เชื่อดวง',
    'daylight-21': 'คนหาของป่า',
    'daylight-22': 'ช่างคู่เตาหลอม',
    'daylight-23': 'พี่น้องร่วมสาบาน',
    'daylight-24': 'พรานเหยี่ยวเวท',
    'daylight-25': 'เด็กส่งสาร',
    'daylight-26': 'เด็กยิงหนังสติ๊ก',
    'daylight-27': 'ลูกมือโรงตีเหล็ก',
    'daylight-28': 'คนคุ้มกันเกวียนยา',
    'daylight-29': 'พรานดูฤกษ์',
    'daylight-30': 'ช่างทำเข็มทิศดาว',
    'daylight-31': 'นักดาบพเนจรใจดี',
    'daylight-32': 'ช่างทำหม้อปรุงยา',
    'daylight-33': 'พรานสันโดษ',
    'daylight-34': 'อัศวินรับจ้างเวท',
    'daylight-35': 'ช่างทำไม้เท้าเวท',
    'daylight-36': 'หัวหน้าคณะล่า',
    'daylight-37': 'นายช่างใหญ่',
    'daylight-38': 'แม่ทัพสามเหล่า',
    'daylight-39': 'ช่างเร่ร้อยแผง',
  } as Record<string, string>,
};
