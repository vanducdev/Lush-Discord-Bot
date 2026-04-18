const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true },
    category: { 
        type: String, 
        required: true,
        enum: [
            'Tools - Phần Mềm',
            'Tài Khoản Premium',
            'Tokens - Acc Free Fire',
            'Auto Dame - Unlock - Facebook',
            'Other'
        ]
    },
    active: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Product', ProductSchema);
