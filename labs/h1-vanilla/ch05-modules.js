// Chapter 5: prototypes, classes and modules
// Files: money.js, khata.js, crops.js  |  package.json "type": "module" makes Node read import/export
import { formatINR, addGst, GST_FERTILIZER } from "./money.js";   // named imports
import * as money from "./money.js";                              // namespace import: everything as one object
import { Khata, SeasonKhata } from "./khata.js";

// ---------- A. Imports ----------
console.log("\n--- A. modules ---");
console.log("named import:", formatINR(addGst(135000)), `(DAP + ${GST_FERTILIZER * 100}% GST)`);
console.log("namespace import has:", Object.keys(money).join(", "));
console.log("money.js has a default export?", money.default);      // undefined - named exports only

// ---------- B. A class with private fields, a getter and a static ----------
console.log("\n--- B. class Khata ---");
const khata = new Khata("Kunal");
khata.add("EXPENSE", "DAP 4 bags", "5,400");
const dieselId = khata.add("EXPENSE", "Diesel", "3,100.10");
khata.add("INCOME", "Sold gram", "₹ 43,520");
khata.add("INCOME", "PM-KISAN", "2000");
console.log("bad amount:", khata.add("EXPENSE", "Typo", "abc"));

console.log(khata.describe());
console.log("getter totals:", formatINR(khata.totals.income), "in |", formatINR(khata.totals.expense), "out");
khata.remove(dieselId);
console.log("after remove:", khata.describe());
console.log("private #entries from outside:", khata.entries, "| visible keys:", Object.keys(khata));

// ---------- C. Inheritance with extends and super ----------
console.log("\n--- C. extends / super ---");
const rabi = new SeasonKhata("Naman", "RABI 2026-27");
rabi.add("INCOME", "Sold wheat", "24,250");
rabi.add("EXPENSE", "Wheat seed", "1,200");
console.log(rabi.describe());
console.log("rabi is a SeasonKhata?", rabi instanceof SeasonKhata, "| a Khata?", rabi instanceof Khata);
console.log("static count (shared by both classes):", Khata.created);

// ---------- D. Under the hood: prototypes ----------
console.log("\n--- D. prototypes ---");
console.log("class is really a", typeof Khata);
console.log("describe lives on the prototype, not the object:", Object.hasOwn(khata, "describe"), "/", Object.hasOwn(Khata.prototype, "describe"));
console.log("SeasonKhata.prototype -> Khata.prototype?", Object.getPrototypeOf(SeasonKhata.prototype) === Khata.prototype);
console.log("both khatas share one describe function?", new Khata("A").describe === new Khata("B").describe);

// ---------- E. Dynamic import (loads a file only when needed) ----------
console.log("\n--- E. dynamic import ---");
const { cropsSownIn } = await import("./crops.js");                 // top-level await works in modules
console.log("crops sown in October:", cropsSownIn(10).join(", "));

// M14: m14-broken.js writes `import formatINR from "./money.js"` but money.js has NO default export
try {
    await import("./m14-broken.js");
} catch (err) {
    console.log("M14 ->", err.name + ":", err.message);
}