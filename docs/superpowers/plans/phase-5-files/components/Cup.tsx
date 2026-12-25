// ไม้อันที่ตกตอนสุ่ม
function FallingStick() {
  return (
    <g transform="rotate(4 110 250)">
      <rect x="131" y="36" width="10" height="150" rx="5" fill="#F6E0B2" />
      <path d="M138 60v126h3v-126z" fill="#E3C68C" />
      <path d="M131 60v-19a5 5 0 0 1 10 0v19z" fill="#E2685C" />
    </g>
  );
}

// กระบอกเซียมซีอยู่ในหน้าเพื่อให้แถบคาดเปลี่ยนตามสีของแอป
export function Cup() {
  return (
    <svg className="cup" viewBox="0 0 220 262" aria-hidden="true">
      <ellipse cx="110" cy="96" rx="57" ry="15" fill="#8A5A2B" />
      <g>
        <g transform="rotate(-6 110 250)">
          <rect x="66" y="26" width="10" height="150" rx="5" fill="#F6E0B2" />
          <path d="M73 50v126h3v-126z" fill="#E3C68C" />
          <path d="M66 50v-19a5 5 0 0 1 10 0v19z" fill="#E2685C" />
        </g>
        <g transform="rotate(-2 110 250)">
          <rect x="92" y="8" width="10" height="150" rx="5" fill="#F6E0B2" />
          <path d="M99 32v126h3v-126z" fill="#E3C68C" />
          <path d="M92 32v-19a5 5 0 0 1 10 0v19z" fill="#F2B63C" />
        </g>
        <g transform="rotate(2 110 250)">
          <rect x="118" y="16" width="10" height="150" rx="5" fill="#F6E0B2" />
          <path d="M125 40v126h3v-126z" fill="#E3C68C" />
          <path d="M118 40v-19a5 5 0 0 1 10 0v19z" fill="#E2685C" />
        </g>
        <g transform="rotate(6 110 250)">
          <rect x="143" y="24" width="10" height="150" rx="5" fill="#F6E0B2" />
          <path d="M150 48v126h3v-126z" fill="#E3C68C" />
          <path d="M143 48v-19a5 5 0 0 1 10 0v19z" fill="#F2B63C" />
        </g>
        <g transform="rotate(-4 110 250)">
          <rect x="78" y="34" width="10" height="150" rx="5" fill="#F6E0B2" />
          <path d="M85 58v126h3v-126z" fill="#E3C68C" />
          <path d="M78 58v-19a5 5 0 0 1 10 0v19z" fill="#F2B63C" />
        </g>
        <g transform="rotate(0 110 250)">
          <rect x="104" y="26" width="10" height="150" rx="5" fill="#F6E0B2" />
          <path d="M111 50v126h3v-126z" fill="#E3C68C" />
          <path d="M104 50v-19a5 5 0 0 1 10 0v19z" fill="#E2685C" />
        </g>
        <g className="falling-stick in-cup">
          <FallingStick />
        </g>
      </g>
      <path d="M50 96A60 17 0 0 0 170 96V240A60 17 0 0 1 50 240Z" fill="#DDAA66" />
      <path d="M142 109.500Q160 105 170 96V240Q162 250 142 253.500Z" fill="#C99250" />
      <path d="M62 112V245" stroke="#EFC78B" strokeWidth="7" strokeLinecap="round" />
      <path d="M50 146A60 17 0 0 0 170 146V212A60 17 0 0 1 50 212Z" fill="var(--band)" />
      <path d="M50 96A60 17 0 0 0 170 96" fill="none" stroke="#F1CC92" strokeWidth="8" strokeLinecap="round" />
      <g transform="translate(110 194)">
        <circle cx="-20" cy="-3" r="4.600" fill="#3A2A22" />
        <circle cx="20" cy="-3" r="4.600" fill="#3A2A22" />
        <path d="M-7 3q7 8 14 0" fill="none" stroke="#3A2A22" strokeWidth="3.400" strokeLinecap="round" />
        <ellipse cx="-33" cy="8" rx="7" ry="4.500" fill="#FFB3A6" />
        <ellipse cx="33" cy="8" rx="7" ry="4.500" fill="#FFB3A6" />
      </g>
      {/* ไม้อันเดียวกันหลังพ้นปากกระบอก วาดทีหลังสุดจึงตกลงมาข้างหน้า */}
      <g className="falling-stick in-front">
        <FallingStick />
      </g>
    </svg>
  );
}
