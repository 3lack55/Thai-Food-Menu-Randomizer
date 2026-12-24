import type { ReactNode } from "react";

// ปุ่มและข้อความข้างไอคอนบอกความหมายอยู่แล้ว โปรแกรมอ่านหน้าจอจึงข้ามไอคอน
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  );
}

export function CaretIcon() {
  return (
    <Icon>
      <path d="m6 9 6 6 6-6" />
    </Icon>
  );
}

export function AskIcon() {
  return (
    <Icon>
      <path d="M12 3.500a8.500 8.500 0 1 1-4.400 15.800L3.500 20.500l1.200-4A8.500 8.500 0 0 1 12 3.500Z" />
      <path d="M12 8v4.500M12 15.700v.1" />
    </Icon>
  );
}

export function RandomIcon() {
  return (
    <Icon>
      <path d="M7 10h10l-1 11H8Z" />
      <path d="M9 10 8 3M12 10V2M15 10l1-7" />
    </Icon>
  );
}

export function MenusIcon() {
  return (
    <Icon>
      <path d="M3.500 12h17a8.500 8 0 0 1-17 0Z" />
      <path d="M9 3.500q-1.500 2 0 4M14 3.500q-1.500 2 0 4" />
    </Icon>
  );
}

export function CollectionsIcon() {
  return (
    <Icon>
      <rect x="4" y="9.500" width="16" height="11" rx="2.500" />
      <path d="M6.500 6.500h11M9 3.500h6" />
    </Icon>
  );
}

export function HeartIcon() {
  return (
    <Icon>
      <path d="M12 20s-8-4.800-8-10.500A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.500C20 15.200 12 20 12 20Z" />
    </Icon>
  );
}

export function SettingsIcon() {
  return (
    <Icon>
      <path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
      <circle cx="16" cy="7" r="3" />
      <circle cx="8" cy="17" r="3" />
    </Icon>
  );
}
