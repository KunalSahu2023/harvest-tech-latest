// crops.js - crop data + helpers (moved here from chapter 4). Loaded with a dynamic import in ch05.
export const crops = [
    { id: 1, name: "Wheat",     season: "RABI",   sowMonths: [10, 11] },
    { id: 2, name: "Mustard",   season: "RABI",   sowMonths: [10] },
    { id: 3, name: "Gram",      season: "RABI",   sowMonths: [10, 11] },
    { id: 4, name: "Rice",      season: "KHARIF", sowMonths: [6, 7] },
    { id: 5, name: "Soybean",   season: "KHARIF", sowMonths: [6, 7] },
    { id: 6, name: "Bajra",     season: "KHARIF", sowMonths: [7] },
    { id: 7, name: "Groundnut", season: "KHARIF", sowMonths: [6] },
    { id: 8, name: "Moong",     season: "ZAID",   sowMonths: [3] },
];

export function cropsSownIn(month) {
    return crops.filter((c) => c.sowMonths.includes(month)).map((c) => c.name);
}