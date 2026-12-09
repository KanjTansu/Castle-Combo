import { ADVENTURERS } from '@night-bazaar/engine';
import type { Suit } from './suits.ts';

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
  table: {
    roomCode: 'รหัสห้อง',
    waitingForPlayer: 'รอผู้เล่นอีกคน แชร์รหัสห้องนี้ให้เพื่อน',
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
    silver: 'เหรียญเงิน',
    charms: 'เครื่องราง',
    enlarge: (name: string) => `ขยายกิลด์ของ ${name}`,
    close: 'ปิด',
    emptySpot: (row: number, col: number) => `ช่องว่าง แถว ${row} คอลัมน์ ${col}`,
    opponents: 'คู่แข่ง',
  },
  markets: {
    moonlit: 'แผงจันทรา',
    daylight: 'แผงสุริยัน',
  },
  suits: {
    seers: 'โหราจารย์',
    alchemists: 'นักปรุงธาตุ',
    enchanters: 'นักร่ายมนตร์',
    hunters: 'นักล่า',
    mercenaries: 'ทหารรับจ้าง',
    smiths: 'ช่างตีเหล็ก',
  } satisfies Record<Suit, string>,
  // Card text templates: {res} {suit} {grid} {moon} become inline icons, {n} {cap} {market} become text.
  card: {
    ability: {
      gain: 'ได้ {res} {n}',
      gainPerSuit: 'ได้ {res} {n} ต่อ {suit} ทุกใบ',
      gainPerNeighborSuit: 'ได้ {res} {n} ต่อ {suit} ของเพื่อนบ้าน 1 ใบ',
      opponentsGain: 'ผู้เล่นอื่นทุกคนได้ {res} {n}',
    },
    scoring: {
      perSuit: {
        guild: 'ต่อ {suit} ทุกใบ',
        row: 'ต่อ {suit} ในแถว {grid}',
        column: 'ต่อ {suit} ในคอลัมน์ {grid}',
        cross: 'ต่อ {suit} แถวและคอลัมน์ {grid}',
      },
      perDistinctSuit: 'ต่ออาชีพที่ไม่ซ้ำกัน',
      perMissingSuit: 'ต่ออาชีพที่ไม่มีในกิลด์',
      ifSuitMissing: 'ถ้าไม่มี {suit} ในกิลด์',
      vial: 'เก็บ {res} {cap} ละ {n} แต้ม',
    },
    discount: '{market} ถูกลง {n}',
    points: (n: number) => `${n} แต้ม`,
    moonIcon: 'ขยับพระจันทร์',
  },
  // Development-only ?mock flow: a clickable walk through the whole game with sample rules.
  mock: {
    banner: 'โหมดทดลอง: คะแนนและทรัพยากรเป็นค่าตัวอย่าง',
    waitingTitle: 'ห้องรอ',
    seats: 'ที่นั่ง',
    seatNumber: (n: number) => `ที่นั่ง ${n}`,
    host: 'เจ้าของโต๊ะ',
    seatClosed: 'ปิด',
    seatBot: 'มือใหม่ (บอท)',
    seatToggle: (n: number, state: string) => `ที่นั่ง ${n}: ${state} กดเพื่อเปลี่ยน`,
    start: 'เริ่มเกม',
    leave: 'ออกจากห้อง',
    needTwoSeats: 'ต้องมีที่นั่งอย่างน้อย 2 ที่นั่งจึงจะเริ่มได้',
    botName: (n: number) => `มือใหม่ ${n}`,
    seeScores: 'ดูคะแนน',
    scoresTitle: 'คะแนนสุดท้าย',
    ranking: 'อันดับ',
    rank: (n: number) => `อันดับ ${n}`,
    winner: 'ผู้ชนะ',
    total: 'รวม',
    charmPoints: 'แต้มจากเครื่องราง',
    breakdown: (name: string) => `คะแนนของ ${name} แยกตามนักผจญภัย`,
    playAgain: 'เล่นอีกครั้ง',
    backHome: 'กลับหน้าแรก',
  },
  // Sample names for the development-only ?preview table.
  preview: {
    seatName: (seat: number) => ['มะลิ', 'ตะวัน', 'พิมพ์', 'ภูผา', 'ชบา'][seat % 5],
  },
  // shortcut: numbered placeholder names, ticket 13 writes a Thai name for each original adventurer
  adventurers: Object.fromEntries(
    ADVENTURERS.map((a) => [a.id, `${a.market === 'moonlit' ? 'นักผจญภัยจันทรา' : 'นักผจญภัยสุริยัน'} ${Number(a.id.slice(-2))}`]),
  ) as Record<string, string>,
};
