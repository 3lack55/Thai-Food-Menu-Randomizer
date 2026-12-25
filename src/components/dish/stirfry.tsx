import type { Dishes } from "./dish";
import {
  At, Beans, Broccoli, Cabbage, Carrot, Cashew, Chili, Corn, Crumbs, Cucumber, DriedChili, Drumstick, Face, Ginger, Heap, Kale, Leaf, Lettuce, Line, Mackerel, Many,
  Meat, Meats, MorningGlory, Mushroom, Noodles, Pepper, Peppercorns, Pineapple, Plate, Pumpkin, SauceCup, Scallion, Shallot, Side, Tomato,
} from "./parts";

export const STIRFRY: Dishes = {
  ผัดผักบุ้งไฟแดง: (protein) => (
    <>
      <Plate rim="#F9D6CF" />
      <Heap fill="#7DC465" />
      <Many at={[[54, 82, -20], [82, 68, 8], [118, 66, -10], [146, 84, 24], [46, 100, 10], [156, 104, -8], [100, 78, 14]]}>
        <MorningGlory />
      </Many>
      <Meats kind={protein} at={[[74, 82, -10], [126, 80, 10]]} />
      <Many at={[[98, 60, 10], [64, 72, -30], [152, 98, 20]]}>
        <Chili />
      </Many>
      <Many at={[[108, 72], [60, 96]]}>
        <Crumbs fill="#FFF0C9" />
      </Many>
      <Face at={[98, 98]} />
    </>
  ),
  ผัดคะน้าน้ำมันหอย: (protein) => (
    <>
      <Plate />
      <path d="M20 110Q40 96 100 96Q162 96 180 110Q140 126 100 126Q56 126 20 110Z" fill="#8A5232" />
      <Many at={[[52, 88, -20, 1.3], [80, 72, -30, 1.3], [116, 70, -4, 1.3], [146, 86, 22, 1.3]]}>
        <Kale />
      </Many>
      <Meats kind={protein} at={[[84, 72, -10, 1.1], [134, 76, 10, 1.1]]} />
      <path d="M44 110Q48 88 74 90Q98 78 124 90Q150 90 156 110Q100 122 44 110Z" fill="#7DBB6B" />
      <Many at={[[102, 82], [60, 98], [146, 102]]}>
        <Crumbs />
      </Many>
      <Face at={[100, 101]} />
    </>
  ),
  ผัดผักรวม: (protein) => (
    <>
      <Plate rim="#D8ECC8" />
      <Heap fill="#A5D977" />
      <Many at={[[58, 82], [132, 74]]}>
        <Broccoli />
      </Many>
      <Many at={[[84, 72], [152, 92], [46, 100]]}>
        <Carrot />
      </Many>
      <Many at={[[104, 66, -14], [140, 106, 10]]}>
        <Corn />
      </Many>
      <Meats kind={protein} at={[[116, 82, 8], [74, 90, -8]]} />
      <At at={[58, 106]}>
        <Mushroom />
      </At>
      <Face at={[100, 101]} />
    </>
  ),
  ผัดเปรี้ยวหวาน: (protein) => (
    <>
      <Plate rim="#FBE3B8" />
      <Heap fill="#F0713F" />
      <Many at={[[54, 88, -12], [122, 64, 8], [150, 100, 12]]}>
        <Pineapple />
      </Many>
      <Many at={[[88, 72], [146, 84]]}>
        <Tomato />
      </Many>
      <Many at={[[70, 76, 0, 0.8], [132, 84, 0, 0.8], [52, 104, 0, 0.8]]}>
        <Cucumber />
      </Many>
      <Meats kind={protein} at={[[104, 78, 4, 1.1], [72, 92, -8, 1.1], [138, 74, 12]]} />
      <Face at={[102, 100]} />
    </>
  ),
  ผัดพริกหยวก: (protein) => (
    <>
      <Plate rim="#CFE4EF" />
      <Heap fill="#B98A4E" />
      <Many at={[[58, 82, -20], [106, 64, 4], [146, 82, 20], [56, 104, 4]]}>
        <Pepper fill="#8CC152" />
      </Many>
      <Many at={[[82, 74, -8], [126, 78, 10], [146, 104, -6]]}>
        <Pepper fill="#D5DD6A" />
      </Many>
      <Meats kind={protein} at={[[70, 90, -10, 1.15], [104, 76, 4, 1.15], [138, 92, 10, 1.15]]} />
      <Face at={[100, 101]} />
    </>
  ),
  ไก่ผัดเม็ดมะม่วง: () => (
    <>
      <Plate rim="#E6D7F0" />
      <Heap fill="#C9793A" />
      <Meats kind="chicken" at={[[58, 84, -14, 1.2], [92, 68, 4, 1.2], [136, 78, 14, 1.2], [148, 102, 8, 1.1]]} />
      <Many at={[[76, 74, 20], [112, 76, -14], [122, 62, 10], [52, 102, 0], [156, 88, 40]]}>
        <Cashew />
      </Many>
      <Many at={[[76, 92, 14], [132, 94, -20]]}>
        <DriedChili />
      </Many>
      <Many at={[[104, 62, 30], [66, 72, -40]]}>
        <Line d="M-9 0H9" color="#5FA84F" width={6} />
      </Many>
      <Face at={[102, 100]} />
    </>
  ),
  ผัดฉ่า: (protein) => (
    <>
      <ellipse cx="100" cy="128" rx="90" ry="18" fill="#B9CBD6" />
      <path d="M2 108H198L186 122Q180 130 160 130H40Q20 130 14 122Z" fill="#B97A4E" />
      <ellipse cx="100" cy="109" rx="86" ry="19" fill="#4B555C" />
      <Line d="M46 50q-8-9 0-17t0-14M100 42q-8-9 0-17t0-14M152 52q-8-9 0-17t0-14" color="#FFFFFF" width={5} opacity={0.9} />
      <Heap fill="#CF9258" />
      <Meats kind={protein} at={[[62, 82, -14, 1.25], [100, 68, 4, 1.25], [138, 80, 14, 1.25], [146, 102, 6, 1.1]]} />
      <Many at={[[82, 76, 0], [122, 86, 20], [54, 102, -10]]}>
        <Peppercorns />
      </Many>
      <Many at={[[116, 62, 16], [72, 96, -14], [154, 90, 40]]}>
        <Chili />
      </Many>
      <Many at={[[84, 62, -30], [134, 68, 30], [48, 88, -50]]}>
        <Leaf />
      </Many>
      <Face at={[102, 100]} />
    </>
  ),
  ผัดขิง: (protein) => (
    <>
      <Plate rim="#FBE3B8" />
      <Heap fill="#D9AA68" />
      <Many at={[[56, 80, -20, 1.2], [96, 64, 0, 1.2], [140, 74, 20, 1.2], [152, 98, 0, 1.2], [50, 102, 20, 1.1]]}>
        <Ginger />
      </Many>
      <Many at={[[78, 74, 0], [126, 88, 10], [150, 84, 30]]}>
        <path d="M-12 3Q-14-7-4-7Q2-13 8-6Q15-3 10 4Q2 10-12 3Z" fill="#4B3A3A" />
        <Line d="M-5-1Q0-5 5-2" color="#7A6262" width={2.6} />
      </Many>
      <Meats kind={protein} at={[[74, 90, -8, 1.15], [112, 76, 6, 1.15], [136, 104, 4, 1.1]]} />
      <Many at={[[116, 62, 30], [62, 92, -30]]}>
        <Line d="M-10 0H10" color="#5FA84F" width={6} />
      </Many>
      <Face at={[100, 101]} />
    </>
  ),
  ผัดฟักทองใส่ไข่: () => (
    <>
      <Plate rim="#D8ECC8" />
      <Heap fill="#F7BE4B" />
      <Many at={[[54, 88, -8, 1.2], [86, 74, 0, 1.2], [122, 70, 6, 1.2], [152, 92, 10, 1.2]]}>
        <Pumpkin />
      </Many>
      <Many at={[[70, 98, -8], [104, 82, 4], [138, 82, 10], [134, 106, 0]]}>
        <Meat kind="egg" />
      </Many>
      <Many at={[[104, 62, -20], [66, 74, -40], [142, 72, 30]]}>
        <Leaf />
      </Many>
      <Face at={[100, 101]} />
    </>
  ),
  ผัดวุ้นเส้น: (protein) => (
    <>
      <Plate />
      <Noodles fill="#EBCF9F" line="#FFF6E0" width={2.8} />
      <Many at={[[48, 80, -24, 0.9], [154, 96, 20, 0.9]]}>
        <Cabbage />
      </Many>
      <Many at={[[78, 66], [146, 74]]}>
        <Tomato />
      </Many>
      <Meats kind={protein} at={[[104, 60, 0, 1.1], [124, 78, 10, 1.1], [56, 100, -10]]} />
      <At at={[90, 78]}>
        <Meat kind="egg" />
      </At>
      <Many at={[[116, 70], [66, 86], [136, 102]]}>
        <Scallion />
      </Many>
      <Face at={[94, 98]} />
    </>
  ),
  ไข่ลูกเขย: () => (
    <>
      <Plate rim="#F9D6CF" />
      <path d="M28 106Q40 92 100 92Q162 92 172 106Q140 124 100 124Q56 124 28 106Z" fill="#A6401F" />
      <Many at={[[54, 92, -8, 1.5], [146, 92, 8, 1.5]]}>
        <ellipse cy="1.5" rx="18" ry="14" fill="#B9702E" />
        <ellipse rx="18" ry="14" fill="#E3A24F" />
        <ellipse cy="-1" rx="13.5" ry="10" fill="#FFFFFF" />
        <circle cy="-1" r="7" fill="#FFB02E" />
      </Many>
      <ellipse cx="100" cy="84" rx="34" ry="28" fill="#C47F38" />
      <ellipse cx="100" cy="82" rx="34" ry="28" fill="#EDB15F" />
      <Line d="M78 70Q86 61 98 60" color="#FBDDA8" width={5} />
      <Face at={[100, 84]} />
      <Many at={[[76, 110], [126, 110], [100, 56]]}>
        <Crumbs fill="#8A4A24" />
      </Many>
      <Many at={[[98, 114, 0], [148, 74, 30], [54, 72, -20]]}>
        <DriedChili />
      </Many>
    </>
  ),
  ปลาทอดน้ำปลา: () => (
    <>
      <Plate rim="#CFE4EF" />
      <Many at={[[40, 108], [58, 114], [146, 112]]}>
        <Cucumber />
      </Many>
      <path d="M150 82L190 56Q178 82 192 108Z" fill="#B9752F" />
      <path d="M78 54Q100 34 132 56Z" fill="#B9752F" />
      <path d="M6 84Q30 48 88 48Q142 50 166 84Q138 114 84 114Q32 112 6 84Z" fill="#DE9A45" />
      <path d="M6 84Q30 48 88 48Q142 50 166 84Q90 58 6 84Z" fill="#C17E33" />
      <Line d="M82 66Q90 82 82 100M106 66Q114 82 106 98M130 70Q137 83 130 94" color="#8F5820" width={5} />
      <circle cx="34" cy="80" r="4" fill="#4A332B" />
      <Line d="M12 92Q22 98 30 92" color="#4A332B" width={2.8} />
      <ellipse cx="42" cy="91" rx="6" ry="3.6" fill="#F7A8A0" />
      <Many at={[[66, 60], [118, 56], [146, 78]]}>
        <Crumbs fill="#FFE3A0" />
      </Many>
      <At at={[172, 122]}>
        <SauceCup sauce="#B5703A" />
      </At>
    </>
  ),
  ทอดมันปลา: () => (
    <>
      <Plate rim="#D8ECC8" />
      <Many at={[[52, 94, -4], [146, 92, 4], [98, 100, 0]]}>
        <path d="M-32-2V8Q-28 22 0 22Q28 22 32 8V-2Z" fill="#A95A22" />
        <ellipse cy="-3" rx="32" ry="17" fill="#DB8A3C" />
        <Line d="M-16-10Q-8-14 2-13" color="#F5BE7C" width={4} />
      </Many>
      <Many at={[[40, 88], [62, 92], [134, 88], [158, 90], [84, 88], [114, 88]]}>
        <Line d="M-3 0H3" color="#4E9A4B" width={4} />
      </Many>
      <Face at={[98, 97]} />
      <At at={[100, 62, 0, 1.25]}>
        <SauceCup sauce="#E2685C" />
      </At>
      <Many at={[[166, 114, 0, 0.8], [36, 114, 0, 0.8]]}>
        <Cucumber />
      </Many>
    </>
  ),
  หมูผัดกะปิ: () => (
    <>
      <Plate rim="#E7C9B4" />
      <Heap fill="#BF8C68" />
      <Meats kind="pork" at={[[54, 86, -14, 1.25], [84, 70, -4, 1.25], [122, 68, 8, 1.25], [152, 90, 16, 1.25], [112, 82, 0, 1.2], [62, 104, 4, 1.1]]} />
      <Many at={[[72, 82, 10], [138, 80, -10], [146, 106, 0]]}>
        <Shallot />
      </Many>
      <Many at={[[102, 62, 10], [130, 92, -20], [50, 98, 30]]}>
        <Chili />
      </Many>
      <Many at={[[92, 82, 10], [140, 68, -10]]}>
        <Line d="M-9-2L7 2M-5 4L11 5" color="#2F7A3E" width={2.6} />
      </Many>
      <Face at={[98, 101]} />
    </>
  ),
  // เมนูที่ผู้ใช้เพิ่มเอง
  ผัด: (protein) => (
    <>
      <Plate />
      <Heap fill="#6DB257" />
      <Many at={[[54, 88, -20], [144, 86, 14]]}>
        <Kale />
      </Many>
      <Many at={[[84, 70], [148, 104]]}>
        <Carrot />
      </Many>
      <Many at={[[118, 64, 10], [56, 104, 0]]}>
        <Beans />
      </Many>
      <Meats kind={protein} at={[[74, 82, -8, 1.15], [104, 78, 4, 1.15], [134, 78, 14, 1.15]]} />
      <At at={[92, 64, 14]}>
        <Chili />
      </At>
      <Face at={[98, 99]} />
    </>
  ),
  ทอด: (protein) => (
    <>
      <Plate rim="#FBE3B8" />
      <Side fill="#E3A24F" shade="#B9752F" />
      <path d="M22 106Q22 78 50 74Q70 50 100 58Q132 52 142 78Q164 90 156 108Q100 124 22 106Z" fill="#E3A24F" />
      <Line d="M36 92Q46 82 60 84M70 68Q84 62 96 66M116 72Q128 72 134 82M132 100Q142 98 148 102" color="#B9752F" />
      <Many at={[[54, 78], [108, 62], [142, 90], [80, 76]]}>
        <Crumbs fill="#FFE3A0" />
      </Many>
      <Meats kind={protein} at={[[126, 106, 0, 1.1], [152, 102, 10, 1.1]]} />
      <Face at={[84, 96]} />
      <Many at={[[34, 112], [50, 116]]}>
        <Cucumber />
      </Many>
      <At at={[172, 122, 0, 0.9]}>
        <SauceCup />
      </At>
    </>
  ),
  ไก่ทอด: () => (
    <>
      <Plate rim="#F9D6CF" />
      <Many at={[[34, 100, -10], [166, 100, 10]]}>
        <Lettuce />
      </Many>
      <Many at={[[62, 72, -76, 1.25], [138, 72, -40, 1.25]]}>
        <Drumstick fill="#E3A24F" dark="#B9752F" />
      </Many>
      <path d="M50 104Q46 72 78 70Q100 58 124 70Q154 74 150 104Q100 122 50 104Z" fill="#EDB15F" />
      <Many at={[[70, 80], [104, 70], [134, 82], [128, 106], [66, 104]]}>
        <Crumbs fill="#C6802F" />
      </Many>
      <Face at={[100, 92]} />
    </>
  ),
  ปลาทอด: () => (
    <>
      <Plate rim="#FBE3B8" />
      <Many at={[[96, 74, -4, 2], [104, 100, 4, 2]]}>
        <Mackerel />
      </Many>
      <At at={[170, 122, 0, 0.9]}>
        <SauceCup />
      </At>
    </>
  ),
};
