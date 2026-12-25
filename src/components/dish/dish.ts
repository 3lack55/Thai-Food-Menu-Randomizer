import type { ReactNode } from "react";
import type { Protein } from "../../domain/types";

// ภาพของเมนู ชื่อเป็นชื่อเมนู ค่าคือวิธีวาดเมื่อรู้เนื้อที่ใช้
export type Dishes = Record<string, (protein: Protein) => ReactNode>;
