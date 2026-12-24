// ฟอร์มอาจส่งค่าเดิมกลับมาคนละลำดับ จึงเรียง array ทุกชั้นก่อนเทียบ
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).sort().join()}]`;
  if (typeof value !== "object" || value === null) return JSON.stringify(value);
  const entries = Object.entries(value).sort(([a], [b]) => a.localeCompare(b));
  return `{${entries.map(([key, item]) => `${key}:${canonical(item)}`).join()}}`;
}

export function sameContent(a: unknown, b: unknown): boolean {
  return canonical(a) === canonical(b);
}
