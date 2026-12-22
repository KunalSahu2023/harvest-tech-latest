// M14 on purpose: a default import, but money.js only has named exports.
// The fix is: import { formatINR } from "./money.js";
import formatINR from "./money.js";

console.log(formatINR(100));