const gstrate = 0.05; // gst on fertilizers 5%
let totalPaise = 0;

function addPurchase(price){
    totalPaise+= price+price*gstrate;
    return totalPaise;
}

console.log(addPurchase(135000)); // DAP bag 1350
console.log(addPurchase(2660)); // Urea bag 266
console.table([{item: "DAP", paise: 141750}, {item: "Urea", paise: 27930}])