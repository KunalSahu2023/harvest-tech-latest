const gstRate = 0.05; // gst on fertilizers 5%
let totalPaise = 0;

function addPurchase(pricePaise){
    totalPaise+= pricePaise + Math.round(pricePaise * gstRate)
    return totalPaise;
}

console.log(addPurchase(135000)); // DAP bag 1350
console.log(addPurchase(26600)); // Urea bag 266
console.table([{item: "DAP", paise: 141750}, {item: "Urea", paise: 27930}])