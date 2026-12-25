import type { ReactNode } from "react";
import { pictureOf, pictureProtein } from "../domain/dishPicture";
import type { MenuItem, Protein } from "../domain/types";
import { CURRY } from "./dish/curry";
import { DIP } from "./dish/dip";
import type { Dishes } from "./dish/dish";
import { NOODLE } from "./dish/noodle";
import { At, BoiledEgg, ChaOm, Crackling, FriedEgg, Mackerel, Meat, MincedHeap, Omelette, PorkRoll, Wonton } from "./dish/parts";
import { RICE } from "./dish/rice";
import { SALAD } from "./dish/salad";
import { STIRFRY } from "./dish/stirfry";

const DISHES: Dishes = { ...RICE, ...NOODLE, ...CURRY, ...STIRFRY, ...SALAD, ...DIP };
const PICTURES = Object.keys(DISHES);
const ADD_ONS = new Map<string, ReactNode>([
  ["ไข่ดาว", <FriedEgg />],
  ["ไข่เจียว", <Omelette />],
  ["ไข่ต้ม", <BoiledEgg />],
  ["ไข่ลวก", <BoiledEgg yolk="#FF9E2C" />],
  ["ไข่เค็ม", <BoiledEgg yolk="#F2813A" />],
  ["หมูสับ", <MincedHeap fill="#CB8A66" crumb="#A9694A" />],
  ["กุ้งสับ", <MincedHeap fill="#FFA58C" crumb="#E8694D" />],
  ["กุ้ง", <Meat kind="shrimp" />],
  ["แคบหมู", <Crackling />],
  ["หมูยอ", <PorkRoll />],
  ["เกี๊ยว", <Wonton />],
  ["ชะอมไข่", <ChaOm />],
  ["ปลาทูทอด", <Mackerel />],
]);

type Props = {
  menu: Pick<MenuItem, "name" | "category" | "proteinOptions">;
  protein?: Protein | null;
  addOn?: string;
};
// ภาพเป็นของประกอบ ชื่อเมนูอยู่เป็นข้อความข้าง ๆ แล้ว
export function DishArt({ menu, protein, addOn }: Props) {
  const picture = pictureOf(menu, PICTURES);
  const extra = addOn && ADD_ONS.get(addOn);
  return (
    <svg className="food-art" viewBox="0 -4 200 154" aria-hidden="true" data-picture={picture}>
      {DISHES[picture]!(pictureProtein(menu, protein))}
      {extra &&
        (addOn === "ไข่ดาว" && menu.category !== "curry" ? (
          <At at={[143, 63]}>{extra}</At>
        ) : (
          <>
            <ellipse cx="168" cy="135" rx="31" ry="9" fill="#B9CBD6" />
            <ellipse cx="168" cy="131" rx="32" ry="10" fill="#FFFFFF" />
            <At at={[167, 122, 0, 0.85]}>{extra}</At>
          </>
        ))}
    </svg>
  );
}
