// app.js - runs in the BROWSER as an ES module (index.html loads it with type="module")
import { formatINR } from "./money.js";
import { Khata } from "./khata.js";

const khata = new Khata("Kunal");
khata.add("EXPENSE", "DAP 4 bags", "5,400");
khata.add("INCOME", "Sold gram", "₹ 43,520");

document.querySelector("#out").textContent =
    `${khata.describe()} · income ${formatINR(khata.totals.income)} · ${new Date().toLocaleString("en-IN")}`;
console.log("Hello from HarvestTech H1 - modules loaded in the browser");