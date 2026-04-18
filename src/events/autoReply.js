const { Events } = require('discord.js');
const AutoReply = require('../database/models/AutoReply');

module.exports = {
    name: Events.MessageCreate,
    async execute(message, client) {
        if (message.author.bot || !message.guild) return;

        const replies = await AutoReply.find({ guildId: message.guild.id });
        if (!replies.length) return;

        const content = message.content.toLowerCase();

        for (const reply of replies) {
            if (reply.isWildcard) {
                if (content.includes(reply.trigger.toLowerCase())) {
                    return message.reply(reply.response);
                }
            } else {
                if (content === reply.trigger.toLowerCase()) {
                    return message.reply(reply.response);
                }
            }
        }
    },
};
