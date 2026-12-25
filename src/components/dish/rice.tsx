import type { Dishes } from "./dish";
import {
  At, Beans, BoiledEgg, Bowl, Carrot, Chili, Coriander, Crumbs, Cucumber, Dome, DriedChili, Drumstick, Face, Ginger, Kale, Leaf, LimeWedge,
  Line, Many, Meats, MincedHeap, Omelette, Plate, Rice, SauceCup, Scallion, Shallot, Side, Sprouts, Tomato,
} from "./parts";

// ชิ้นเนื้อเรียงเป็นแถวข้างข้าว
const ROW: [number, number, number, number][] = [[118, 106, -62, 1.15], [132, 102, -62, 1.15], [146, 101, -62, 1.15], [160, 104, -62, 1.15]];

export const RICE: Dishes = {
  ข้าวผัดกะเพรา: (protein) => (
    <>
      <Plate />
      <Rice />
      <Side fill="#8A5232" shade="#6B3D22" />
      <Meats kind={protein} at={[[122, 96, -14], [150, 90, 12], [141, 107, 4]]} />
      <Many at={[[110, 101, -40], [135, 84, -20], [168, 101, 50]]}>
        <Leaf />
      </Many>
      <Many at={[[134, 95, 24], [158, 110, -12]]}>
        <Chili />
      </Many>
    </>
  ),
  ข้าวผัด: (protein) => (
    <>
      <Plate rim="#CFE4EF" />
      <Dome fill="#F8DE9E" shade="#E2BE6E" />
      <Meats kind={protein} at={[[72, 66, -16], [106, 60, 8], [138, 74, 20], [54, 88, -20]]} />
      <Many at={[[90, 76], [124, 82], [62, 74], [150, 92]]}>
        <Scallion />
      </Many>
      <Many at={[[86, 58, 0, 0.6], [124, 66, 0, 0.6], [47, 101, 0, 0.6]]}>
        <Carrot />
      </Many>
      <Face at={[98, 94]} />
      <Many at={[[150, 112], [168, 106]]}>
        <Cucumber />
      </Many>
      <At at={[32, 112]}>
        <LimeWedge />
      </At>
    </>
  ),
  ข้าวมันไก่: () => (
    <>
      <Plate />
      <Many at={[[116, 112], [134, 115], [152, 114], [168, 109]]}>
        <Cucumber />
      </Many>
      <Rice fill="#FFF3CC" shade="#E8D292" />
      <Many at={[[118, 96, -66], [132, 93, -66], [146, 93, -66], [160, 96, -66]]}>
        <path d="M-19 4Q-20-8 0-9Q20-8 19 4Q0 11-19 4Z" fill="#FFF8EC" />
        <Line d="M-18 1Q-18-7 0-8Q18-7 18 1" color="#F2CB7C" width={4} />
        <Line d="M-8 3q8-3 16 0" color="#EBDCC4" width={2.2} />
      </Many>
      <At at={[70, 48, 0, 0.9]}>
        <Coriander />
      </At>
      <At at={[176, 124, 0, 0.8]}>
        <SauceCup sauce="#A65A2A" />
      </At>
    </>
  ),
  ข้าวขาหมู: () => (
    <>
      <Plate />
      <At at={[164, 88, 20]}>
        <Kale />
      </At>
      <Rice />
      <Side fill="#7A3E20" />
      <Many at={[[122, 94, -12], [148, 100, 8]]}>
        <path d="M-19 7Q-22-12 0-12Q22-12 19 7Q0 14-19 7Z" fill="#A9552F" />
        <path d="M-19 0Q-19-12 0-12Q19-12 19 0Q0-6-19 0Z" fill="#7B2F16" />
        <Line d="M-16 1Q0-5 16 1" color="#F3D3AE" width={3.4} />
        <Line d="M-11-7Q-6-9 0-9" color="#E8A27C" width={2.6} />
      </Many>
      <At at={[132, 114, -6]}>
        <BoiledEgg />
      </At>
    </>
  ),
  ข้าวหมูแดง: () => (
    <>
      <Plate rim="#F9D6CF" />
      <Rice />
      <path d="M96 78Q126 72 150 84Q176 92 172 108Q146 120 108 114Q92 98 96 78Z" fill="#D9533B" />
      <Many at={ROW}>
        <path d="M-17 5Q-18-9 0-9Q18-9 17 5Q0 11-17 5Z" fill="#C5313A" />
        <path d="M-12 4Q-12-5 0-5Q12-5 12 4Q0 8-12 4Z" fill="#F2B59C" />
      </Many>
      <Many at={[[150, 117, 0, 0.9], [168, 113, 0, 0.9]]}>
        <Cucumber />
      </Many>
      <At at={[126, 118, 0, 0.95]}>
        <BoiledEgg />
      </At>
    </>
  ),
  ข้าวหมูกรอบ: () => (
    <>
      <Plate rim="#FBE3B8" />
      <Rice />
      <path d="M100 86Q130 78 152 88Q174 96 170 110Q146 120 108 114Q94 100 100 86Z" fill="#C8713A" />
      <Meats kind="crispy_pork" at={[[122, 92, -8, 1.15], [152, 90, 10, 1.15], [136, 108, 0, 1.15]]} />
      <Many at={[[163, 113], [110, 114, 0, 0.9]]}>
        <Cucumber />
      </Many>
      <At at={[70, 49, 10]}>
        <Scallion />
      </At>
    </>
  ),
  ข้าวหน้าเป็ด: () => (
    <>
      <Plate rim="#E6D7F0" />
      <At at={[163, 86, 10]}>
        <Kale />
      </At>
      <Rice />
      <Side fill="#8B4527" />
      <Meats kind="duck" at={ROW} />
      <At at={[116, 82, -10]}>
        <Line d="M-12 4Q-6-7 0 3T12 0M-8 9Q0 1 10 8" color="#F59BB0" width={5} />
      </At>
    </>
  ),
  ข้าวคลุกกะปิ: () => (
    <>
      <Plate rim="#D8ECC8" />
      <Many at={[[34, 104, 0, 1.1], [166, 104, 0, 1.1]]}>
        <MincedHeap fill="#9A4D2C" crumb="#6F321A" />
      </Many>
      <Dome fill="#D9A583" shade="#B97F5C" />
      <Many at={[[84, 56, -8], [102, 52, 6], [118, 58, 14]]}>
        <Line d="M-14 4Q-4-5 13 2M-10 8Q0 1 12 7" color="#FFCF4D" width={5} />
      </Many>
      <Many at={[[58, 70], [142, 72]]}>
        <Shallot />
      </Many>
      <Many at={[[72, 108, 10], [130, 108, -8]]}>
        <Beans />
      </Many>
      <Many at={[[50, 88, 30], [152, 90, -30]]}>
        <Chili />
      </Many>
      <Face at={[100, 84]} />
    </>
  ),
  ข้าวไข่เจียว: () => (
    <>
      <Plate rim="#FBE3B8" />
      <Rice />
      <At at={[134, 92, -4, 1.4]}>
        <Omelette />
      </At>
      <At at={[134, 92, 10]}>
        <path d="M-12 0Q-8-8 0-5Q10-9 12 0Q8 8-2 5Q-12 8-12 0Z" fill="#E2483D" />
        <Line d="M-6-1Q-2-4 2-2" color="#FF9A82" width={2.6} />
      </At>
      <Many at={[[156, 116, 0, 0.85], [170, 111, 0, 0.85]]}>
        <Cucumber />
      </Many>
    </>
  ),
  ข้าวหมกไก่: () => (
    <>
      <Plate rim="#CFE8DA" />
      <Rice fill="#FFD35C" shade="#E5AE2E" />
      <At at={[138, 96, -52, 1.25]}>
        <Drumstick fill="#E09A3E" dark="#B8701F" />
      </At>
      <Many at={[[60, 53], [82, 50], [46, 62]]}>
        <Crumbs fill="#B5673F" />
      </Many>
      <At at={[122, 121, 0, 0.9]}>
        <SauceCup sauce="#7DBB4F" />
      </At>
      <At at={[172, 110]}>
        <Cucumber />
      </At>
    </>
  ),
  ข้าวหมูทอดกระเทียม: () => (
    <>
      <Plate />
      <Many at={[[116, 113], [168, 110]]}>
        <Cucumber />
      </Many>
      <Rice />
      <Many at={[[120, 98, -14, 1.2], [148, 94, 10, 1.2], [140, 110, 0, 1.2]]}>
        <path d="M-15-2Q-13-11-3-9Q8-12 14-4Q17 5 9 8Q-2 10-9 8Q-17 6-15-2Z" fill="#B9713F" />
        <Line d="M-9-3Q-3-6 4-5" color="#E3A56C" width={3} />
      </Many>
      <Many at={[[122, 90], [146, 86], [138, 102], [158, 100], [116, 104], [60, 54], [78, 51]]}>
        <Crumbs />
      </Many>
      <At at={[166, 92, 0, 0.8]}>
        <Coriander />
      </At>
    </>
  ),
  ข้าวผัดพริกแกง: (protein) => (
    <>
      <Plate rim="#F9D6CF" />
      <Rice />
      <Side fill="#D9552B" shade="#B23D18" />
      <Meats kind={protein} at={[[124, 97, -14], [152, 92, 12], [140, 109, 4]]} />
      <Many at={[[112, 108, 60], [138, 86, 10], [166, 105, -50]]}>
        <Beans />
      </Many>
      <At at={[150, 104, 20]}>
        <Line d="M-10-2L4 4M-4-6L10 0" color="#2F7A3E" width={2.6} />
      </At>
      <At at={[126, 86, -20]}>
        <Chili />
      </At>
    </>
  ),
  ข้าวคะน้าหมูกรอบ: (protein) => (
    <>
      <Plate rim="#D8ECC8" />
      <Many at={[[152, 82, -20], [128, 82, -50], [164, 98, 24]]}>
        <Kale />
      </Many>
      <Rice />
      <path d="M106 110Q102 98 120 96H160Q176 100 170 111Q140 122 106 110Z" fill="#A9693C" />
      <Meats kind={protein} at={[[122, 98, -10, 1.1], [150, 98, 10, 1.1], [136, 110, 0, 1.1]]} />
      <Many at={[[114, 110, -8, 0.8], [160, 112, 10, 0.8]]}>
        <Kale />
      </Many>
      <At at={[138, 88, 14]}>
        <Chili />
      </At>
    </>
  ),
  ข้าวผัดน้ำพริกเผา: (protein) => (
    <>
      <Plate rim="#FBE3B8" />
      <Dome fill="#EE8E54" shade="#CB6430" />
      <Meats kind={protein} at={[[66, 70, -20], [98, 58, 4], [134, 70, 18], [150, 94, 30]]} />
      <Many at={[[82, 74, 10], [118, 74, -20], [50, 92, -40]]}>
        <DriedChili />
      </Many>
      <Many at={[[84, 62, -30], [116, 58, 30], [142, 84, 40]]}>
        <Leaf />
      </Many>
      <Face at={[98, 95]} />
      <At at={[164, 112]}>
        <LimeWedge />
      </At>
    </>
  ),
  ข้าวไข่ข้น: () => (
    <>
      <Plate rim="#FBE3B8" />
      <Dome fill="#FFFDF7" shade="#EADFCB" />
      <path d="M40 84Q40 52 100 46Q160 52 160 84Q156 96 146 88Q138 82 132 92Q124 102 114 92Q106 84 98 92Q86 104 78 92Q70 82 62 92Q46 100 40 84Z" fill="#FFCB45" />
      <Line d="M58 78Q66 60 88 66T118 60T144 74M80 80Q94 70 108 78T134 80" color="#FFE796" width={5} />
      <Many at={[[86, 56], [112, 70], [70, 70], [134, 66]]}>
        <Scallion />
      </Many>
      <Face at={[100, 103]} />
    </>
  ),
  ข้าวต้ม: (protein) => (
    <Bowl soup="#F6E7C4" color="#8FC7B5">
      <path d="M50 78Q56 64 80 66Q100 58 122 66Q148 64 152 79Q100 92 50 78Z" fill="#FFFDF7" />
      <Line d="M64 76l5-1M80 82l5 1M96 72l5-1M112 82l5-1M130 74l5 1M74 70l4 0M120 71l4 0" color="#E3D8C2" width={3} />
      <Meats kind={protein} at={[[76, 70, -8], [106, 66, 6], [130, 77, 12], [94, 82, 0]]} />
      <Many at={[[60, 78], [92, 70], [120, 86], [146, 74]]}>
        <Scallion />
      </Many>
      <Many at={[[118, 74], [66, 84]]}>
        <Crumbs />
      </Many>
    </Bowl>
  ),
  โจ๊ก: (protein) => (
    <Bowl soup="#FFF9EA" color="#F2A08C">
      <Line d="M46 74Q60 64 78 68M112 88Q134 88 150 78" color="#EFE2C4" />
      <Line d="M150 66L188 34" color="#FFFFFF" width={9} />
      <Line d="M150 66L188 34" color="#E3D3B8" width={2.4} />
      <Meats kind={protein} at={[[74, 74, -8], [102, 82, 6], [122, 74, 12]]} />
      <At at={[96, 68, 0, 1.1]}>
        <Ginger />
      </At>
      <Many at={[[84, 86], [62, 80], [140, 80], [114, 68]]}>
        <Scallion />
      </Many>
    </Bowl>
  ),
  ข้าวยำปักษ์ใต้: () => (
    <>
      <Plate />
      <Many at={[[30, 104], [46, 112]]}>
        <Sprouts />
      </Many>
      <At at={[162, 98, 20]}>
        <Beans />
      </At>
      <path d="M58 106Q56 50 100 48Q144 50 142 106Q100 118 58 106Z" fill="#8FA6E8" />
      <Line d="M62 98Q66 109 100 110.5Q134 109 138 98" color="#6A80CC" />
      <Many at={[[40, 92], [54, 84]]}>
        <Line d="M-12 4L8-6M-8 8L12-1" color="#F2914A" />
      </Many>
      <Many at={[[150, 86], [166, 112]]}>
        <path d="M-11 3Q-6-9 4-8Q14-4 9 5Q-2 10-11 3Z" fill="#F7A6B4" />
        <Line d="M-5 2Q-2-4 3-4M1 4Q4 0 7-1" color="#FBD0D8" width={2.4} />
      </Many>
      <Many at={[[82, 114], [140, 112]]}>
        <Crumbs fill="#F2A46F" />
      </Many>
      <Many at={[[100, 50, -20], [112, 52, 30]]}>
        <Leaf fill="#2F7A3E" />
      </Many>
      <Face at={[100, 80]} />
    </>
  ),
  // เมนูที่ผู้ใช้เพิ่มเอง
  ข้าว: (protein) => (
    <>
      <Plate />
      <Many at={[[116, 112], [134, 116], [168, 109]]}>
        <Cucumber />
      </Many>
      <Rice />
      <Meats kind={protein} at={[[120, 96, -10, 1.2], [150, 90, 10, 1.2], [144, 108, 0, 1.2]]} />
      {protein === "none" && (
        <Many at={[[126, 94], [150, 98]]}>
          <Tomato />
        </Many>
      )}
      <At at={[132, 82, 0, 0.9]}>
        <Coriander />
      </At>
    </>
  ),
};
