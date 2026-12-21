"use strict"; // strict mode: a plain fn() call gets this = undefined (chapter 3.3)

// helpers from chapter 2 (copied for now - chapter 5 turns them into an import)
const rupeesToPaise = (text) => {
    if (typeof text !== "string") return null;
    const cleaned = text.replaceAll("₹", "").replaceAll(",", "").replaceAll(" ", "").trim();
    if (cleaned === "") return null;
    const n = Number(cleaned);
    return Number.isNaN(n) || n < 0 ? null : Math.round(n * 100);
};
const formatINR = (paise) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(paise / 100);

// ---------- A. Four ways to write a function ----------
console.log("\n--- A. function forms ---");

function addGst(paise, rate = 0.05) {          // declaration + default parameter
    return paise + Math.round(paise * rate);
}
const discount = function (paise, percent) {     // function expression
    return paise - Math.round((paise * percent) / 100);
};
const toQuintals = (kg) => kg / 100;             // arrow, implicit return
const makeEntry = (kind, note, amountPaise) => ({ kind, note, amountPaise }); // return an object: wrap in ( )
function sumPaise(...amounts) {                  // rest: any number of arguments -> one array
    let total = 0;
    for (const a of amounts) total += a;
    return total;
}

console.log("DAP ₹1,350 + 5% GST:", formatINR(addGst(135000)));
console.log("10% subsidy on ₹5,400:", formatINR(discount(540000, 10)));
console.log("850 kg =", toQuintals(850), "quintal");
console.log("entry:", makeEntry("EXPENSE", "Seed", 120000));
const bills = [540000, 310010, 120000];
console.log("sum with spread:", formatINR(sumPaise(...bills)));  // spread: array -> separate arguments

// ---------- B. Scope and hoisting ----------
console.log("\n--- B. scope and hoisting ---");

console.log("var before its line:", season);     // undefined - var is hoisted with value undefined
var season = "Rabi";
try {
    console.log(crop);                              // let is in the TDZ until its line runs
} catch (err) {
    console.log("let before its line ->", err.name + ":", err.message);
}
let crop = "Wheat";
if (true) {
    const insideBlock = "only visible inside { }";
    console.log("inside block:", insideBlock);
}
console.log("outside block:", typeof insideBlock); // "undefined" - const is block-scoped

// ---------- C. Closure: a private Kisan Khata ----------
console.log("\n--- C. closure: makeKhata ---");

function makeKhata(farmerName) {
    const entries = [];   // private: nothing outside can touch this array directly
    let nextId = 1;       // private counter, remembered between calls

    return {
        add(kind, note, rupeesText) {
            const amountPaise = rupeesToPaise(rupeesText);
            if (amountPaise === null) return null;            // invalid amount -> nothing added
            const entry = { id: nextId++, kind, note, amountPaise };
            entries.push(entry);
            return entry.id;
        },
        remove(id) {
            const index = entries.findIndex((e) => e.id === id);
            if (index === -1) return false;
            entries.splice(index, 1);
            return true;
        },
        totals() {
            let incomePaise = 0;
            let expensePaise = 0;
            for (const e of entries) {
                if (e.kind === "INCOME") incomePaise += e.amountPaise;
                else expensePaise += e.amountPaise;
            }
            return { incomePaise, expensePaise, profitPaise: incomePaise - expensePaise };
        },
        list() {
            return entries.map((e) => ({ ...e }));             // copies, so callers can't change the real data
        },
        owner: farmerName,
    };
}

const khata = makeKhata("Kunal");
khata.add("EXPENSE", "DAP 4 bags", "5,400");
const dieselId = khata.add("EXPENSE", "Diesel", "3,100.10");
khata.add("INCOME", "Sold gram", "₹ 43,520");
khata.add("INCOME", "PM-KISAN", "2000");
console.log("bad amount gives:", khata.add("EXPENSE", "Typo", "abc"));

let t = khata.totals();
console.log(`${khata.owner}: income ${formatINR(t.incomePaise)} | expense ${formatINR(t.expensePaise)} | profit ${formatINR(t.profitPaise)}`);

khata.remove(dieselId);
t = khata.totals();
console.log("after removing diesel, profit:", formatINR(t.profitPaise));

const outside = khata.list();
outside[0].amountPaise = 0;                              // changes only the copy
console.log("private data still safe:", formatINR(khata.list()[0].amountPaise));
console.log("can we read entries directly?", khata.entries); // undefined - it's private

const khata2 = makeKhata("Naman");                       // a second, separate closure
khata2.add("INCOME", "Sold wheat", "24,250");
console.log("two khatas, two ids:", khata.list().length, "entries vs", khata2.list().length, "entry");

// ---------- D. Closure bug: var vs let in a loop ----------
console.log("\n--- D. var vs let in loops (printed later, after the timers) ---");
for (var i = 1; i <= 3; i++) setTimeout(() => console.log("var day", i), 0);   // 4 4 4: one shared i
for (let day = 1; day <= 3; day++) setTimeout(() => console.log("let day", day), 0); // 1 2 3: new day per loop

// ---------- E. this ----------
console.log("\n--- E. this ---");

const farmer = {
    name: "Kunal",
    crops: [],
    addCrop(crop) {
        this.crops.push(crop);                               // method call: this = farmer
        return this.crops.length;
    },
    addLater(crop) {
        setTimeout(() => {                                   // arrow keeps this = farmer
            this.addCrop(crop);
            console.log("addLater (arrow kept this):", this.crops.join(", "));
        }, 0);
    },
};

farmer.addCrop("Wheat");
const looseAdd = farmer.addCrop;                         // the method is now cut off from farmer
try {
    looseAdd("Gram");                                      // plain call -> this is undefined (M9)
} catch (err) {
    console.log("lost this ->", err.message);
}
const boundAdd = farmer.addCrop.bind(farmer);            // fix 1: bind
boundAdd("Mustard");
console.log("after bind:", farmer.crops.join(", "));
farmer.addLater("Gram");                                 // fix 2: arrow function (prints after timers)

// ---------- F. Higher-order functions ----------
console.log("\n--- F. higher-order functions ---");

const withLog = (fn) => (...args) => {                   // takes a function, returns a new function
    const result = fn(...args);
    console.log(`  ${fn.name}(${args.join(", ")}) ->`, result);
    return result;
};
const loggedGst = withLog(addGst);
loggedGst(26600);                                        // urea bag ₹266

const pipe = (...fns) => (input) => {
    let value = input;
    for (const f of fns) value = f(value);
    return value;
};
const fertilizerBill = pipe(rupeesToPaise, (p) => addGst(p), formatINR);
console.log("pipe '₹ 1,350' -> rupees to paise -> GST -> format:", fertilizerBill("₹ 1,350"));

// M8: pass the function, don't call it
const pay = () => "paid";
const handlers = [];
handlers.push(pay);          // correct: the function itself
handlers.push(pay());        // wrong: the RESULT "paid" (a string, not a function)
console.log("M8 ->", typeof handlers[0], "vs", typeof handlers[1]);

// ---------- G. debounce: scheme search ----------
console.log("\n--- G. debounce (printed later) ---");

const schemes = ["PM-KISAN", "PM Fasal Bima Yojana", "Livestock Bima", "Kisan Credit Card", "Soil Health Card"];

function filterSchemes(list, query) {
    const q = query.trim().toLowerCase();
    if (q === "") return list;
    return list.filter((name) => name.toLowerCase().includes(q));
}

function debounce(fn, ms = 300) {
    let timerId = null;                                    // closure: remembered between calls
    return (...args) => {
        clearTimeout(timerId);                               // cancel the previous wait
        timerId = setTimeout(() => fn(...args), ms);         // start a new wait
    };
}

let searchRuns = 0;
const runSearch = (query) => {
    searchRuns++;
    console.log(`search #${searchRuns} for "${query}":`, filterSchemes(schemes, query));
};
const debouncedSearch = debounce(runSearch, 300);

// the farmer types "bima" one letter every 100 ms
["b", "bi", "bim", "bima"].forEach((text, index) => {
    setTimeout(() => debouncedSearch(text), index * 100);
});
setTimeout(() => console.log(`typed 4 times, search ran ${searchRuns} time(s)`), 900);