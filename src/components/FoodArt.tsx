import curry from "../assets/curry.svg";
import dip from "../assets/dip.svg";
import noodle from "../assets/noodle.svg";
import rice from "../assets/rice.svg";
import salad from "../assets/salad.svg";
import stirfry from "../assets/stirfry.svg";
import type { Category } from "../domain/types";

const ART: Record<Category, string> = { rice, noodle, curry, stirfry, salad, dip };

// ภาพของประเภท ส่วนภาพของแต่ละเมนูอยู่ใน DishArt ชื่อประเภทอยู่เป็นข้อความข้าง ๆ แล้ว
export function FoodArt({ category }: { category: Category }) {
  return <img className="food-art" src={ART[category]} alt="" />;
}
