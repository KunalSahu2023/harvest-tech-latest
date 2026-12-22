// fake-mandi.js - pretends to be a slow mandi-price server, so we can practise async without an API key.
// The real data.gov.in mandi API comes later through the HarvestTech backend.
const PRICES = { Wheat: 2425, Mustard: 5650, Gram: 5440, Groundnut: 6380 };   // ₹ per quintal

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// resolves after `delayMs`; rejects for an unknown crop; can be cancelled with an AbortSignal
export function getMandiPrice(crop, { delayMs = 300, signal } = {}) {
    return new Promise((resolve, reject) => {
        if (signal?.aborted) return reject(signal.reason);
        const timer = setTimeout(() => {
            if (crop in PRICES) resolve({ crop, pricePerQuintal: PRICES[crop] });
            else reject(new Error(`No mandi price for ${crop}`));
        }, delayMs);
        signal?.addEventListener("abort", () => {          // cancelled -> stop the timer and reject
            clearTimeout(timer);
            reject(signal.reason);
        });
    });
}

// fails the first `failTimes` calls, then works - for practising retry
export function makeFlakyServer(failTimes) {
    let calls = 0;
    return async (crop) => {
        calls++;
        if (calls <= failTimes) throw new Error(`503 Service Unavailable (call ${calls})`);
        return getMandiPrice(crop, { delayMs: 50 });
    };
}