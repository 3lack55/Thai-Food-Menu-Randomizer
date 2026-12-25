import type { ReactNode } from "react";
import type { Protein } from "../../domain/types";

// ชิ้นส่วนภาพอาหาร วาดรอบจุด 0,0 แล้ววางด้วย At หรือ Many ทั้งภาพกว้าง 200 สูง 154
type Spot = [x: number, y: number, rotate?: number, scale?: number];
const INK = "#4A332B";

export function At({ at: [x, y, rotate = 0, scale = 1], children }: { at: Spot; children: ReactNode }) {
  return <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>{children}</g>;
}
export function Many({ at, children }: { at: Spot[]; children: ReactNode }) {
  return at.map((spot, index) => (
    <At key={index} at={spot}>
      {children}
    </At>
  ));
}
type LineProps = { d: string; color: string; width?: number; opacity?: number };
export const Line = ({ d, color, width = 4, opacity }: LineProps) => (
  <path d={d} fill="none" stroke={color} strokeWidth={width} strokeOpacity={opacity} strokeLinecap="round" strokeLinejoin="round" />
);
export const Face = ({ at }: { at: Spot }) => (
  <At at={at}>
    <circle cx="-13" r="3.2" fill={INK} />
    <circle cx="13" r="3.2" fill={INK} />
    <Line d="M-5 3.5q5 6 10 0" color={INK} width={2.6} />
    <ellipse cx="-21" cy="6.5" rx="5" ry="3.2" fill="#F7A8A0" />
    <ellipse cx="21" cy="6.5" rx="5" ry="3.2" fill="#F7A8A0" />
  </At>
);

// ภาชนะ
export const Plate = ({ rim = "#FFFFFF", inner = "#E8F0F4" }) => (
  <>
    <ellipse cx="100" cy="122" rx="92" ry="22" fill="#B9CBD6" />
    <ellipse cx="100" cy="115" rx="94" ry="24" fill={rim} />
    <ellipse cx="100" cy="113" rx="74" ry="16" fill={inner} />
  </>
);
export const LeafPlate = () => (
  <>
    <ellipse cx="100" cy="126" rx="90" ry="16" fill="#B9CBD6" />
    <path d="M4 112Q30 90 100 92Q172 90 197 110Q172 138 100 136Q28 138 4 112Z" fill="#5FA84F" />
    <Line d="M12 112Q100 106 190 111M50 97l-8 13M84 94l-6 14M122 94l-4 14M156 97l-4 12M46 128l-6-14M82 134l-6-24M120 134l-6-26M156 129l-6-19" color="#4A8F3E" width={3} />
  </>
);
export const Board = () => (
  <>
    <ellipse cx="100" cy="134" rx="88" ry="9" fill="#B9CBD6" />
    <path d="M22 100H178Q194 100 194 114V120Q194 132 180 132H20Q6 132 6 120V114Q6 100 22 100Z" fill="#B97A4E" />
    <path d="M22 96H178Q194 96 194 109Q194 122 178 122H22Q6 122 6 109Q6 96 22 96Z" fill="#DDA873" />
    <Line d="M26 104h40M120 115h52M30 115h22" color="#C78F5B" width={3} />
  </>
);
type BowlProps = { color?: string; soup: string; rim?: string; band?: string; steam?: boolean; children?: ReactNode };
// ของในชามอยู่ราว y 58 ถึง 88 วาดตัวชามทับทีหลัง ของชิ้นใหญ่จึงไม่ล้นออกมาหน้าชาม
export const Bowl = ({ color = "#7DB8D6", soup, rim = "#FFF6EA", band, steam = true, children }: BowlProps) => (
  <>
    {steam && <Line d="M78 38q-8-9 0-17t0-16M104 34q-8-9 0-17t0-16M130 38q-8-9 0-17t0-16" color="#FFFFFF" width={5} opacity={0.9} />}
    <ellipse cx="100" cy="136" rx="46" ry="8" fill="#B9CBD6" />
    <ellipse cx="100" cy="74" rx="82" ry="25" fill={rim} />
    <ellipse cx="100" cy="75" rx="72" ry="19" fill={soup} />
    {children}
    <path d="M18 74Q22 134 78 136H122Q178 134 182 74A82 25 0 0 1 18 74Z" fill={color} />
    <path d="M18 74A82 25 0 0 0 182 74H172A72 19.5 0 0 1 28 74Z" fill={rim} />
    {band && <path d="M27 104Q36 124 56 131H144Q164 124 173 104Q100 128 27 104Z" fill={band} />}
    <Line d="M28 100Q35 126 66 132" color="#FFFFFF" width={6} opacity={0.45} />
    <Face at={[100, 109]} />
  </>
);
export const ClayPot = ({ soup, children }: { soup: string; children?: ReactNode }) => (
  <>
    <Line d="M78 38q-8-9 0-17t0-16M104 34q-8-9 0-17t0-16M130 38q-8-9 0-17t0-16" color="#FFFFFF" width={5} opacity={0.9} />
    <ellipse cx="100" cy="138" rx="58" ry="8" fill="#B9CBD6" />
    <Line d="M20 82Q2 84 8 98Q14 106 28 102M180 82Q198 84 192 98Q186 106 172 102" color="#B4683F" width={9} />
    <ellipse cx="100" cy="75" rx="84" ry="25" fill="#E3A077" />
    <ellipse cx="100" cy="76" rx="72" ry="18.5" fill={soup} />
    {children}
    <path d="M16 75Q12 138 70 139H130Q188 138 184 75A84 25 0 0 1 16 75Z" fill="#CF8152" />
    <path d="M16 75A84 25 0 0 0 184 75H172A72 19 0 0 1 28 75Z" fill="#E3A077" />
    <Line d="M27 106Q33 128 60 133" color="#FFFFFF" width={6} opacity={0.35} />
    <Face at={[100, 111]} />
  </>
);
// หม้อไฟมีปล่องตรงกลาง
export const FirePot = ({ soup, children }: { soup: string; children?: ReactNode }) => (
  <>
    <path d="M62 128H138L146 144H54Z" fill="#8C9AA3" />
    <path d="M84 143q-4-9 5-15q1 6 5 6q-1-9 7-14q0 9 7 12q6 5 2 11z" fill="#FF9A3D" />
    <Line d="M20 82Q4 80 8 94Q12 102 26 98M180 82Q196 80 192 94Q188 102 174 98" color="#8C9AA3" width={7} />
    <ellipse cx="100" cy="75" rx="84" ry="25" fill="#E3EAEE" />
    <ellipse cx="100" cy="76" rx="73" ry="19" fill={soup} />
    <path d="M84 74L88 34H112L116 74Q100 82 84 74Z" fill="#AEBAC1" />
    <ellipse cx="100" cy="34" rx="12" ry="4.5" fill="#6B7880" />
    <Line d="M94 24q-6-7 0-13t0-12M108 24q-6-7 0-13t0-12" color="#FFFFFF" width={5} opacity={0.9} />
    {children}
    <path d="M16 75Q22 130 76 131H124Q178 130 184 75A84 25 0 0 1 16 75Z" fill="#C3CDD3" />
    <path d="M16 75A84 25 0 0 0 184 75H173A73 19.5 0 0 1 27 75Z" fill="#E3EAEE" />
    <Line d="M29 101Q37 120 62 126" color="#FFFFFF" width={6} opacity={0.7} />
    <Face at={[100, 111]} />
  </>
);
// ถ้วยน้ำพริกกลางจาน ผักวางสองข้าง
export const DipBowl = ({ color = "#8C9AA3", rim = "#A9B6BE", dip, children }: { color?: string; rim?: string; dip: string; children?: ReactNode }) => (
  <>
    <path d="M54 72Q56 116 86 118H114Q144 116 146 72Z" fill={color} />
    <ellipse cx="100" cy="72" rx="46" ry="15" fill={rim} />
    <ellipse cx="100" cy="73" rx="38" ry="10.5" fill={dip} />
    {children}
    <Face at={[100, 100]} />
  </>
);
export const SauceCup = ({ sauce = "#C8553A" }) => (
  <>
    <path d="M-20-6Q-18 13-8 13H8Q18 13 20-6Z" fill="#FFFFFF" />
    <path d="M-17 4Q-14 13-8 13H8Q14 13 17 4Q0 11-17 4Z" fill="#D3DFE6" />
    <ellipse cy="-6" rx="20" ry="7" fill="#F3F7F9" />
    <ellipse cy="-5.5" rx="15.5" ry="4.6" fill={sauce} />
    <circle cx="-5" cy="-6" r="1.8" fill="#E2483D" />
    <circle cx="6" cy="-4.5" r="1.8" fill="#5FA84F" />
  </>
);
// กระติ๊บข้าวเหนียว
export const StickyRice = () => (
  <>
    <path d="M-20-6Q-24 20-12 22H12Q24 20 20-6Z" fill="#D9A95F" />
    <Line d="M-21 4H21M-20 13H20M-11-4L-9 21M0-3V22M11-4L9 21" color="#B98641" width={2.4} />
    <ellipse cy="-6" rx="20" ry="7" fill="#B98641" />
    <path d="M-17-7Q-16-20-5-19Q2-25 9-18Q18-17 17-7Q0-1-17-7Z" fill="#FFFDF7" />
    <Line d="M-8-12l3-2M2-15l3 1M7-10l3-1M-3-7l3 0" color="#E3D8C2" width={2.4} />
  </>
);

// กองอาหารบนจาน
const HEAP = "M30 108Q34 74 66 74Q82 56 108 66Q140 58 150 82Q172 86 170 106Q100 126 30 108Z";
export const Heap = ({ fill }: { fill: string }) => <path d={HEAP} fill={fill} />;
const DOME = "M34 108Q34 52 100 48Q166 52 166 108Q100 126 34 108Z";
export const Dome = ({ fill, shade }: { fill: string; shade: string }) => (
  <>
    <path d={DOME} fill={fill} />
    <Line d="M38 100Q42 112 100 115.5Q158 112 162 100" color={shade} />
  </>
);
export const Rice = ({ fill = "#FFFDF7", shade = "#EADFCB" }) => (
  <>
    <path d="M26 108Q22 52 74 48Q124 46 124 108Q76 122 26 108Z" fill={fill} />
    <Line d="M30 98Q34 111 60 113Q100 116 121 106" color={shade} />
    <Face at={[68, 82]} />
  </>
);
// กับที่ราดข้างข้าว
export const Side = ({ fill, shade }: { fill: string; shade?: string }) => (
  <>
    <path d="M106 112Q100 90 120 88Q130 74 148 82Q170 80 173 98Q180 112 160 116Q130 122 106 112Z" fill={fill} />
    {shade && <Line d="M118 98q8-6 14 0M142 94q8-5 14 1M130 109q8-5 14 0" color={shade} />}
  </>
);
export const Noodles = ({ fill, line, width = 4.5 }: { fill: string; line: string; width?: number }) => (
  <>
    <path d="M30 110Q26 62 74 56Q104 40 134 58Q174 64 170 108Q100 126 30 110Z" fill={fill} />
    <Line d="M42 100q16-34 48-20t44-14M52 110q22-26 50-14t50-20M66 72q24-14 44 0t46 14M92 112q20-14 40-6t30-10" color={line} width={width} />
  </>
);
// เส้นในชาม
export const SoupNoodles = ({ fill = "#FFFDF7", line = "#E6DAC4", width = 3.5 }) => (
  <>
    <path d="M44 78Q46 60 74 62Q98 52 122 61Q152 58 156 78Q100 94 44 78Z" fill={fill} />
    <Line d="M52 77q14-15 34-8t34-6M66 83q18-14 38-7t42-9M110 83q14-10 38-5" color={line} width={width} />
  </>
);

// เนื้อ ชิ้นละราว 30 x 18
export function Meat({ kind }: { kind: Protein }) {
  switch (kind) {
    case "pork":
      return (
        <>
          <path d="M-15-2Q-14-10-4-8.5Q6-12 13-6Q17 1 12 6Q3 10-6 8Q-17 8-15-2Z" fill="#CB8A66" />
          <Line d="M-13-3Q-12-8.5-4-7Q6-10.5 12-5" color="#F6DCC3" width={3.4} />
          <Line d="M-7 2q5-3 9 0t7 0" color="#A9694A" width={2.4} />
        </>
      );
    case "crispy_pork":
      return (
        <>
          <rect x="-15" y="-11" width="30" height="22" rx="4" fill="#B5673F" />
          <rect x="-15" y="-5" width="30" height="5" fill="#F8E4C8" />
          <rect x="-15" y="3" width="30" height="3" fill="#F0CDA6" />
          <path d="M-15-5V-8Q-15-12-11-12Q-8-15-4-12Q0-15 4-12Q8-15 11-12Q15-12 15-8V-5Z" fill="#EDA23F" />
          <Line d="M-8-9h1M1-9h1M9-9h1" color="#C4752A" width={2.6} />
        </>
      );
    case "chicken":
      return (
        <>
          <path d="M-14 3Q-17-7-6-8Q0-13 7-8Q17-8 14 2Q13 10 2 8Q-9 12-14 3Z" fill="#EDBE80" />
          <Line d="M-9-2Q-4-7 3-5" color="#FBE3B8" width={3.2} />
          <Line d="M-3 4q5 2 10-2" color="#CB9250" width={2.6} />
        </>
      );
    case "beef":
      return (
        <>
          <path d="M-15 0Q-14-9-3-8Q6-12 13-5Q17 3 9 7Q0 10-7 8Q-16 8-15 0Z" fill="#7F4A36" />
          <Line d="M-9-2q5-4 10-1t9-1M-6 4q5-3 11 0" color="#A86E55" width={2.4} />
        </>
      );
    case "duck":
      return (
        <>
          <path d="M-16 5Q-14-10 0-10Q14-10 16 5Q0 11-16 5Z" fill="#6E2F1C" />
          <path d="M-13 6Q-11-4 0-4Q11-4 13 6Q0 10-13 6Z" fill="#C98263" />
          <Line d="M-6 3q6-3 12 0" color="#A9614A" width={2.2} />
        </>
      );
    case "fish":
      return (
        <>
          <path d="M10 0L20-8Q17 0 20 8Z" fill="#6F97AB" />
          <path d="M-17 1Q-10-10 2-9Q11-7 14 0Q8 9-2 9Q-12 9-17 1Z" fill="#F1F6F8" />
          <path d="M-17 1Q-10-10 2-9Q11-7 14 0Q0-3-17 1Z" fill="#8DB2C4" />
          <Line d="M-7-5Q-4 0-7 5M0-1q2 2 0 5M6-1q2 2 0 4" color="#6F97AB" width={1.8} />
          <circle cx="-11" cy="0" r="1.9" fill={INK} />
        </>
      );
    case "shrimp":
      return (
        <g transform="translate(-143 -72)">
          <path d="M128 62q22-16 32 4q4 16-14 20q12-10 4-18q-8-6-22-6z" fill="#FF8E72" />
          <Line d="M140 57l4 9M151 58l-1 9M159 68l-8 4" color="#E8694D" width={2.8} />
          <path d="M146 86l-9-2l3 7l-4 5l11-3z" fill="#E8694D" />
        </g>
      );
    case "squid":
      return (
        <>
          <ellipse rx="12" ry="9" fill="none" stroke="#D7A9BC" strokeWidth="9" />
          <ellipse rx="12" ry="9" fill="none" stroke="#FFF7F8" strokeWidth="6" />
        </>
      );
    case "tofu":
      return (
        <>
          <path d="M-13-5L2-11L14-5V6L-1 12L-13 6Z" fill="#F0CF8A" />
          <path d="M-13-5L2-11L14-5L-1 1Z" fill="#FFF4D4" />
          <Line d="M-1 1V12" color="#DDB468" width={2} />
        </>
      );
    case "egg":
      return (
        <>
          <path d="M-15 2Q-16-8-5-7Q0-13 7-8Q17-6 14 3Q8 10 0 7Q-10 11-15 2Z" fill="#FFD766" />
          <Line d="M-8 0Q-3-5 3-2M2 4q4-1 7-4" color="#FFF0B8" width={3} />
        </>
      );
    case "none":
      return null;
  }
}
export const Meats = ({ kind, at }: { kind: Protein; at: Spot[] }) => (
  <Many at={at}>
    <Meat kind={kind} />
  </Many>
);

// ผักและเครื่อง
export const Chili = ({ fill = "#E2483D" }) => (
  <>
    <path d="M-10-2Q2-6 11 3Q0 6-10 2Z" fill={fill} />
    <circle cx="-11" r="2.2" fill="#4E9A4B" />
  </>
);
export const DriedChili = () => (
  <>
    <path d="M-12-3Q2-8 14 2Q2 7-12 3Z" fill="#9E2F27" />
    <Line d="M-6 0Q1-2 7 1" color="#C95A4C" width={2} />
    <Line d="M-12 0l-5-2" color="#8A6B3C" width={2.6} />
  </>
);
export const Leaf = ({ fill = "#4E9A4B" }) => <path d="M-11 0Q0-10 11 0Q0 10-11 0Z" fill={fill} />;
export const Mint = () => (
  <>
    <path d="M-13 0Q-9-9 0 0Q-9 8-13 0ZM13 0Q9-9 0 0Q9 8 13 0ZM0-13Q8-8 0 1Q-8-8 0-13Z" fill="#5DB26A" />
    <Line d="M-9 0h5M4 0h5M0-9v5" color="#3F8F52" width={1.8} />
  </>
);
export const Coriander = () => (
  <>
    <Line d="M0 10L0-2M0 4l-7-5M0 4l7-5" color="#6DB257" width={2.4} />
    <circle cx="-8" cy="-3" r="5" fill="#6DB257" />
    <circle cx="8" cy="-3" r="5" fill="#6DB257" />
    <circle cy="-7" r="6" fill="#7FC468" />
  </>
);
export const Scallion = () => <circle r="3.6" fill="#D9F0B8" stroke="#5FA84F" strokeWidth="2.6" />;
export const Chives = () => <Line d="M-8 14L4-14M0 15L12-11M8 15L18-6" color="#5FA84F" width={5} />;
export const LimeWedge = () => (
  <>
    <path d="M-17 7a19 19 0 0 1 34-14z" fill="#BFE06A" />
    <Line d="M-17 7a19 19 0 0 1 34-14" color="#6DAA3B" />
    <Line d="M0 0l-4-10M0 0l6-10M0 0l-11-4" color="#E4F3B0" width={2} />
  </>
);
export const Cucumber = () => (
  <>
    <circle r="12" fill="#5FA84F" />
    <circle r="9.5" fill="#D8F0B4" />
    <Line d="M-3-4v2M3-4v2M-5 2h.1M5 2h.1M0 4v1" color="#A9D67C" width={2.4} />
  </>
);
export const Tomato = () => (
  <>
    <path d="M-13-4Q0-10 13-4Q11 10 0 11Q-11 10-13-4Z" fill="#EE5F4C" />
    <path d="M-8-3Q0-6 8-3Q7 5 0 6Q-7 5-8-3Z" fill="#FF9A82" />
    <Line d="M-3 0v1M3 0v1" color="#FFE3A0" width={2.4} />
  </>
);
export const Kale = () => (
  <>
    <Line d="M-20 8Q-6 6 6 0" color="#A9D67C" width={6} />
    <path d="M-2-2Q0-16 14-15Q28-12 26 0Q20 12 8 10Q-4 10-2-2Z" fill="#3F8A48" />
    <Line d="M4 1Q12-2 20-5M10-1l1-7M13-2l5 5" color="#7DBB6B" width={2.2} />
  </>
);
export const MorningGlory = () => (
  <>
    <Line d="M-22 6Q-4-6 20 2" color="#8CCB6E" width={6} />
    <Line d="M-20 5Q-4-6 18 1" color="#C4E8A6" width={1.8} />
    <path d="M8-1Q14-16 30-14Q24 0 10 2ZM-6-2Q-12-14-24-14Q-20-2-8 1Z" fill="#4E9A4B" />
  </>
);
export const Beans = ({ fill = "#6DB257" }) => (
  <>
    <rect x="-13" y="-7" width="26" height="6" rx="3" fill={fill} />
    <rect x="-10" y="1" width="26" height="6" rx="3" fill="#86C06A" />
  </>
);
export const Carrot = () => (
  <>
    <circle r="8.5" fill="#F2914A" />
    <circle r="4" fill="#F9B77E" />
  </>
);
export const Corn = () => (
  <>
    <path d="M-15-5Q4-10 15 0Q4 10-15 5Q-19 0-15-5Z" fill="#FFD55E" />
    <Line d="M-9-5V5M-2-6V6M5-5V5M-14 0H11" color="#EDB73A" width={1.8} />
  </>
);
export const Mushroom = () => (
  <>
    <path d="M-5 0H5V9Q0 12-5 9Z" fill="#F4E6CF" />
    <path d="M-14 1Q-13-13 0-13Q13-13 14 1Q0 6-14 1Z" fill="#D9B48A" />
    <Line d="M-8-4q3-4 7-4" color="#F0D9B8" width={2.6} />
  </>
);
export const Eggplant = () => (
  <>
    <circle r="10" fill="#8CC46A" />
    <circle r="7.5" fill="#F3F6DC" />
    <Line d="M-3-2h.1M3-2h.1M0 3h.1M-3 3h.1M4 2h.1" color="#C9B77E" width={2.6} />
  </>
);
export const Peppercorns = () => (
  <>
    <Line d="M-12 4Q0-2 12-5" color="#4E9A4B" width={2.4} />
    {[-10, -4, 2, 8].map((x) => (
      <g key={x} fill="#6DB257">
        <circle cx={x} cy={-x / 3 - 3} r="3.2" />
        <circle cx={x + 2} cy={-x / 3 + 4} r="3.2" />
      </g>
    ))}
  </>
);
export const Lemongrass = () => (
  <>
    <rect x="-20" y="-4" width="40" height="8" rx="4" fill="#CFE3A0" />
    <Line d="M-14 0H6" color="#A3C46E" width={2} />
    <circle cx="16" r="4" fill="#F1E6C8" />
  </>
);
export const Shallot = () => (
  <>
    <Line d="M-9 5Q-9-8 0-8Q9-8 9 5" color="#A54B7B" width={3.4} />
    <Line d="M-4 6Q-4-2 0-2Q4-2 4 6" color="#E6B3CF" width={3} />
  </>
);
export const Ginger = () => <Line d="M-12 4L6-5M-8 8L12-1M-4-5L13 5" color="#F5D584" width={4} />;
export const Sprouts = () => (
  <>
    <Line d="M-14 6Q-4-4 8 2M-8 9Q4 0 14 6M-12-2Q0-10 12-5" color="#FFF8E6" width={3.6} />
    <circle cx="9" cy="2" r="3" fill="#F3D35E" />
    <circle cx="14" cy="6" r="3" fill="#F3D35E" />
    <circle cx="13" cy="-5" r="3" fill="#F3D35E" />
  </>
);
export const Peanuts = () => (
  <g fill="#E0AE6B">
    <ellipse cx="-7" rx="4.6" ry="3.4" />
    <ellipse cx="4" cy="-4" rx="4.6" ry="3.4" fill="#CF9850" />
    <ellipse cx="6" cy="5" rx="4.6" ry="3.4" />
  </g>
);
export const Cashew = () => <Line d="M-7-4Q0 8 8-3" color="#F2D49A" width={8} />;
export const Crumbs = ({ fill = "#E0A43C" }) => (
  <g fill={fill}>
    <circle cx="-9" cy="-1" r="2.6" />
    <circle cx="-2" cy="4" r="2.2" />
    <circle cy="-5" r="2.6" />
    <circle cx="7" cy="1" r="2.8" />
    <circle cx="12" cy="-5" r="2.2" />
  </g>
);
export const Broccoli = () => (
  <>
    <path d="M-5 2H5L4 13Q0 15-4 13Z" fill="#A9D67C" />
    <g fill="#4E9A4B">
      <circle cx="-8" r="7.5" />
      <circle cx="8" r="7.5" />
      <circle cy="-6" r="9" />
    </g>
    <Line d="M-4-7h.1M4-8h.1M-9-1h.1M8-1h.1" color="#7DBB6B" width={3} />
  </>
);
export const Pineapple = () => (
  <>
    <path d="M-14 6L-6-10H8L15 6Q0 12-14 6Z" fill="#FFD44F" />
    <Line d="M-6 5L-2-6M3 6L3-7M10 4L7-6" color="#E9AE2C" width={2.2} />
  </>
);
export const Pepper = ({ fill = "#7DBB4F" }) => (
  <>
    <Line d="M-17 5Q-2-13 17 2" color={fill} width={9} />
    <Line d="M-13 2Q-1-9 11-1" color="#FFFFFF" width={2.4} opacity={0.5} />
  </>
);
export const Pumpkin = () => (
  <>
    <path d="M-15 7Q-13-12 2-12Q15-10 16 7Q0 13-15 7Z" fill="#F59B33" />
    <Line d="M-14 8Q0 13 15 8" color="#5E8F45" width={4} />
    <Line d="M-7 1Q-4-6 2-6" color="#FFC87A" width={3.2} />
  </>
);
export const Lettuce = () => (
  <path d="M-26 8Q-32-6-20-9Q-16-20-4-14Q6-22 14-13Q28-12 25 1Q28 12 12 11Q-8 17-26 8Z" fill="#A5D977" />
);
export const Cabbage = () => (
  <>
    <path d="M-18 9Q-20-14 0-16Q20-14 18 9Q0 15-18 9Z" fill="#CBE8A2" />
    <Line d="M0 10V-9M0 6Q-9 2-10-7M0 6Q9 2 10-7" color="#F3FAE2" width={3} />
  </>
);
export const FishBall = () => (
  <>
    <circle r="9" fill="#FFFDF7" />
    <Line d="M-7 4Q0 11 7 4" color="#E3D8C2" width={2.4} />
  </>
);
export const Drumstick = ({ fill = "#D98E48", dark = "#B66B2E" }) => (
  <>
    <Line d="M12 6L28 14" color="#FFF6E4" width={7} />
    <circle cx="29" cy="11" r="4.5" fill="#FFF6E4" />
    <circle cx="27" cy="17" r="4.5" fill="#FFF6E4" />
    <path d="M-24-2Q-22-18-6-17Q12-14 17 5Q12 14 0 14Q-22 14-24-2Z" fill={fill} />
    <Line d="M-12 6Q-4 11 6 8" color={dark} width={3} />
    <Line d="M-16-5Q-13-12-5-12" color="#FFFFFF" width={3.4} opacity={0.5} />
  </>
);
export const Crab = () => (
  <>
    <Line d="M-15 2l-9 5M-14 6l-7 8M15 2l9 5M14 6l7 8M-13-4Q-24-6-23-14M13-4Q24-6 23-14" color="#5C4A55" width={3.6} />
    <path d="M-28-13a6 6 0 0 1 10-5l-5 4l4 4a6 6 0 0 1-9-3zM28-13a6 6 0 0 0-10-5l5 4l-4 4a6 6 0 0 0 9-3z" fill="#7A6472" />
    <ellipse cy="2" rx="17" ry="11" fill="#7A6472" />
    <Line d="M-9-1Q0-6 9-1" color="#A48D9B" width={2.6} />
    <circle cx="-5" cy="-9" r="2.4" fill={INK} />
    <circle cx="5" cy="-9" r="2.4" fill={INK} />
  </>
);
export const Mussel = () => (
  <>
    <path d="M-15 4Q-12-13 6-12Q18-8 15 5Q0 13-15 4Z" fill="#4C5A72" />
    <path d="M-9 3Q-6-6 5-6Q11-3 9 4Q0 8-9 3Z" fill="#FFB56B" />
  </>
);

// ไข่และของเพิ่ม
export const BoiledEgg = ({ yolk = "#FFB92E" }) => (
  <>
    <ellipse rx="16" ry="12.5" fill="#EAD9BE" cy="1.5" />
    <ellipse rx="16" ry="12.5" fill="#FFFFFF" />
    <circle cx="1" r="7.5" fill={yolk} />
    <ellipse cx="-1" cy="-2.5" rx="2.6" ry="1.8" fill="#FFFFFF" fillOpacity=".55" />
  </>
);
export const FriedEgg = () => (
  <g transform="translate(-144 -78)">
    <path d="M112 72Q118 56 138 58Q150 48 162 60Q180 62 176 80Q182 96 162 98Q146 106 132 97Q110 96 112 72Z" fill="#FFFFFF" />
    <Line d="M112 78Q114 96 132 97Q146 106 162 98Q178 96 177 84" color="#EAD9BE" width={3} />
    <circle cx="146" cy="77" r="14" fill="#FFB92E" />
    <ellipse cx="141" cy="72" rx="4.5" ry="3" fill="#FFE3A0" />
  </g>
);
export const Omelette = () => (
  <>
    <path d="M-30 6Q-34-10-18-12Q-8-21 6-14Q24-18 29-4Q35 9 20 13Q2 20-14 14Q-28 15-30 6Z" fill="#F7BE4B" />
    <path d="M-23 3Q-24-6-13-7Q-4-13 6-8Q19-10 22-1Q24 6 13 8Q0 12-11 8Q-22 9-23 3Z" fill="#FFD776" />
    <Line d="M-12 0q5-4 10 0M4-2q5-3 9 1M-3 6q5-2 9-1" color="#E39F31" width={2.6} />
  </>
);
export const Crackling = () => (
  <>
    <path d="M-17 5Q-21-4-11-6Q-9-14 0-10Q8-15 12-7Q21-5 16 4Q12 11 2 8Q-9 12-17 5Z" fill="#F3C98B" />
    <Line d="M-10 1Q-6-5-1-2M4 2Q7-4 11-1" color="#D59B55" width={2.6} />
    <Line d="M-5-6h.1M5-7h.1" color="#FFF0D2" width={3.4} />
  </>
);
export const PorkRoll = () => (
  <>
    <ellipse cy="3" rx="14" ry="10" fill="#E2C3B0" />
    <ellipse rx="14" ry="10" fill="#FBE9DF" />
    <Line d="M-5-2h.1M4-3h.1M0 3h.1M7 2h.1" color="#E6B8A4" width={2.4} />
  </>
);
export const Wonton = () => (
  <>
    <path d="M-18-2Q-10-13 0-8Q10-13 18-2Q12 1 8 3Q8 12 0 12Q-8 12-8 3Q-12 1-18-2Z" fill="#FFF0C9" />
    <path d="M-7 3Q0-3 7 3Q7 10 0 10Q-7 10-7 3Z" fill="#F0B9A0" />
    <Line d="M-12-3Q-6-7-2-4M12-3Q6-7 2-4" color="#E5CB8D" width={2.2} />
  </>
);
export const ChaOm = () => (
  <>
    <rect x="-17" y="-11" width="34" height="24" rx="5" fill="#E2A93B" />
    <rect x="-17" y="-13" width="34" height="21" rx="5" fill="#FFD766" />
    <Line d="M-10-7l4 3M0-8l-2 5M8-6l-4 4M-7 2l5-1M5 3l5-3" color="#5FA84F" width={2.8} />
  </>
);
export const Mackerel = ({ fill = "#C99A5B", back = "#8E6A3D" }) => (
  <>
    <path d="M22 0L38-11Q35 0 38 11Z" fill={back} />
    <path d="M-32 0Q-22-15 0-14Q18-12 26 0Q16 13-2 13Q-24 13-32 0Z" fill={fill} />
    <path d="M-32 0Q-22-15 0-14Q18-12 26 0Q0-8-32 0Z" fill={back} />
    <Line d="M-17-7Q-12 0-17 7" color={back} width={2.4} />
    <circle cx="-23" cy="-1" r="2.6" fill={INK} />
  </>
);
export const MincedHeap = ({ fill, crumb }: { fill: string; crumb: string }) => (
  <>
    <path d="M-19 8Q-20-4-9-6Q-3-14 6-8Q18-7 19 7Q0 13-19 8Z" fill={fill} />
    <Line d="M-10 1h2M-2-4h2M6 0h2M-3 5h2M12 4h1" color={crumb} width={4} />
  </>
);
export const Swirl = ({ color = "#FFF6E6" }) => (
  <Line d="M-26 4Q-14-8 0 0T26-4" color={color} width={4} opacity={0.95} />
);
