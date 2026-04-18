const mongoose = require('mongoose');

const AchievementSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    guildId: { type: String, required: true },
    achievements: [{
        id: String,
        awardedAt: { type: Date, default: Date.now }
    }],
});

AchievementSchema.index({ userId: 1, guildId: 1 }, { unique: true });

module.exports = mongoose.model('Achievement', AchievementSchema);
