const mongoose = require('mongoose');

const GuildSchema = new mongoose.Schema({
    guildId: { type: String, required: true, unique: true },
    prefix: { type: String, default: '.' },
    logChannel: { type: String, default: null },
    welcomeChannel: { type: String, default: null },
    welcomeMessage: { type: String, default: 'Welcome {user} to {server}!' },
    welcomeEnabled: { type: Boolean, default: false },
    autoRole: { type: String, default: null },
    moderation: {
        antiSpam: { type: Boolean, default: false },
        antiLink: { type: Boolean, default: false },
        autoDame: { type: Boolean, default: false },
        badWords: { type: [String], default: [] },
    },
    levels: {
        enabled: { type: Boolean, default: true },
        xpRate: { type: Number, default: 1 },
    },
});

module.exports = mongoose.model('Guild', GuildSchema);
