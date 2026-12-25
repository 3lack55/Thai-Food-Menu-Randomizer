import type { Dishes } from "./dish";
import {
  At, Bowl, Cabbage, Chili, Chives, Coriander, Crumbs, Cucumber, Drumstick, Face, FishBall, Kale, Leaf, Lettuce, LimeWedge, Line,
  Many, Meat, Meats, MorningGlory, Noodles, Peanuts, Plate, PorkRoll, Scallion, Shallot, SoupNoodles, Sprouts, Tomato, Wonton,
} from "./parts";

const Chopsticks = () => <Line d="M128 62L186 8M138 66L194 18" color="#B5673F" width={5} />;
const RedPork = () => (
  <>
    <path d="M-17 5Q-18-9 0-9Q18-9 17 5Q0 11-17 5Z" fill="#C5313A" />
    <path d="M-12 4Q-12-5 0-5Q12-5 12 4Q0 8-12 4Z" fill="#F2B59C" />
  </>
);

export const NOODLE: Dishes = {
  ก๋วยเตี๋ยวน้ำใส: (protein) => (
    <Bowl soup="#F3DDA8" color="#F6F1E4" band="#E2685C">
      <Chopsticks />
      <SoupNoodles />
      <Meats kind={protein} at={[[70, 70, -10], [98, 66, 4], [84, 82, 0]]} />
      <At at={[134, 76]}>
        <Sprouts />
      </At>
      <Many at={[[112, 80], [60, 82], [118, 66]]}>
        <Scallion />
      </Many>
    </Bowl>
  ),
  ก๋วยเตี๋ยวต้มยำ: (protein) => (
    <Bowl soup="#EE8250" color="#F7C948">
      <Chopsticks />
      <SoupNoodles />
      <Meats kind={protein} at={[[74, 68, -10], [102, 70, 6], [90, 84, 0]]} />
      <At at={[134, 72]}>
        <LimeWedge />
      </At>
      <Many at={[[58, 78], [118, 84]]}>
        <Peanuts />
      </Many>
      <Many at={[[114, 62, 10], [70, 84, -20]]}>
        <Chili />
      </Many>
    </Bowl>
  ),
  ก๋วยเตี๋ยวเรือ: (protein) => (
    <>
      <ellipse cx="100" cy="140" rx="84" ry="7" fill="#B9CBD6" />
      <Line d="M78 34q-8-9 0-17t0-14M104 30q-8-9 0-17t0-14M130 34q-8-9 0-17t0-14" color="#FFFFFF" width={5} opacity={0.9} />
      <path d="M36 62Q42 104 78 106H122Q158 104 164 62Z" fill="#4F6F9B" />
      <ellipse cx="100" cy="62" rx="64" ry="20" fill="#FFF6EA" />
      <ellipse cx="100" cy="63" rx="55" ry="15" fill="#6E3B22" />
      <At at={[12, 6, 0, 0.88]}>
        <SoupNoodles fill="#F3E0C2" line="#D3B78D" />
      </At>
      <Meats kind={protein} at={[[80, 58, -8], [106, 56, 6], [94, 70, 0]]} />
      <At at={[130, 62, 10, 0.8]}>
        <MorningGlory />
      </At>
      <Many at={[[62, 66], [116, 68]]}>
        <Scallion />
      </Many>
      <path d="M2 88Q24 98 46 98H154Q176 98 198 88Q186 136 146 138H54Q14 136 2 88Z" fill="#B97A4E" />
      <Line d="M8 98Q28 106 48 106H152Q172 106 192 98" color="#DDA873" width={5} />
      <Face at={[100, 119]} />
    </>
  ),
  เย็นตาโฟ: () => (
    <Bowl soup="#F2879B" color="#FBD3DB" rim="#FFFFFF">
      <SoupNoodles />
      <Many at={[[72, 70], [90, 82], [110, 67]]}>
        <FishBall />
      </Many>
      <Meats kind="tofu" at={[[128, 78, 0]]} />
      <At at={[62, 84, -10, 0.8]}>
        <MorningGlory />
      </At>
      <At at={[138, 60, 14, 1.1]}>
        <Wonton />
      </At>
      <At at={[92, 65, 0, 0.8]}>
        <path d="M-10 3Q-12-7 0-7Q12-6 10 4Q0 10-10 3Z" fill="#B5305A" />
      </At>
    </Bowl>
  ),
  บะหมี่หมูแดง: () => (
    <Bowl soup="#F3DDA8" color="#E2685C" steam={false}>
      <Chopsticks />
      <SoupNoodles fill="#FFD766" line="#E5AE2E" />
      <Many at={[[70, 70, -20], [86, 66, -14], [102, 65, -6]]}>
        <RedPork />
      </Many>
      <At at={[134, 74, 10, 0.95]}>
        <Kale />
      </At>
      <Many at={[[92, 82], [110, 80], [62, 82]]}>
        <Scallion />
      </Many>
    </Bowl>
  ),
  ก๋วยจั๊บ: (protein) => (
    <Bowl soup="#9A5B34" color="#D9A95F">
      <Many at={[[62, 74, 20], [84, 66, -10], [110, 84, 10], [136, 74, -20], [80, 84, -6]]}>
        <rect x="-14" y="-6" width="28" height="12" rx="6" fill="#FFFDF7" />
        <Line d="M-8-1Q0 3 9-1" color="#E3D8C2" width={2.4} />
      </Many>
      <Meats kind={protein} at={[[104, 68, 6], [124, 64, 12], [96, 78, -6]]} />
      <Many at={[[70, 82], [120, 78], [88, 74]]}>
        <Scallion />
      </Many>
      <At at={[146, 82, 0, 0.7]}>
        <Coriander />
      </At>
    </Bowl>
  ),
  ก๋วยจั๊บญวน: (protein) => (
    <Bowl soup="#FBEBC5" color="#9CCB86">
      <SoupNoodles line="#E3D3B2" width={7} />
      <Many at={[[68, 70, -8], [84, 82, 4]]}>
        <PorkRoll />
      </Many>
      <Meats kind={protein} at={[[108, 66, 6], [122, 82, 0]]} />
      <Many at={[[96, 72], [138, 72]]}>
        <Crumbs fill="#B5673F" />
      </Many>
      <Many at={[[60, 82], [104, 84], [146, 80]]}>
        <Scallion />
      </Many>
    </Bowl>
  ),
  ผัดไทย: (protein) => (
    <>
      <Plate />
      <At at={[50, 48, -8, 1.3]}>
        <Chives />
      </At>
      <Noodles fill="#EFA65A" line="#D9833A" />
      <Meats kind={protein} at={[[106, 58, -6, 1.1], [138, 66, 14, 1.1], [150, 88, 20, 1.1]]} />
      <Face at={[84, 92]} />
      <At at={[126, 106]}>
        <Peanuts />
      </At>
      <At at={[34, 108]}>
        <Sprouts />
      </At>
      <At at={[168, 108]}>
        <LimeWedge />
      </At>
    </>
  ),
  ผัดซีอิ๊ว: (protein) => (
    <>
      <Plate rim="#CFE4EF" />
      <Noodles fill="#C48E5C" line="#9E683C" width={9} />
      <Many at={[[52, 72, -30], [146, 72, 10], [150, 106, 20]]}>
        <Kale />
      </Many>
      <Meats kind={protein} at={[[84, 62, -8, 1.1], [116, 64, 8, 1.1], [130, 90, 14, 1.1]]} />
      <Many at={[[50, 104, 0, 0.9], [106, 76, 0, 0.8]]}>
        <Meat kind="egg" />
      </Many>
      <Face at={[86, 95]} />
    </>
  ),
  ราดหน้า: (protein) => (
    <>
      <Plate rim="#D8ECC8" />
      <Noodles fill="#FBF0DC" line="#E0CBA6" width={9} />
      <path d="M36 92Q48 66 84 70Q110 58 138 72Q168 78 166 100Q160 112 148 104Q138 98 128 108Q114 118 104 108Q90 100 78 110Q64 118 56 106Q38 108 36 92Z" fill="#C98A4B" fillOpacity=".92" />
      <Line d="M52 86Q64 74 80 77" color="#EBC08A" width={5} />
      <Many at={[[66, 66, -24], [140, 70, 10], [150, 94, 30]]}>
        <Kale />
      </Many>
      <Meats kind={protein} at={[[98, 68, -4, 1.1], [122, 78, 10, 1.1], [52, 92, -10, 1.1]]} />
      <Face at={[96, 94]} />
    </>
  ),
  ก๋วยเตี๋ยวคั่วไก่: () => (
    <>
      <Plate />
      <Many at={[[36, 98, -20], [166, 98, 20], [100, 118, 0]]}>
        <Lettuce />
      </Many>
      <Noodles fill="#F3D9AC" line="#D9AE6B" width={9} />
      <Meats kind="chicken" at={[[70, 66, -14, 1.2], [104, 56, 4, 1.2], [140, 70, 16, 1.2]]} />
      <Many at={[[88, 74], [126, 84], [52, 90]]}>
        <Meat kind="egg" />
      </Many>
      <Many at={[[86, 60], [122, 66], [150, 88], [62, 80]]}>
        <Scallion />
      </Many>
      <Face at={[96, 98]} />
    </>
  ),
  สุกี้แห้ง: (protein) => (
    <>
      <Plate rim="#F9D6CF" />
      <Many at={[[42, 88, -24], [158, 86, 20]]}>
        <Cabbage />
      </Many>
      <Noodles fill="#F0B38A" line="#FBE3D2" width={3} />
      <Many at={[[66, 66, -10], [142, 100, 8]]}>
        <MorningGlory />
      </Many>
      <Meats kind={protein} at={[[94, 58, -6, 1.1], [124, 66, 10, 1.1], [54, 90, -10, 1.1]]} />
      <Many at={[[108, 74], [144, 84]]}>
        <Meat kind="egg" />
      </Many>
      <path d="M74 76Q82 68 92 75Q86 82 74 76Z" fill="#D9422F" />
      <Face at={[96, 96]} />
    </>
  ),
  สุกี้น้ำ: (protein) => (
    <Bowl soup="#EB8455" color="#6FA8A0">
      <Many at={[[58, 70, -20, 0.9], [144, 70, 16, 0.9]]}>
        <Cabbage />
      </Many>
      <Line d="M62 82Q78 66 94 78T128 76M80 86Q100 74 122 84" color="#FBE3D2" width={3.4} />
      <Meats kind={protein} at={[[84, 68, -8], [112, 64, 6], [126, 78, 10]]} />
      <At at={[96, 80]}>
        <Meat kind="egg" />
      </At>
      <At at={[68, 82, -8, 0.8]}>
        <MorningGlory />
      </At>
    </Bowl>
  ),
  ผัดมาม่า: (protein) => (
    <>
      <Plate rim="#F7D774" />
      <Noodles fill="#FFD25A" line="#E8A52B" />
      <Line d="M44 86q5-8 10 0t10 0t10 0M104 82q5-8 10 0t10 0t10 0t10 0M70 66q5-7 10 0t10 0t10 0" color="#FFE9A6" width={3} />
      <Many at={[[48, 74, -24, 0.8], [154, 98, 20, 0.8]]}>
        <Cabbage />
      </Many>
      <Meats kind={protein} at={[[84, 58, -8, 1.1], [118, 60, 8, 1.1], [142, 78, 18, 1.1]]} />
      <Many at={[[104, 72, -14], [58, 98, 20]]}>
        <Chili />
      </Many>
      <Face at={[94, 97]} />
    </>
  ),
  ขนมจีนน้ำยา: () => (
    <>
      <Plate />
      <Many at={[[34, 100], [166, 102]]}>
        <Sprouts />
      </Many>
      <Many at={[[66, 90], [134, 90], [100, 74]]}>
        <ellipse rx="33" ry="23" fill="#FFFDF7" />
        <Line d="M-25 2Q-22-15 0-15T25 2Q20 16 0 16T-25 2M-15 2Q-12-7 0-7T15 2Q10 9 0 9T-15 2" color="#E3D8C2" width={2.8} />
      </Many>
      <path d="M58 88Q64 62 100 62Q138 62 142 88Q146 104 130 102Q120 100 114 108Q104 116 94 108Q86 100 74 104Q56 104 58 88Z" fill="#F0A04E" />
      <Line d="M72 78Q80 70 94 70" color="#FBC98E" width={5} />
      <Many at={[[84, 72, -20], [120, 74, 30]]}>
        <Leaf />
      </Many>
      <At at={[104, 70, 10]}>
        <Chili />
      </At>
      <Face at={[100, 90]} />
    </>
  ),
  ข้าวซอย: (protein) => (
    <Bowl soup="#EFA33F" color="#8D7BC0">
      <SoupNoodles fill="#FFD766" line="#E5AE2E" />
      {protein === "chicken" ? (
        <At at={[78, 72, -128, 0.95]}>
          <Drumstick />
        </At>
      ) : (
        <Meats kind={protein} at={[[66, 70, -10, 1.1], [88, 78, 4, 1.1]]} />
      )}
      <Line d="M96 62Q104 44 114 58T130 48T144 62M100 54Q112 40 124 54T148 52M102 68Q114 56 126 66T146 66" color="#D98E2B" width={4.5} />
      <Line d="M104 60Q114 46 124 60T142 58" color="#F7C25C" width={3.4} />
      <Many at={[[66, 86, 0, 0.8], [142, 80, 0, 0.8]]}>
        <Shallot />
      </Many>
      <At at={[118, 84, 0, 0.75]}>
        <LimeWedge />
      </At>
    </Bowl>
  ),
  ขนมจีน: () => (
    <>
      <Plate rim="#D8ECC8" />
      <Many at={[[66, 90], [134, 90], [100, 74]]}>
        <ellipse rx="33" ry="23" fill="#FFFDF7" />
        <Line d="M-25 2Q-22-15 0-15T25 2Q20 16 0 16T-25 2M-15 2Q-12-7 0-7T15 2Q10 9 0 9T-15 2" color="#E3D8C2" width={2.8} />
      </Many>
      <At at={[34, 104]}>
        <Tomato />
      </At>
      <At at={[166, 104]}>
        <Cucumber />
      </At>
      <Face at={[100, 94]} />
    </>
  ),
};
