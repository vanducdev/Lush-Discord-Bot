const mongoose = require('mongoose');

const InventorySchema = new mongoose.Schema({
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    content: { type: String, required: true }, // The account, link, or data to deliver
    isSold: { type: Boolean, default: false },
    soldTo: { type: String, default: null }, // User ID
    soldAt: { type: Date, default: null },
    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Inventory', InventorySchema);
