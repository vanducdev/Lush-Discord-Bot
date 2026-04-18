const { Events, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../config/config');

const usersMap = new Map();
const LIMIT = 5;
const TIME = 5000; // 5 seconds
const DIFF = 2000;

module.exports = {
    name: Events.MessageCreate,
    async execute(message, client) {
        if (message.author.bot || !message.guild || message.member.permissions.has(PermissionFlagsBits.ManageMessages)) return;

        if (usersMap.has(message.author.id)) {
            const userData = usersMap.get(message.author.id);
            const { lastMessage, timer } = userData;
            const difference = message.createdTimestamp - lastMessage.createdTimestamp;
            let msgCount = userData.msgCount;

            if (difference > DIFF) {
                clearTimeout(timer);
                userData.msgCount = 1;
                userData.lastMessage = message;
                userData.timer = setTimeout(() => {
                    usersMap.delete(message.author.id);
                }, TIME);
                usersMap.set(message.author.id, userData);
            } else {
                ++msgCount;
                if (parseInt(msgCount) === LIMIT) {
                    await message.channel.messages.fetch({ limit: LIMIT }).then(messages => {
                        const userMessages = messages.filter(m => m.author.id === message.author.id);
                        message.channel.bulkDelete(userMessages).catch(() => {});
                    });

                    const embed = new EmbedBuilder()
                        .setColor(config.colors.danger)
                        .setTitle('⚠️ Anti-Spam Warning')
                        .setDescription(`Stop spamming, ${message.author}! Your messages have been deleted.`)
                        .setFooter({ text: config.footer });

                    message.channel.send({ embeds: [embed] }).then(m => {
                        setTimeout(() => m.delete().catch(() => {}), 5000);
                    });
                } else {
                    userData.msgCount = msgCount;
                    usersMap.set(message.author.id, userData);
                }
            }
        } else {
            let fn = setTimeout(() => {
                usersMap.delete(message.author.id);
            }, TIME);
            usersMap.set(message.author.id, {
                msgCount: 1,
                lastMessage: message,
                timer: fn
            });
        }
    },
};
