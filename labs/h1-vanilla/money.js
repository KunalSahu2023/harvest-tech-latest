// money.js - one home for the money helpers (written in chapter 2, copied until chapter 5)
// Named exports only (PDF 5.1 TIP): import { formatINR } from "./money.js";

export const GST_FERTILIZER = 0.05;   // 5% GST on fertilizer

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

// "₹ 1,350.50" -> 135050 · "abc" / "" / "-5" / 266 (not text) -> null
export function rupeesToPaise(text) {
    if (typeof text !== "string") return null;
    const cleaned = text.replaceAll("₹", "").replaceAll(",", "").replaceAll(" ", "").trim();
    if (cleaned === "") return null;
    const n = Number(cleaned);
    return Number.isNaN(n) || n < 0 ? null : Math.round(n * 100);
}

// 135050 -> "₹1,350.50"
export function formatINR(paise) {
    return inr.format(paise / 100);
}

// add GST to an amount in paise, rounded to whole paise
export function addGst(paise, rate = GST_FERTILIZER) {
    return paise + Math.round(paise * rate);
}