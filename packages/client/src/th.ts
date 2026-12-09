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
    resources: (silver: number, charms: number) => `เหรียญเงิน ${silver} · เครื่องราง ${charms}`,
    bottle: 'รับเป็นขวดต้องสาป',
    bottledCurse: 'ขวดต้องสาป',
    moveMoon: 'ใช้เครื่องราง: ย้ายพระจันทร์ไปอีกแผง',
    refreshMarket: 'ใช้เครื่องราง: ทิ้งการ์ดแผงที่เปิดแล้วเปิดใหม่ 3 ใบ',
    discard: (n: number) => `กองทิ้ง ${n} ใบ`,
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
