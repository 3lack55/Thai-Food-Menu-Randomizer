import type { Dishes } from "./dish";
import {
  At, Beans, Board, Cabbage, Chili, Coriander, Corn, Crab, Crumbs, Cucumber, DriedChili, Drumstick, Face, FriedEgg, Heap, LeafPlate,
  Lemongrass, Lettuce, LimeWedge, Line, Many, Meats, Mint, Mussel, Noodles, Peanuts, Plate, PorkRoll, SauceCup, Shallot, Sprouts, StickyRice, Tomato,
} from "./parts";

const Papaya = ({ fill = "#F4F0B8", line = "#CFD98A" }) => (
  <>
    <path d="M32 108Q36 64 100 52Q166 64 168 108Q100 126 32 108Z" fill={fill} />
    <Line d="M50 104l34-40M66 110l36-52M90 112l22-54M118 112l0-48M140 108l-14-42M154 102l-22-30" color={line} width={5} />
  </>
);
const Celery = () => (
  <>
    <Line d="M-12 6Q0 0 8-6" color="#A9D67C" width={5} />
    <path d="M4-6Q8-16 16-12Q22-6 14-1Q6 2 4-6Z" fill="#6DB257" />
  </>
);
const Grilled = () => (
  <>
    <path d="M-21 5Q-22-11 0-11Q22-11 21 5Q0 13-21 5Z" fill="#8F4F28" />
    <path d="M-16 4Q-16-6 0-6Q16-6 16 4Q0 9-16 4Z" fill="#E0A98A" />
    <Line d="M-8 3Q0-1 9 3" color="#C4836A" width={2.4} />
  </>
);

export const SALAD: Dishes = {
  ส้มตำไทย: () => (
    <>
      <ellipse cx="100" cy="139" rx="56" ry="7" fill="#B9CBD6" />
      <At at={[150, 40, 34]}>
        <rect x="-8" y="-44" width="16" height="78" rx="8" fill="#C78F5B" />
        <Line d="M-3-36V20" color="#E3B989" />
      </At>
      <path d="M36 70Q42 122 74 128V138H126V128Q158 122 164 70Z" fill="#CF8152" />
      <Line d="M46 92Q52 114 72 121" color="#FFFFFF" width={6} opacity={0.35} />
      <ellipse cx="100" cy="70" rx="66" ry="19" fill="#E3A077" />
      <path d="M44 70Q48 36 100 32Q152 36 156 70Q100 90 44 70Z" fill="#F4F0B8" />
      <Line d="M58 70L82 42M76 76L96 38M98 78L108 38M120 76L118 42M138 70L128 44" color="#CFD98A" width={5} />
      <Many at={[[66, 60], [130, 64]]}>
        <Tomato />
      </Many>
      <Many at={[[104, 48, -20], [86, 74, 10]]}>
        <Beans />
      </Many>
      <Many at={[[114, 62], [78, 46]]}>
        <Peanuts />
      </Many>
      <At at={[92, 60, 20]}>
        <Chili />
      </At>
      <Face at={[100, 105]} />
    </>
  ),
  ส้มตำปูปลาร้า: () => (
    <>
      <Plate rim="#E7C9B4" />
      <Papaya fill="#E3C98C" line="#BFA05C" />
      <Many at={[[56, 88], [150, 92]]}>
        <Tomato />
      </Many>
      <At at={[60, 72, -30]}>
        <Beans />
      </At>
      <At at={[108, 62, 6, 1.25]}>
        <Crab />
      </At>
      <Many at={[[136, 80, 30], [74, 84, -20]]}>
        <Chili />
      </Many>
      <Face at={[100, 98]} />
    </>
  ),
  ตำข้าวโพด: () => (
    <>
      <Plate rim="#CFE4EF" />
      <Heap fill="#F9BE34" />
      <Many at={[[48, 96], [62, 84], [78, 74], [94, 70], [110, 72], [126, 70], [142, 82], [156, 96], [70, 96], [132, 96], [88, 84], [120, 84], [54, 106], [146, 106]]}>
        <rect x="-6" y="-5" width="12" height="10" rx="4" fill="#FFDF6E" />
        <circle cx="-1" cy="-1.5" r="1.8" fill="#FFF3BE" />
      </Many>
      <Many at={[[66, 72], [148, 90]]}>
        <Tomato />
      </Many>
      <Many at={[[104, 60, -10], [48, 88, -40]]}>
        <Beans />
      </Many>
      <At at={[130, 76, 24]}>
        <Chili />
      </At>
      <Face at={[100, 99]} />
    </>
  ),
  ตำซั่ว: () => (
    <>
      <Plate rim="#F9D6CF" />
      <Papaya fill="#F2DFA6" line="#D3B768" />
      <Many at={[[58, 88], [140, 86]]}>
        <ellipse rx="24" ry="16" fill="#FFFDF7" />
        <Line d="M-17 2Q-15-10 0-10T17 2Q13 11 0 11T-17 2M-8 1Q0-7 8 1" color="#E3D8C2" width={2.6} />
      </Many>
      <Many at={[[98, 58, -10, 1.1], [124, 66, 20]]}>
        <Sprouts />
      </Many>
      <At at={[76, 74]}>
        <Tomato />
      </At>
      <Many at={[[104, 76, 10], [150, 104, 0]]}>
        <Beans />
      </Many>
      <Many at={[[128, 74, 20], [46, 104, -10]]}>
        <Chili />
      </Many>
      <Face at={[100, 99]} />
    </>
  ),
  ลาบ: (protein) => (
    <>
      <Plate rim="#D8ECC8" />
      <Many at={[[34, 90, -20], [168, 92, 20]]}>
        <Cabbage />
      </Many>
      <Heap fill="#B77B55" />
      <Line d="M52 90h2M66 80h2M80 88h2M92 70h2M108 78h2M122 70h2M134 88h2M148 94h2M60 104h2M142 106h2" color="#8C5636" width={6} />
      <Line d="M58 82h2M74 74h2M116 88h2M140 78h2M88 80h2M48 100h2" color="#F3DDB4" width={4} />
      <Meats kind={protein} at={[[70, 84, -10], [128, 80, 10]]} />
      <Many at={[[100, 62], [146, 88], [54, 90]]}>
        <Mint />
      </Many>
      <Many at={[[84, 72, -10], [122, 64, 14]]}>
        <DriedChili />
      </Many>
      <Face at={[100, 99]} />
      <At at={[166, 114, 0, 0.8]}>
        <LimeWedge />
      </At>
    </>
  ),
  น้ำตก: (protein) => (
    <>
      <Plate rim="#E7C9B4" />
      <At at={[34, 98, -10]}>
        <Lettuce />
      </At>
      <Heap fill="#C6936A" />
      <Meats kind={protein} at={[[54, 90, -20, 1.4], [80, 76, -12, 1.4], [110, 70, 0, 1.4], [140, 80, 14, 1.4], [152, 100, 10, 1.3]]} />
      <Many at={[[96, 82], [128, 90], [66, 104]]}>
        <Shallot />
      </Many>
      <Many at={[[96, 58], [154, 82]]}>
        <Mint />
      </Many>
      <Many at={[[70, 92], [124, 78], [140, 106]]}>
        <Crumbs fill="#F3DDB4" />
      </Many>
      <Face at={[100, 101]} />
    </>
  ),
  ไก่ย่าง: () => (
    <>
      <LeafPlate />
      <At at={[172, 84, 0, 1.05]}>
        <StickyRice />
      </At>
      <path d="M14 96Q8 56 48 46Q92 36 122 62Q140 84 128 106Q112 120 66 120Q22 120 14 96Z" fill="#DE9238" />
      <path d="M24 74Q30 52 56 48Q92 42 116 64Q88 56 62 62Q38 64 24 74Z" fill="#F2B45C" />
      <Line d="M46 54l10 12M66 49l9 12M86 50l8 11" color="#A85F1E" width={5} />
      <Line d="M18 104Q30 114 60 116" color="#B66B2E" width={5} />
      <At at={[116, 92, -46, 1.35]}>
        <Drumstick fill="#CF7F30" dark="#8F4A1A" />
      </At>
      <path d="M12 92Q4 78 16 74Q30 74 32 88Q30 102 20 102Q12 100 12 92Z" fill="#CF7F30" />
      <Face at={[62, 88]} />
      <At at={[164, 126, 0, 0.9]}>
        <SauceCup sauce="#B5432A" />
      </At>
    </>
  ),
  คอหมูย่าง: () => (
    <>
      <Board />
      <Many at={[[26, 92, -10], [44, 98, 0]]}>
        <Cucumber />
      </Many>
      <Many at={[[66, 80, -66, 1.3], [84, 78, -66, 1.3], [102, 78, -66, 1.3], [120, 80, -66, 1.3]]}>
        <Grilled />
      </Many>
      <At at={[138, 78, -66, 1.4]}>
        <Grilled />
      </At>
      <At at={[172, 88, 0, 1.1]}>
        <SauceCup sauce="#8F3B22" />
      </At>
      <At at={[92, 54, 0, 0.9]}>
        <Coriander />
      </At>
      <Face at={[100, 111]} />
    </>
  ),
  ยำวุ้นเส้น: (protein) => (
    <>
      <Plate />
      <Many at={[[34, 98, -10], [166, 98, 14]]}>
        <Lettuce />
      </Many>
      <Noodles fill="#F3E3CF" line="#FFFFFF" width={3} />
      <Meats kind={protein} at={[[86, 60, -8, 1.15], [120, 62, 8, 1.15], [148, 84, 20, 1.1]]} />
      <Many at={[[60, 78], [132, 80]]}>
        <Shallot />
      </Many>
      <Many at={[[50, 96], [104, 74]]}>
        <Tomato />
      </Many>
      <Many at={[[72, 70], [140, 104]]}>
        <Celery />
      </Many>
      <Many at={[[92, 78, 14], [134, 70, -20]]}>
        <Chili />
      </Many>
      <Face at={[96, 97]} />
    </>
  ),
  ยำไข่ดาว: () => (
    <>
      <Plate rim="#D8ECC8" />
      <Many at={[[34, 98, -10], [166, 98, 14]]}>
        <Lettuce />
      </Many>
      <Heap fill="#F3C98B" />
      <Many at={[[66, 80, -14, 1.05], [134, 80, 16, 1.05]]}>
        <FriedEgg />
      </Many>
      <Many at={[[100, 62], [48, 100], [152, 104]]}>
        <Shallot />
      </Many>
      <Many at={[[84, 104, 0, 0.8], [118, 104, 0, 0.8]]}>
        <Tomato />
      </Many>
      <Many at={[[100, 78, 10], [60, 100, -14]]}>
        <Chili />
      </Many>
      <At at={[104, 54]}>
        <Celery />
      </At>
      <Face at={[100, 90]} />
    </>
  ),
  ยำทะเล: () => (
    <>
      <Plate rim="#BFE3EC" />
      <Many at={[[34, 98, -10], [166, 98, 14]]}>
        <Lettuce />
      </Many>
      <Heap fill="#F7D3B4" />
      <Meats kind="squid" at={[[60, 84, -14, 1.2], [122, 66, 8, 1.2], [150, 100, 10]]} />
      <Meats kind="shrimp" at={[[88, 70, -8, 1.3], [142, 82, 14, 1.3]]} />
      <Many at={[[54, 104, -8], [112, 82, 6]]}>
        <Mussel />
      </Many>
      <Many at={[[76, 90], [128, 96]]}>
        <Shallot />
      </Many>
      <Many at={[[104, 58, 14], [76, 82, -20]]}>
        <Chili />
      </Many>
      <Face at={[98, 101]} />
    </>
  ),
  ยำหมูยอ: () => (
    <>
      <Plate rim="#E6D7F0" />
      <Many at={[[34, 98, -10], [166, 98, 14]]}>
        <Lettuce />
      </Many>
      <Heap fill="#F0C9A8" />
      <Many at={[[54, 90, -14, 1.3], [80, 74, -6, 1.3], [112, 66, 4, 1.3], [142, 80, 12, 1.3], [152, 102, 6, 1.2], [108, 84, 0, 1.2]]}>
        <PorkRoll />
      </Many>
      <Many at={[[96, 62], [130, 92], [66, 100]]}>
        <Shallot />
      </Many>
      <Many at={[[66, 74, 0, 0.8], [132, 104, 0, 0.8]]}>
        <Tomato />
      </Many>
      <Many at={[[128, 70, 24], [84, 88, -10]]}>
        <Chili />
      </Many>
      <Face at={[98, 101]} />
    </>
  ),
  พล่ากุ้ง: () => (
    <>
      <LeafPlate />
      <Many at={[[40, 92, -20, 1.5], [160, 92, 20, 1.5], [100, 70, 0, 1.6]]}>
        <Cabbage />
      </Many>
      <Heap fill="#F9CDB5" />
      <Meats kind="shrimp" at={[[62, 80, -14, 1.5], [102, 66, 4, 1.5], [142, 80, 20, 1.5]]} />
      <Many at={[[84, 86, -14, 0.8], [146, 104, 10, 0.8], [52, 102, 20, 0.8]]}>
        <Lemongrass />
      </Many>
      <Many at={[[120, 82], [80, 68]]}>
        <Shallot />
      </Many>
      <Many at={[[126, 58], [164, 92], [42, 90]]}>
        <Mint />
      </Many>
      <Many at={[[88, 58, 10], [122, 72, -20]]}>
        <Chili />
      </Many>
      <Face at={[100, 101]} />
    </>
  ),
  ซุปหน่อไม้: () => (
    <>
      <Plate rim="#D8ECC8" />
      <Heap fill="#C9B25E" />
      <Line d="M44 104L78 76M54 108L88 72M70 104L104 68M92 88L120 66M110 92L138 68M124 104L148 78M140 106L160 90M96 74L64 92M130 76L156 100" color="#F6E7A0" width={5.5} />
      <Many at={[[104, 62], [54, 90], [150, 92]]}>
        <Mint />
      </Many>
      <Many at={[[78, 78, -14], [130, 78, 20]]}>
        <DriedChili />
      </Many>
      <Line d="M70 90h.1M90 82h.1M112 78h.1M122 92h.1M144 100h.1M60 100h.1M136 88h.1" color="#FFFFFF" width={5} />
      <Face at={[100, 99]} />
      <At at={[168, 108, 0, 0.9]}>
        <StickyRice />
      </At>
    </>
  ),
  // เมนูที่ผู้ใช้เพิ่มเอง
  ยำ: (protein) => (
    <>
      <Plate rim="#D8ECC8" />
      <Many at={[[40, 94, -10, 1.2], [160, 94, 14, 1.2], [100, 74, 0, 1.5]]}>
        <Lettuce />
      </Many>
      <Heap fill="#BFE08A" />
      <Meats kind={protein} at={[[66, 80, -10, 1.25], [102, 68, 4, 1.25], [138, 80, 14, 1.25]]} />
      <Many at={[[54, 98], [150, 98]]}>
        <Tomato />
      </Many>
      <Many at={[[84, 82], [120, 82]]}>
        <Shallot />
      </Many>
      <Many at={[[84, 64, -14], [126, 66, 20]]}>
        <Chili />
      </Many>
      <Face at={[100, 99]} />
    </>
  ),
  ย่าง: (protein) => (
    <>
      <Board />
      <Many at={[[26, 92], [44, 98]]}>
        <Cucumber />
      </Many>
      <Meats kind={protein} at={[[72, 82, -20, 1.7], [104, 72, 0, 1.7], [136, 82, 16, 1.7], [104, 94, 0, 1.6]]} />
      <Line d="M60 82l12 8M98 66l10 10M130 76l10 10M98 90l10 8" color="#6B3D22" width={3.4} />
      <At at={[172, 88, 0, 1.1]}>
        <SauceCup sauce="#8F3B22" />
      </At>
      <Face at={[100, 111]} />
    </>
  ),
  ตำ: () => (
    <>
      <Plate />
      <Papaya />
      <Many at={[[62, 80], [140, 84]]}>
        <Tomato />
      </Many>
      <Many at={[[100, 60, -20], [48, 102, 10]]}>
        <Beans />
      </Many>
      <At at={[116, 74, 20]}>
        <Chili />
      </At>
      <At at={[150, 104, 0, 0.9]}>
        <Corn />
      </At>
      <Face at={[100, 97]} />
      <At at={[32, 108, 0, 0.9]}>
        <Sprouts />
      </At>
    </>
  ),
};
