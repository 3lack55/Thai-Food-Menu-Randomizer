import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(cleanup);

// jsdom ไม่มี matchMedia เทสต์ทั่วไปใช้โหมดลดการเคลื่อนไหวจึงได้ผลทันทีหลังกด
window.matchMedia = (query) => ({ matches: query.includes("reduced-motion") }) as MediaQueryList;
// jsdom ยังไม่มี pointer capture และ Web Animations
Element.prototype.animate = () => ({}) as Animation;
Element.prototype.setPointerCapture = () => {};

// jsdom ยังไม่มี showModal และ close ของ <dialog>
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  if (!this.open) return;
  this.open = false;
  this.dispatchEvent(new Event("close"));
};
