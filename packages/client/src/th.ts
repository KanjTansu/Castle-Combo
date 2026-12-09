import { ADVENTURERS } from '@night-bazaar/engine';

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
    host: 'เจ้าภาพ',
    closeSeat: 'ปิดที่นั่ง',
    openSeat: 'เปิดที่นั่ง',
    turnTimer: 'เวลาต่อตา',
    timer: (seconds: number) => (seconds === 0 ? 'ไม่จำกัดเวลา' : `${seconds} วินาที`),
    start: 'เริ่มเกม',
    needPlayers: 'ต้องมีผู้เล่นอย่างน้อย 2 คนจึงเริ่มเกมได้',
    waitingForHost: 'รอเจ้าภาพเริ่มเกม',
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
  },
  markets: {
    moonlit: 'แผงจันทรา',
    daylight: 'แผงสุริยัน',
  },
  // shortcut: numbered placeholder names, ticket 13 writes a Thai name for each original adventurer
  adventurers: Object.fromEntries(
    ADVENTURERS.map((a) => [a.id, `${a.market === 'moonlit' ? 'นักผจญภัยจันทรา' : 'นักผจญภัยสุริยัน'} ${Number(a.id.slice(-2))}`]),
  ) as Record<string, string>,
};
