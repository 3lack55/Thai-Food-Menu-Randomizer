import curry from "../assets/curry.svg";
import dip from "../assets/dip.svg";
import noodle from "../assets/noodle.svg";
import riceEgg from "../assets/rice-egg.svg";
import rice from "../assets/rice.svg";
import salad from "../assets/salad.svg";
import stirfry from "../assets/stirfry.svg";
import type { Category } from "../domain/types";

const ART: Record<Category, string> = { rice, noodle, curry, stirfry, salad, dip };

// ภาพเป็นของประกอบ ชื่อประเภทหรือชื่อเมนูอยู่เป็นข้อความข้าง ๆ แล้ว
export function FoodArt({ category, friedEgg = false }: { category: Category; friedEgg?: boolean }) {
  return <img className="food-art" src={friedEgg && category === "rice" ? riceEgg : ART[category]} alt="" />;
}
