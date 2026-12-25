import { searchKey } from "./search";
import type { Category, MenuItem, Protein } from "./types";

// คำในชื่อเมนูที่ผู้ใช้เพิ่มเอง ชี้ไปยังภาพที่ใกล้ที่สุด
const ALIASES: Record<string, string> = {
  กะเพรา: "ข้าวผัดกะเพรา",
  กระเพรา: "ข้าวผัดกะเพรา",
  ไข่เจียว: "ข้าวไข่เจียว",
  ไข่ข้น: "ข้าวไข่ข้น",
  หมูแดง: "ข้าวหมูแดง",
  ขาหมู: "ข้าวขาหมู",
  ข้าวมัน: "ข้าวมันไก่",
  คะน้า: "ผัดคะน้าน้ำมันหอย",
  ผักบุ้ง: "ผัดผักบุ้งไฟแดง",
  ผัดผัก: "ผัดผักรวม",
  ผัดพริกแกง: "ข้าวผัดพริกแกง",
  เม็ดมะม่วง: "ไก่ผัดเม็ดมะม่วง",
  ก๋วยเตี๋ยว: "ก๋วยเตี๋ยวน้ำใส",
  บะหมี่: "ก๋วยเตี๋ยวน้ำใส",
  มาม่า: "ผัดมาม่า",
  วุ้นเส้น: "ผัดวุ้นเส้น",
  สุกี้: "สุกี้น้ำ",
  ต้มจืด: "แกงจืดเต้าหู้หมูสับ",
  แกงจืด: "แกงจืดเต้าหู้หมูสับ",
  ต้มข่า: "ต้มข่าไก่",
  พะโล้: "ไข่พะโล้",
  ทอดมัน: "ทอดมันปลา",
  ปลาทูทอด: "ปลาทอด",
  ส้มตำ: "ส้มตำไทย",
  ปิ้ง: "ย่าง",
  หลน: "หลนเต้าเจี้ยว",
};
const BY_CATEGORY: Record<Category, string> = {
  rice: "ข้าว",
  noodle: "ก๋วยเตี๋ยวน้ำใส",
  curry: "แกง",
  stirfry: "ผัด",
  salad: "ยำ",
  dip: "น้ำพริก",
};

// ดูจากชื่อ ไม่ใช่ id เพราะผู้ใช้เปลี่ยนชื่อเมนูตั้งต้นได้ คำที่ยาวที่สุดในชื่อตรงกับเมนูที่สุด
export function pictureOf({ name, category }: Pick<MenuItem, "name" | "category">, pictures: string[]): string {
  const key = searchKey(name);
  const words = [...pictures, ...Object.keys(ALIASES)]
    .filter((word) => key.includes(searchKey(word)))
    .sort((a, b) => b.length - a.length);
  const word = words[0];
  if (word === undefined) return BY_CATEGORY[category];
  return ALIASES[word] ?? word;
}

const PROTEIN_WORDS: [string, Protein][] = [
  ["หมูกรอบ", "crispy_pork"],
  ["ปลาหมึก", "squid"],
  ["เต้าหู้", "tofu"],
  ["หมู", "pork"],
  ["ไก่", "chicken"],
  ["เนื้อ", "beef"],
  ["เป็ด", "duck"],
  ["กุ้ง", "shrimp"],
  ["ปลา", "fish"],
  ["ไข่", "egg"],
];
const SEASONING_WORDS = ["น้ำปลา", "ปลาร้า"];
// เนื้อที่สุ่มได้มาก่อน ถ้ายังไม่ได้สุ่มให้ดูจากชื่อ แล้วจึงใช้ตัวเลือกแรก
export function pictureProtein({ name, proteinOptions }: Pick<MenuItem, "name" | "proteinOptions">, picked?: Protein | null): Protein {
  if (picked) return picked;
  const key = SEASONING_WORDS.reduce((text, word) => text.replaceAll(searchKey(word), ""), searchKey(name));
  const named = PROTEIN_WORDS.find(([word]) => key.includes(searchKey(word)))?.[1];
  if (named && (proteinOptions.length === 0 || proteinOptions.includes(named))) return named;
  return proteinOptions[0] ?? "none";
}
