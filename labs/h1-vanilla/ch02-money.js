const rupees = [1350.10, 266.20, 0.1, 0.2];
let floatTotal = 0;
for (const r of rupees) floatTotal+= r;
console.log("float total:", floatTotal)
console.log("0.1 + 0.2 =", 0.1 + 0.2);

function rupeesToPaise(text){
    if (typeof text !== "string") return null;
    const cleanedText = text.replaceAll("₹","").replaceAll("","").replaceAll(",","").trim();
    if (cleanedText === "") return null;
    const n = Number(cleanedText);
    if (Number.isNaN(n) || n<0) return null;
    return Math.round(n * 100);
}

function formatINR(paise){
    return new Intl.NumberFormat("en-IN",{ style: "currency", currency: "INR"}).format(paise / 100)
}

const entries = [
    {kind: "EXPENSE", note: "DAPS 4 bags", amountPaise: rupeesToPaise("5,400")},
    {kind: "EXPENSE", note: "petrol", amountPaise: rupeesToPaise("3,100.10")},
    {kind: "INCOME", note: "sold gram", amountPaise: rupeesToPaise("43,520"),
    buyer: { name:"Mandi Jhansi"}},
    {kind: "INCOME", note: "PM-KISAN", amountPaise: rupeesToPaise("2000"), qty: 0},
];

let incomePaise = 0;
let expensePaise = 0;

for(const entry of entries){
    if (entry.kind === "INCOME") incomePaise+= entry.amountPaise;
    else expensePaise+= entry.amountPaise;
}

const e = entries[3];
console.log("Income", formatINR(incomePaise));
console.log("Expense", formatINR(expensePaise));
console.log("Profit", formatINR(incomePaise - expensePaise));

console.log("qty with || :", e.qty || 1);
console.log("qty with ?? :", e.qty ?? 1);
console.log("buyer:", entries[0].buyer?.name ?? "-", "|", entries[2].buyer?.name ?? "-");

const copy = {...entries[2]};
copy.amountPaise = 0;
copy.buyer.name = "Changed";
console.log("Original amount:", entries[2].amountPaise, "| original buyer: ", entries[2].buyer.name);

entries[2].buyer.name = "Mandi Jhansi";
const deep = structuredClone(entries[2]);
deep.buyer.name = "Again";
console.log("original buyer after structuredClone:", entries[2].buyer.name);

const billNo = String(42).padStart(6, "0");
console.log(`Khata #${billNo} . ${entries.length} entries . ${"Kharif 2026".toUpperCase()}`);
console.log("rupeesToPaise tests:", rupeesToPaise("abc"), rupeesToPaise(""), rupeesToPaise("266"), rupeesToPaise("-5"));
