const mongoose = require('mongoose');
const DrugPurchase = require('./src/models/DrugPurchase');

mongoose.connect('mongodb://localhost:27017/drug-supply-chain').then(async () => {
  const record = await DrugPurchase.findOne({drugId: 1775474586, buyerId: new mongoose.Types.ObjectId('69a6e210ca2093ff137b2ad9')});
  if (record) {
    console.log('✅ FOUND - quantityPurchased:', record.quantityPurchased);
  } else {
    console.log('❌ NOT FOUND');
  }
  process.exit(0);
}).catch(e => {
  console.log('Error:', e.message);
  process.exit(1);
});
