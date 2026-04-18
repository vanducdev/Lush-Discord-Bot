const mongoose = require('mongoose');

const SocialChannelSchema = new mongoose.Schema({
    guildId: { type: String, required: true },
    channelId: { type: String, required: true }, // Discord Channel for alerts
    platform: { type: String, enum: ['youtube', 'twitch', 'tiktok'], required: true },
    platformId: { type: String, required: true }, // YT Channel ID, Twitch ID, etc.
    lastPostId: { type: String, default: null },
    message: { type: String, default: 'Hey everyone! **{name}** just posted a new video! {link}' },
});

module.exports = mongoose.model('SocialChannel', SocialChannelSchema);
