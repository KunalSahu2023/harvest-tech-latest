// khata.js - the Kisan Khata as a class (chapter 5), same job as makeKhata() from chapter 3
import { rupeesToPaise, formatINR } from "./money.js";

export class Khata {
    #entries = [];        // private field: only code inside this class can read it
    #nextId = 1;
    static created = 0;   // static field: belongs to the class, shared by all khatas

    constructor(owner) {
        this.owner = owner; // public field
        Khata.created++;
    }

    add(kind, note, rupeesText) {
        const amountPaise = rupeesToPaise(rupeesText);
        if (amountPaise === null) return null;
        const entry = { id: this.#nextId++, kind, note, amountPaise };
        this.#entries.push(entry);
        return entry.id;
    }

    remove(id) {
        const before = this.#entries.length;
        this.#entries = this.#entries.filter((e) => e.id !== id);
        return this.#entries.length < before;
    }

    list() {
        return this.#entries.map((e) => ({ ...e }));   // copies, like chapter 3
    }

    get totals() {                                    // getter: read it like a property, khata.totals
        const income = this.#entries.filter((e) => e.kind === "INCOME").reduce((t, e) => t + e.amountPaise, 0);
        const expense = this.#entries.filter((e) => e.kind === "EXPENSE").reduce((t, e) => t + e.amountPaise, 0);
        return { income, expense, profit: income - expense };
    }

    describe() {
        return `${this.owner}: ${this.#entries.length} entries, profit ${formatINR(this.totals.profit)}`;
    }
}

// inheritance: a khata for one season. Use it sparingly (M16 - composition beats inheritance)
export class SeasonKhata extends Khata {
    constructor(owner, season) {
        super(owner);       // must run before using this
        this.season = season;
    }

    describe() {          // override, but reuse the parent's text with super
        return `[${this.season}] ${super.describe()}`;
    }
}