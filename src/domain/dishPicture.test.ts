import { describe, expect, test } from "vitest";
import { pictureOf, pictureProtein } from "./dishPicture";
import type { Category, Protein } from "./types";

const PICTURES = ["ข้าวผัด", "ข้าวผัดกะเพรา", "ต้มยำ", "ก๋วยเตี๋ยวต้มยำ", "ยำ", "ตำ", "ส้มตำไทย", "ไก่ย่าง", "ย่าง", "ข้าว"];
const picture = (name: string, category: Category = "salad") => pictureOf({ name, category }, PICTURES);

describe("ภาพของเมนู", () => {
  test("ใช้ชื่อที่ยาวที่สุดที่อยู่ในชื่อเมนู", () => {
    expect(picture("ไก่ย่าง")).toBe("ไก่ย่าง");
    expect(picture("ข้าวเหนียวไก่ย่าง")).toBe("ไก่ย่าง");
    expect(picture("คอหมูย่าง")).toBe("ย่าง");
    expect(picture("ก๋วยเตี๋ยวต้มยำกุ้ง")).toBe("ก๋วยเตี๋ยวต้มยำ");
    expect(picture("ต้มยำ กุ้ง")).toBe("ต้มยำ");
    expect(picture("ข้าวผัดปู")).toBe("ข้าวผัด");
  });
  test("ชื่อเรียกอื่นชี้ไปภาพเดียวกัน และเว้นวรรคไม่มีผล", () => {
    expect(picture("กะเพรา หมูกรอบ")).toBe("ข้าวผัดกะเพรา");
    expect(picture("ส้ม ตำ")).toBe("ส้มตำไทย");
    expect(picture("หมูปิ้ง")).toBe("ย่าง");
  });
  test("ชื่อที่ไม่รู้จักใช้ภาพกลางของประเภท", () => {
    expect(picture("พิซซ่า", "rice")).toBe("ข้าว");
    expect(picture("พิซซ่า", "salad")).toBe("ยำ");
  });
});

describe("เนื้อในภาพ", () => {
  const protein = (name: string, proteinOptions: Protein[], picked?: Protein | null) => pictureProtein({ name, proteinOptions }, picked);
  test("ใช้เนื้อที่สุ่มได้ก่อน แล้วดูจากชื่อ แล้วจึงตัวเลือกแรก", () => {
    expect(protein("ต้มยำกุ้ง", ["chicken", "shrimp"], "chicken")).toBe("chicken");
    expect(protein("ต้มยำกุ้ง", ["chicken", "shrimp"])).toBe("shrimp");
    expect(protein("ไข่พะโล้", ["pork", "chicken"], null)).toBe("pork");
    expect(protein("ไก่ทอด", [])).toBe("chicken");
    expect(protein("พิซซ่า", [])).toBe("none");
  });
  test("แยกคำที่ซ้อนกัน และเครื่องปรุงไม่ใช่เนื้อ", () => {
    expect(protein("ปลาหมึกย่าง", [])).toBe("squid");
    expect(protein("ข้าวหมูกรอบ", [])).toBe("crispy_pork");
    expect(protein("ผักลวกน้ำปลา", [])).toBe("none");
    expect(protein("ตำปลาร้า", [])).toBe("none");
  });
});
