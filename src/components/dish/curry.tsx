import type { Dishes } from "./dish";
import {
  At, Beans, BoiledEgg, Bowl, Cabbage, Chili, ClayPot, Coriander, Corn, DriedChili, Drumstick, Eggplant, FirePot, Ginger, Leaf, Lemongrass, Line,
  Many, Meats, Mushroom, Peanuts, Peppercorns, Pumpkin, Scallion, Shallot, Swirl, Tomato,
} from "./parts";

const Bamboo = () => (
  <>
    <path d="M-14 5Q-6-9 14-7Q12 6-10 9Z" fill="#F8E7A8" />
    <Line d="M-7 3Q0-3 9-3" color="#DCC26E" width={2.2} />
  </>
);
const Galangal = () => (
  <>
    <ellipse rx="10" ry="7.5" fill="#EBCB9A" />
    <ellipse rx="6" ry="4" fill="#F9E8C8" />
  </>
);

export const CURRY: Dishes = {
  แกงเขียวหวาน: (protein) => (
    <Bowl soup="#B5D27C" color="#F4E3B5">
      <At at={[100, 76, 0, 2]}>
        <Swirl />
      </At>
      <Many at={[[60, 74], [140, 78], [104, 86]]}>
        <Eggplant />
      </Many>
      <Meats kind={protein} at={[[82, 70, -8], [114, 68, 8], [82, 84, 4]]} />
      <Many at={[[100, 62, -14], [128, 84, 30], [148, 68, -30]]}>
        <Leaf />
      </Many>
      <Many at={[[96, 76, 14], [126, 62, -8]]}>
        <Chili />
      </Many>
    </Bowl>
  ),
  แกงเผ็ด: (protein) => (
    <Bowl soup="#E4602F" color="#7DB8D6">
      <At at={[100, 76, 0, 2]}>
        <Swirl color="#FBC49A" />
      </At>
      <Many at={[[58, 76, -10], [136, 82, 10]]}>
        <Bamboo />
      </Many>
      <Meats kind={protein} at={[[84, 68, -8, 1.1], [116, 70, 8, 1.1], [94, 84, 0, 1.1]]} />
      <At at={[142, 68, 0, 0.85]}>
        <Tomato />
      </At>
      <Many at={[[102, 62, -14], [70, 86, 20], [122, 84, -20]]}>
        <Leaf />
      </Many>
      <At at={[70, 64, -20]}>
        <Chili />
      </At>
    </Bowl>
  ),
  พะแนง: (protein) => (
    <Bowl soup="#C9562C" color="#E7B7C8">
      <Meats kind={protein} at={[[66, 74, -10, 1.15], [94, 68, 4, 1.15], [124, 74, 10, 1.15], [98, 84, 0, 1.15]]} />
      <At at={[100, 76, 0, 1.6]}>
        <Swirl />
      </At>
      <Many at={[[88, 72, 10], [116, 68, -14], [80, 84, -20], [138, 80, 14]]}>
        <Line d="M-9-2L7 2M-5 4L11 5" color="#2F7A3E" width={2.6} />
      </Many>
      <At at={[108, 80, 16]}>
        <Chili />
      </At>
    </Bowl>
  ),
  มัสมั่น: (protein) => (
    <ClayPot soup="#B5682F">
      <Many at={[[60, 74, -8], [134, 82, 10], [112, 66, 4]]}>
        <path d="M-13 5Q-14-9 0-10Q14-9 13 4Q4 11-13 5Z" fill="#FFDF8E" />
        <Line d="M-6-3Q-2-6 4-5" color="#FFF3C8" width={3} />
      </Many>
      {protein === "chicken" ? (
        <At at={[92, 76, -62, 0.95]}>
          <Drumstick fill="#C47A3A" dark="#99561F" />
        </At>
      ) : (
        <Meats kind={protein} at={[[84, 70, -8, 1.15], [98, 84, 6, 1.15]]} />
      )}
      <Many at={[[138, 68], [70, 86], [116, 86]]}>
        <Peanuts />
      </Many>
      <At at={[128, 72, 10]}>
        <Shallot />
      </At>
    </ClayPot>
  ),
  แกงส้ม: (protein) => (
    <Bowl soup="#F07B32" color="#A9CF8A">
      <Many at={[[58, 76, -10], [130, 66, 14], [108, 86, 0]]}>
        <path d="M-14 6Q-12-8 2-9Q14-6 13 5Q0 11-14 6Z" fill="#F9D9A0" />
        <Line d="M-12 6Q0 11 12 6" color="#A9CF6A" width={3} />
      </Many>
      <Meats kind={protein} at={[[84, 70, -8, 1.2], [112, 72, 8, 1.2], [140, 80, 14, 1.1]]} />
      <Many at={[[78, 86, 8], [100, 62, -8]]}>
        <Beans />
      </Many>
    </Bowl>
  ),
  แกงจืดเต้าหู้หมูสับ: () => (
    <Bowl soup="#F6EBCB" color="#9FC6E8">
      <Many at={[[58, 72, -14, 0.8], [146, 74, 14, 0.8]]}>
        <Cabbage />
      </Many>
      <Many at={[[78, 70, 0, 1.1], [120, 68, 0, 1.1], [104, 84, 0, 1.1]]}>
        <ellipse cy="3" rx="14" ry="9" fill="#EADFC4" />
        <ellipse rx="14" ry="9" fill="#FFFDF7" />
      </Many>
      <Many at={[[98, 68], [82, 84], [128, 82]]}>
        <circle r="8.5" fill="#CB8A66" />
        <Line d="M-3-2h.1M3-1h.1M0 3h.1" color="#A9694A" width={2.6} />
      </Many>
      <Many at={[[110, 76], [66, 82], [136, 72], [90, 77]]}>
        <Scallion />
      </Many>
    </Bowl>
  ),
  แกงเลียง: () => (
    <Bowl soup="#EBD38C" color="#F2A65E">
      <Many at={[[62, 74, -6, 0.9], [132, 82, 6, 0.9]]}>
        <Pumpkin />
      </Many>
      <Many at={[[90, 66, -12], [112, 84, 10]]}>
        <Corn />
      </Many>
      <Meats kind="shrimp" at={[[84, 80, -10], [124, 66, 8]]} />
      <Many at={[[144, 68, 30], [68, 86, 10], [106, 72, -30]]}>
        <Leaf />
      </Many>
    </Bowl>
  ),
  แกงป่า: (protein) => (
    <ClayPot soup="#C96A2C">
      <Many at={[[58, 76], [142, 80]]}>
        <Eggplant />
      </Many>
      <Meats kind={protein} at={[[82, 70, -8, 1.1], [110, 74, 8, 1.1], [90, 86, 0]]} />
      <Many at={[[100, 64, 0], [126, 84, 0]]}>
        <Peppercorns />
      </Many>
      <Many at={[[132, 68, -14], [70, 86, 20]]}>
        <Corn />
      </Many>
      <At at={[120, 62, 20]}>
        <Chili />
      </At>
    </ClayPot>
  ),
  แกงไตปลา: () => (
    <Bowl soup="#8F6A2C" color="#E9C46A">
      <Many at={[[56, 76, -10], [116, 86, 8]]}>
        <Bamboo />
      </Many>
      <Meats kind="fish" at={[[82, 70, -8, 1.2], [116, 68, 8, 1.2]]} />
      <At at={[142, 76]}>
        <Eggplant />
      </At>
      <Many at={[[84, 86, 0], [102, 76, 10]]}>
        <Beans />
      </Many>
      <Many at={[[66, 64, -10], [132, 86, 16]]}>
        <Chili fill="#F2914A" />
      </Many>
    </Bowl>
  ),
  แกงฮังเล: () => (
    <ClayPot soup="#8E3B1E">
      <Many at={[[68, 74, -8], [100, 68, 4], [132, 76, 10], [98, 86, 0]]}>
        <rect x="-15" y="-10" width="30" height="20" rx="5" fill="#A64E2C" />
        <path d="M-15-3H15V2H-15Z" fill="#F3CFAE" />
        <Line d="M-9-6H6" color="#D98A62" width={2.6} />
      </Many>
      <Many at={[[84, 66, 0], [118, 82, 10]]}>
        <Ginger />
      </Many>
      <Many at={[[116, 66], [72, 86]]}>
        <Peanuts />
      </Many>
    </ClayPot>
  ),
  ต้มยำ: (protein) => (
    <FirePot soup="#F0793F">
      <Many at={[[52, 72, -10], [146, 82, 8]]}>
        <Mushroom />
      </Many>
      <Meats kind={protein} at={[[70, 82, -10, 1.15], [134, 68, 8, 1.15], [108, 88, 0]]} />
      <At at={[62, 64, -24, 0.9]}>
        <Lemongrass />
      </At>
      <Many at={[[152, 70, 20], [90, 87, -8]]}>
        <Leaf />
      </Many>
      <Many at={[[124, 82, -16], [74, 72, 12]]}>
        <Chili />
      </Many>
    </FirePot>
  ),
  ต้มข่าไก่: () => (
    <Bowl soup="#FFF9EC" color="#A8895F" rim="#F3E3C6">
      <Many at={[[58, 74, -8], [128, 84, 8]]}>
        <Mushroom />
      </Many>
      <Meats kind="chicken" at={[[82, 70, -8, 1.15], [112, 68, 8, 1.15], [92, 85, 0, 1.1]]} />
      <Many at={[[140, 70, 10], [70, 86, -8], [98, 62, 6]]}>
        <Galangal />
      </Many>
      <Many at={[[112, 80, 14], [128, 66, -20]]}>
        <Chili />
      </Many>
      <At at={[148, 80, 20]}>
        <Leaf />
      </At>
    </Bowl>
  ),
  ต้มแซ่บ: (protein) => (
    <FirePot soup="#E2A254">
      <Meats kind={protein} at={[[64, 74, -10, 1.2], [136, 72, 10, 1.2], [104, 88, 0, 1.15]]} />
      <Many at={[[78, 86, 10], [142, 86, -10], [124, 80, 30]]}>
        <DriedChili />
      </Many>
      <Many at={[[50, 78], [150, 76], [90, 84]]}>
        <Scallion />
      </Many>
      <At at={[70, 64, 0, 0.9]}>
        <Coriander />
      </At>
    </FirePot>
  ),
  ไข่พะโล้: (protein) => (
    <Bowl soup="#8A4A24" color="#C9D6A3">
      <Many at={[[70, 72, -8], [108, 67, 4], [96, 84, 0]]}>
        <ellipse rx="17" ry="13" fill="#C98A4F" />
        <Line d="M-9-5Q-4-9 3-8" color="#F0C795" width={3.6} />
      </Many>
      <Meats kind={protein} at={[[134, 72, 10, 1.15], [124, 85, -4, 1.1]]} />
      <At at={[144, 84, 0, 0.7]}>
        <Coriander />
      </At>
      <At at={[62, 86]}>
        <path d="M0-9L2-3L9-4L4 1L7 8L0 4L-7 8L-4 1L-9-4L-2-3Z" fill="#5A2C14" />
      </At>
    </Bowl>
  ),
  // เมนูที่ผู้ใช้เพิ่มเอง
  แกง: (protein) => (
    <Bowl soup="#EE9A4A">
      <Meats kind={protein} at={[[74, 70, -8, 1.1], [108, 72, 6, 1.1], [134, 76, 12, 1.1]]} />
      <Many at={[[94, 64, 20], [146, 78, -24], [88, 84, 10]]}>
        <Leaf />
      </Many>
      <At at={[66, 84, 14]}>
        <Chili />
      </At>
      {protein === "none" && (
        <Many at={[[74, 72], [116, 76]]}>
          <Eggplant />
        </Many>
      )}
    </Bowl>
  ),
  ไข่ต้ม: () => (
    <Bowl soup="#F6EBCB" steam={false}>
      <Many at={[[70, 74, -8, 1.2], [104, 70, 4, 1.2], [134, 77, 10, 1.2]]}>
        <BoiledEgg />
      </Many>
    </Bowl>
  ),
};
