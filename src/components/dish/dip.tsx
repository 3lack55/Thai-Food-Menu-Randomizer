import type { Dishes } from "./dish";
import {
  At, Beans, BoiledEgg, Cabbage, Carrot, Chili, ClayPot, Coriander, Crab, Cucumber, DipBowl, Eggplant, Face, Line, Mackerel, Many, Meats,
  Plate, Scallion, Shallot, StickyRice, Tomato,
} from "./parts";

const PeaEggplant = () => (
  <>
    <circle r="5" fill="#5FA84F" />
    <circle cx="-1.5" cy="-1.5" r="1.5" fill="#BFE09A" />
  </>
);

export const DIP: Dishes = {
  น้ำพริกกะปิ: () => (
    <>
      <Plate />
      <Many at={[[166, 84, 60, 1.1], [174, 100, 50]]}>
        <Beans />
      </Many>
      <Many at={[[30, 88], [26, 106], [46, 110]]}>
        <Cucumber />
      </Many>
      <Many at={[[160, 110], [178, 114, 0, 0.9]]}>
        <Eggplant />
      </Many>
      <DipBowl dip="#9A5B3A">
        <Many at={[[80, 72], [96, 78], [122, 74], [108, 69]]}>
          <PeaEggplant />
        </Many>
        <Many at={[[92, 68, 10], [116, 79, -10]]}>
          <Chili />
        </Many>
      </DipBowl>
    </>
  ),
  น้ำพริกอ่อง: () => (
    <>
      <Plate rim="#F9D6CF" />
      <Many at={[[30, 86, -60], [28, 104, -14]]}>
        <Beans />
      </Many>
      <At at={[168, 90, 14]}>
        <Cabbage />
      </At>
      <Many at={[[156, 112], [174, 112]]}>
        <Cucumber />
      </Many>
      <DipBowl dip="#E0552F" color="#EDBE80" rim="#F9DDB0">
        <path d="M68 73Q72 56 100 54Q128 56 132 73Q100 86 68 73Z" fill="#D9552B" />
        <Line d="M82 72h2M96 64h2M110 72h2M122 70h1M90 78h2" color="#A8351A" width={5} />
        <At at={[108, 62, 0, 0.8]}>
          <Tomato />
        </At>
        <At at={[86, 62, 0, 0.8]}>
          <Coriander />
        </At>
      </DipBowl>
    </>
  ),
  น้ำพริกหนุ่ม: () => (
    <>
      <Plate rim="#D8ECC8" />
      <At at={[28, 88, 0, 1.05]}>
        <StickyRice />
      </At>
      <At at={[168, 86, 14]}>
        <Cabbage />
      </At>
      <Many at={[[158, 110], [176, 108]]}>
        <Eggplant />
      </Many>
      <DipBowl dip="#9FBF5A" color="#F6F1E4" rim="#FFFFFF">
        <path d="M66 73Q74 58 100 56Q126 58 134 73Q100 86 66 73Z" fill="#9FC45C" />
        <Line d="M76 72L92 60M88 78L106 60M104 79L120 62M118 75L126 68" color="#D5E89C" width={4} />
        <Line d="M84 68L98 74M108 66L120 72" color="#6E9A3A" width={3} />
      </DipBowl>
    </>
  ),
  น้ำพริกลงเรือ: () => (
    <>
      <Plate rim="#CFE4EF" />
      <Many at={[[170, 84, 60], [30, 84, -60]]}>
        <Beans />
      </Many>
      <Many at={[[28, 106], [172, 106]]}>
        <Cucumber />
      </Many>
      <path d="M18 70Q36 84 56 84H144Q164 84 182 70Q174 116 140 118H60Q26 116 18 70Z" fill="#B97A4E" />
      <Line d="M24 79Q40 91 58 91H142Q160 91 176 79" color="#DDA873" width={5} />
      <path d="M44 82Q48 58 100 54Q152 58 156 82Q100 90 44 82Z" fill="#A65A34" />
      <Meats kind="pork" at={[[70, 72, -10], [128, 72, 10]]} />
      <Many at={[[98, 64, 0, 0.9], [112, 78, 0, 0.8]]}>
        <BoiledEgg yolk="#F2813A" />
      </Many>
      <At at={[84, 80, 14]}>
        <Chili />
      </At>
      <Face at={[100, 103]} />
    </>
  ),
  หลนเต้าเจี้ยว: (protein) => (
    <ClayPot soup="#F6DDB0">
      <Meats kind={protein} at={[[72, 72, -8], [120, 82, 6]]} />
      <Many at={[[98, 68], [138, 76], [80, 86]]}>
        <Shallot />
      </Many>
      <Many at={[[110, 72, 14], [60, 82, -20], [130, 66, -10]]}>
        <Chili />
      </Many>
      <Line d="M88 76h2M104 84h2M116 68h2M146 82h2M70 64h2" color="#C98A4B" width={6} />
    </ClayPot>
  ),
  หลนปูเค็ม: () => (
    <>
      <Plate rim="#E6D7F0" />
      <Many at={[[30, 92, -14], [170, 92, 14]]}>
        <Cabbage />
      </Many>
      <Many at={[[40, 110], [162, 112]]}>
        <Eggplant />
      </Many>
      <DipBowl dip="#FBE6C2" color="#7DB8D6" rim="#FFF6EA">
        <At at={[100, 60, 0, 1.3]}>
          <Crab />
        </At>
        <Many at={[[74, 76, 10], [128, 78, -14]]}>
          <Chili />
        </Many>
        <Many at={[[92, 80], [112, 80]]}>
          <Scallion />
        </Many>
      </DipBowl>
    </>
  ),
  // เมนูที่ผู้ใช้เพิ่มเอง
  น้ำพริก: () => (
    <>
      <Plate />
      <Many at={[[32, 90], [44, 108]]}>
        <Cucumber />
      </Many>
      <At at={[166, 92, 60]}>
        <Beans />
      </At>
      <At at={[160, 112]}>
        <Carrot />
      </At>
      <DipBowl dip="#C8553A">
        <Many at={[[88, 72, 8], [112, 75, -10]]}>
          <Chili />
        </Many>
      </DipBowl>
    </>
  ),
  ปลาทู: () => (
    <>
      <Plate rim="#CFE4EF" />
      <Many at={[[98, 72, -4, 2], [104, 100, 4, 2]]}>
        <Mackerel fill="#C9D4DA" back="#6F8C9C" />
      </Many>
    </>
  ),
};
