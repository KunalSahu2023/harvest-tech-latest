"use strict";
import { formatINR } from "./money.js"; // chapter 5: one shared module instead of a copy
const monthName = (m) => new Date(2026, m - 1, 1).toLocaleString("en-IN", { month: "short" });

// ---------- A. Objects: read, destructure, copy ----------
console.log("\n--- A. objects ---");

const farmer = { id: 7, name: "Kunal", village: "Barwasagar", address: { district: "Jhansi", state: "Uttar Pradesh" } };

console.log(farmer.name, "|", farmer["village"]);                  // dot and bracket access
const { name, address: { district } } = farmer;                    // nested destructuring
console.log("destructured:", name, "from", district);
const { id, ...publicInfo } = farmer;                              // rest: everything except id
console.log("without id:", Object.keys(publicInfo).join(", "));

const field = "landAcres";
const withLand = { ...farmer, [field]: 4.5 };                       // copy + computed key
console.log("computed key:", withLand.landAcres, "| original has it?", Object.hasOwn(farmer, field));

const prices = { wheat: 2425, mustard: 5650 };
console.log("entries:", Object.entries(prices));
const doubled = Object.fromEntries(Object.entries(prices).map(([crop, p]) => [crop, p * 2]));
console.log("fromEntries:", doubled);

// ---------- B. Crops: map, filter, find, some, every, includes ----------
console.log("\n--- B. crops: everyday array methods ---");

const crops = [
    { id: 1, name: "Wheat",     season: "RABI",   sowMonths: [10, 11], harvestMonths: [3, 4],   states: ["UP", "MP", "Punjab"] },
    { id: 2, name: "Mustard",   season: "RABI",   sowMonths: [10],     harvestMonths: [2, 3],   states: ["Rajasthan", "UP"] },
    { id: 3, name: "Gram",      season: "RABI",   sowMonths: [10, 11], harvestMonths: [2, 3],   states: ["MP", "UP"] },
    { id: 4, name: "Rice",      season: "KHARIF", sowMonths: [6, 7],   harvestMonths: [10, 11], states: ["Punjab", "UP", "Bihar"] },
    { id: 5, name: "Soybean",   season: "KHARIF", sowMonths: [6, 7],   harvestMonths: [9, 10],  states: ["MP", "Maharashtra"] },
    { id: 6, name: "Bajra",     season: "KHARIF", sowMonths: [7],      harvestMonths: [9, 10],  states: ["Rajasthan", "Haryana"] },
    { id: 7, name: "Groundnut", season: "KHARIF", sowMonths: [6],      harvestMonths: [10],     states: ["Gujarat", "UP"] },
    { id: 8, name: "Moong",     season: "ZAID",   sowMonths: [3],      harvestMonths: [5, 6],   states: ["UP", "Rajasthan"] },
];

console.log("names (map):", crops.map((c) => c.name).join(", "));
console.log("rabi (filter):", crops.filter((c) => c.season === "RABI").map((c) => c.name));
console.log("find id 5:", crops.find((c) => c.id === 5)?.name);
console.log("find id 99:", crops.find((c) => c.id === 99)?.name ?? "not found");
console.log("any zaid crop? (some):", crops.some((c) => c.season === "ZAID"));
console.log("all grown in 1+ state? (every):", crops.every((c) => c.states.length > 0));
console.log("UP crops (includes):", crops.filter((c) => c.states.includes("UP")).length, "of", crops.length);
console.log("sow in October:", crops.filter((c) => c.sowMonths.includes(10)).map((c) => c.name));

// ---------- C. Group: by season, by sowing month ----------
console.log("\n--- C. grouping ---");

const bySeason = Object.groupBy(crops, (c) => c.season);          // ES2024, Node 21+
for (const [season, list] of Object.entries(bySeason)) {
    console.log(`${season.padEnd(6)}:`, list.map((c) => c.name).join(", "));
}

// one row per (crop, sowing month), then group by month -> a sowing calendar
const sowingRows = crops.flatMap((c) => c.sowMonths.map((m) => ({ month: m, crop: c.name })));
const calendar = Object.groupBy(sowingRows, (row) => row.month);
const monthsInOrder = Object.keys(calendar).map(Number).toSorted((a, b) => a - b);
for (const m of monthsInOrder) {
    console.log(`sow in ${monthName(m)}:`, calendar[m].map((r) => r.crop).join(", "));
}

// ---------- D. Khata: reduce, sort, toSorted ----------
console.log("\n--- D. khata: reduce and sort ---");

const entries = [
    { id: 1, kind: "EXPENSE", category: "FERTILIZER", note: "DAP 4 bags",  amountPaise: 540000 },
    { id: 2, kind: "EXPENSE", category: "DIESEL",     note: "Diesel",      amountPaise: 310010 },
    { id: 3, kind: "INCOME",  category: "SALE",       note: "Sold gram",   amountPaise: 4352000 },
    { id: 4, kind: "INCOME",  category: "SUBSIDY",    note: "PM-KISAN",    amountPaise: 200000 },
    { id: 5, kind: "EXPENSE", category: "SEED",       note: "Wheat seed",  amountPaise: 120000 },
    { id: 6, kind: "EXPENSE", category: "FERTILIZER", note: "Urea 2 bags", amountPaise: 53200 },
];

const totals = entries.reduce(
    (t, e) => {
        if (e.kind === "INCOME") t.income += e.amountPaise;
        else t.expense += e.amountPaise;
        return t;
    },
    { income: 0, expense: 0 },
);
console.log("reduce totals:", formatINR(totals.income), "in |", formatINR(totals.expense), "out |", formatINR(totals.income - totals.expense), "profit");

const expenseByCategory = entries
    .filter((e) => e.kind === "EXPENSE")
    .reduce((acc, e) => ({ ...acc, [e.category]: (acc[e.category] ?? 0) + e.amountPaise }), {});
for (const [cat, paise] of Object.entries(expenseByCategory)) console.log(`  ${cat.padEnd(10)} ${formatINR(paise)}`);

console.log("M12 default sort:", [10, 9, 1].sort(), "| with compare:", [10, 9, 1].sort((a, b) => a - b));

const biggestFirst = entries.toSorted((a, b) => b.amountPaise - a.amountPaise);   // copy, original untouched (M11)
console.log("biggest first:", biggestFirst.slice(0, 3).map((e) => e.note));
console.log("original order kept:", entries.map((e) => e.id).join(","));

// ---------- E. Immutable updates (React state will need exactly this) ----------
console.log("\n--- E. immutable updates ---");

const added = [...entries, { id: 7, kind: "EXPENSE", category: "LABOUR", note: "Harvest labour", amountPaise: 250000 }];
const removed = entries.filter((e) => e.id !== 2);                                      // remove diesel
const updated = entries.map((e) => (e.id === 5 ? { ...e, amountPaise: 135000 } : e));  // seed price changed
console.log("lengths -> original:", entries.length, "| added:", added.length, "| removed:", removed.length);
console.log("seed -> original:", formatINR(entries[4].amountPaise), "| updated:", formatINR(updated[4].amountPaise));
console.log("unchanged rows are shared (same object)?", updated[0] === entries[0], "| changed row new object?", updated[4] !== entries[4]);

const moved = { ...farmer, address: { ...farmer.address, district: "Lalitpur" } };     // nested copy
console.log("nested update:", moved.address.district, "| original:", farmer.address.district);

console.log("toSpliced (remove index 1):", entries.toSpliced(1, 1).length, "| with(0, …):", entries.with(0, { ...entries[0], note: "DAP 5 bags" })[0].note, "| original:", entries[0].note);

// ---------- F. Set and Map ----------
console.log("\n--- F. Set and Map ---");

const allStates = new Set(crops.flatMap((c) => c.states));                 // unique values
console.log("unique states:", allStates.size, "->", [...allStates].toSorted().join(", "));
console.log("grows in Bihar?", allStates.has("Bihar"), "| Kerala?", allStates.has("Kerala"));

const mandi = new Map([["Wheat", 2425], ["Mustard", 5650], ["Gram", 5440]]); // crop -> ₹ per quintal
mandi.set("Groundnut", 6380);
console.log("gram price:", mandi.get("Gram"), "| crops priced:", mandi.size);
const gramSale = 8 * mandi.get("Gram") * 100;                                 // 8 quintals, in paise
console.log("8 qtl gram =", formatINR(gramSale));

// ---------- G. JSON (localStorage stores only strings) ----------
console.log("\n--- G. JSON ---");

const saved = JSON.stringify(entries.slice(0, 2));
console.log("stringify:", saved.length, "characters, starts with", saved.slice(0, 30) + "...");
console.log("pretty:\n" + JSON.stringify({ farmer: name, entries: 2 }, null, 2));

function loadKhata(raw, fallback = []) {
    try {
        return JSON.parse(raw) ?? fallback;   // JSON.parse("null") gives null -> use the fallback
    } catch {
        return fallback;                      // broken text -> don't crash the whole app (M13)
    }
}
console.log("good text  ->", loadKhata(saved).length, "entries");
console.log("broken text ->", loadKhata("{oops"), "(no crash)");
console.log("'undefined'  ->", loadKhata("undefined"), "(the M13 error, caught)");
console.log("null value  ->", loadKhata(null));