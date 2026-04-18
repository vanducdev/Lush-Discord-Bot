const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    guildId: { type: String, required: true },
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    balance: { type: Number, default: 0 },
    bank: { type: Number, default: 0 },
    dailyLastClaimed: { type: Date, default: null },
    workLastPerformed: { type: Date, default: null },
    warnings: [{
        reason: String,
        moderatorId: String,
        timestamp: { type: Date, default: Date.now }
    }],
    inventory: [{
        itemId: String,
        count: { type: Number, default: 1 }
    }],
});

UserSchema.index({ userId: 1, guildId: 1 }, { unique: true });

module.exports = mongoose.model('User', UserSchema);
