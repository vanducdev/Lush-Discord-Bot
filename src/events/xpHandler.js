const { Events } = require('discord.js');
const User = require('../database/models/User');
const Guild = require('../database/models/Guild');
const logger = require('../utils/logger');
const { checkAchievements } = require('../utils/achievementChecker');

const cooldowns = new Set();

module.exports = {
    name: Events.MessageCreate,
    async execute(message, client) {
        if (message.author.bot || !message.guild) return;

        // XP Cooldown (1 XP per minute)
        if (cooldowns.has(message.author.id)) return;

        try {
            const guildData = await Guild.findOne({ guildId: message.guild.id });
            if (guildData && !guildData.levels.enabled) return;

            const xpToGive = Math.floor(Math.random() * 10) + 15; // 15-25 XP

            let userData = await User.findOne({ userId: message.author.id, guildId: message.guild.id });
            if (!userData) {
                userData = new User({ userId: message.author.id, guildId: message.guild.id });
            }

            userData.xp += xpToGive;
            
            const nextLevelXP = userData.level * userData.level * 100;
            
            if (userData.xp >= nextLevelXP) {
                userData.level += 1;
                message.reply(`🎉 Congratulations **${message.author.username}**, you reached **Level ${userData.level}**!`);
                await checkAchievements(message.member, 'level', { level: userData.level });
            }

            await userData.save();

            // Add to cooldown
            cooldowns.add(message.author.id);
            setTimeout(() => {
                cooldowns.delete(message.author.id);
            }, 60000);

        } catch (error) {
            logger.error('XP Handler Error:', error);
        }
    },
};
