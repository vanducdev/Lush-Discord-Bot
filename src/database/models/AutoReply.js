const mongoose = require('mongoose');

const AutoReplySchema = new mongoose.Schema({
    guildId: { type: String, required: true },
    trigger: { type: String, required: true },
    response: { type: String, required: true },
    isWildcard: { type: Boolean, default: false },
});

module.exports = mongoose.model('AutoReply', AutoReplySchema);
