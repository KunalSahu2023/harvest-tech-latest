// Chapter 6: event loop, promises, async/await, cancel, timeout, retry
import { getWeather } from "./weather.js";
import { getMandiPrice, makeFlakyServer, wait } from "./fake-mandi.js";
import { formatINR } from "./money.js";

const JHANSI = { lat: 25.45, lon: 78.57 };
const ms = (start) => `${Math.round((performance.now() - start) / 100) * 100} ms`;   // rounded to 100 ms

// ---------- A. The event loop: who runs first? ----------
console.log("\n--- A. event loop order ---");
await new Promise((done) => {
    console.log("1 sync");
    setTimeout(() => { console.log("4 timeout (task queue)"); done(); }, 0);
    Promise.resolve().then(() => console.log("3 promise (microtask)"));
    console.log("2 sync");
});
// This is why the setTimeout lines printed LAST in chapter 3.

// ---------- B. An async function always returns a Promise (M17) ----------
console.log("\n--- B. promises and await ---");
const forgotAwait = getMandiPrice("Wheat");                 // M17: no await
console.log("without await:", forgotAwait, "| is a Promise?", forgotAwait instanceof Promise);
const wheat = await forgotAwait;                            // now wait for it
console.log("with await:", wheat.crop, "₹" + wheat.pricePerQuintal + "/qtl");

getMandiPrice("Mustard")                                     // the same thing with .then/.catch
    .then((p) => console.log("then:", p.crop, p.pricePerQuintal))
    .catch((err) => console.log("catch:", err.message));
await wait(350);

try {
    await getMandiPrice("Apple");                              // rejects -> jumps to catch
} catch (err) {
    console.log("try/catch:", err.message);
} finally {
    console.log("finally: runs either way (hide the loading spinner here)");
}

// ---------- C. Real weather over the network ----------
console.log("\n--- C. real weather (Open-Meteo) ---");
try {
    const w = await getWeather(JHANSI.lat, JHANSI.lon, { signal: AbortSignal.timeout(5000) });  // 5 s timeout
    console.log(`Jhansi now: ${w.tempC}°C, ${w.summary}, humidity ${w.humidity}%, wind ${w.windKph} km/h (at ${w.time})`);
} catch (err) {
    console.log("weather failed:", err.name, "-", err.message, "(offline?)");
}

// M18: fetch does not throw on 404 - check res.ok yourself
const bad = await fetch("https://api.open-meteo.com/v1/forecastXYZ").catch((err) => ({ ok: false, status: err.message }));
console.log("M18 -> bad URL: fetch did not throw, res.ok =", bad.ok, "| status =", bad.status);

// ---------- D. Sequential vs parallel (M19) ----------
console.log("\n--- D. one by one vs Promise.all ---");
const crops = ["Wheat", "Mustard", "Gram"];

let start = performance.now();
const oneByOne = [];
for (const crop of crops) oneByOne.push(await getMandiPrice(crop));    // waits 300 ms, 3 times
console.log("for + await  :", oneByOne.length, "prices in", ms(start));

start = performance.now();
const together = await Promise.all(crops.map((crop) => getMandiPrice(crop)));  // all 3 at once
console.log("Promise.all  :", together.length, "prices in", ms(start));
console.log("8 qtl each   :", together.map((p) => `${p.crop} ${formatINR(8 * p.pricePerQuintal * 100)}`).join(" | "));

// ---------- E. allSettled: dashboard widgets fail on their own ----------
console.log("\n--- E. Promise.all vs allSettled ---");
const widgets = ["Wheat", "Apple", "Gram"];                  // "Apple" has no price -> rejects
try {
    await Promise.all(widgets.map((c) => getMandiPrice(c, { delayMs: 50 })));
} catch (err) {
    console.log("Promise.all  : whole dashboard failed ->", err.message);
}
const settled = await Promise.allSettled(widgets.map((c) => getMandiPrice(c, { delayMs: 50 })));
for (const r of settled) {
    console.log("allSettled   :", r.status === "fulfilled" ? `${r.value.crop} ₹${r.value.pricePerQuintal}` : `error card -> ${r.reason.message}`);
}

// ---------- F. Cancel and timeout ----------
console.log("\n--- F. AbortController and timeouts ---");
const ctrl = new AbortController();
const slow = getMandiPrice("Groundnut", { delayMs: 2000, signal: ctrl.signal });
setTimeout(() => ctrl.abort(new Error("farmer left the page")), 100);   // cancel after 100 ms
try {
    await slow;
} catch (err) {
    console.log("cancelled    :", err.message);
}

try {
    await getMandiPrice("Groundnut", { delayMs: 2000, signal: AbortSignal.timeout(200) });   // give up after 200 ms
} catch (err) {
    console.log("timeout      :", err.name);
}

const winner = await Promise.race([
    getMandiPrice("Gram", { delayMs: 400 }),
    wait(150).then(() => "cached price shown first"),
]);
console.log("race         :", winner);

// ---------- G. Retry with backoff (only for GET!) ----------
console.log("\n--- G. retry with exponential backoff ---");
async function retry(fn, tries = 3, delay = 100) {
    try {
        return await fn();
    } catch (err) {
        if (tries <= 1) throw err;
        console.log(`  failed (${err.message}), retrying in ${delay} ms`);
        await wait(delay);
        return retry(fn, tries - 1, delay * 2);                  // 100 ms, then 200 ms ...
    }
}
const flaky = makeFlakyServer(2);                            // fails twice, then works
const price = await retry(() => flaky("Wheat"));
console.log("retry worked :", price.crop, "₹" + price.pricePerQuintal);

const veryFlaky = makeFlakyServer(5);
try {
    await retry(() => veryFlaky("Wheat"), 3);
} catch (err) {
    console.log("gave up after 3 tries:", err.message);
}
// CAREFUL (M21): never auto-retry a POST that creates or pays something - it could happen twice.

// ---------- H. M20: a promise function must not throw synchronously ----------
console.log("\n--- H. M20 sync throw vs rejection ---");
function badSave(amount) {
    if (amount <= 0) throw new Error("amount must be positive");    // thrown BEFORE any promise exists
    return wait(10).then(() => "saved");
}
async function goodSave(amount) {
    if (amount <= 0) throw new Error("amount must be positive");    // inside async -> becomes a rejection
    await wait(10);
    return "saved";
}
try {
    badSave(0).catch(() => console.log("never printed - .catch() was never reached"));
} catch (err) {
    console.log("badSave  -> escaped .catch(), needed try/catch:", err.message);
}
await goodSave(0).catch((err) => console.log("goodSave -> .catch() got it:", err.message));