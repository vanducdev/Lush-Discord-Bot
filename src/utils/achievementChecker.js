const { EmbedBuilder } = require('discord.js');
const Achievement = require('../database/models/Achievement');
const config = require('../config/config');

const ALL_ACHIEVEMENTS = {
    'FRIENDLY': { name: 'Friendly', description: 'Send your first message!', icon: '👋' },
    'RICHER': { name: 'Richer', description: 'Reach 1,000 balance.', icon: '💰' },
    'LEVEL_10': { name: 'Expert', description: 'Reach Level 10.', icon: '⭐' },
};

async function checkAchievements(member, type, data) {
    try {
        let achievementData = await Achievement.findOne({ userId: member.id, guildId: member.guild.id });
        if (!achievementData) {
            achievementData = new Achievement({ userId: member.id, guildId: member.guild.id });
        }

        let awarded = [];

        if (type === 'message' && !achievementData.achievements.find(a => a.id === 'FRIENDLY')) {
            awarded.push('FRIENDLY');
        }

        if (type === 'economy' && data.balance >= 1000 && !achievementData.achievements.find(a => a.id === 'RICHER')) {
            awarded.push('RICHER');
        }

        if (type === 'level' && data.level >= 10 && !achievementData.achievements.find(a => a.id === 'LEVEL_10')) {
            awarded.push('LEVEL_10');
        }

        if (awarded.length > 0) {
            for (const id of awarded) {
                achievementData.achievements.push({ id });
                
                const ach = ALL_ACHIEVEMENTS[id];
                const embed = new EmbedBuilder()
                    .setColor(config.colors.success)
                    .setTitle('🏆 Achievement Unlocked!')
                    .setDescription(`**${ach.name}**: ${ach.description} ${ach.icon}`)
                    .setFooter({ text: config.footer });

                const channel = member.guild.channels.cache.find(c => c.name === 'bot-logs' || c.name === 'general') || member.user;
                await channel.send({ content: `Congratulations ${member}!`, embeds: [embed] }).catch(() => {});
            }
            await achievementData.save();
        }
    } catch (error) {
        console.error('Achievement Checker Error:', error);
    }
}

module.exports = { checkAchievements, ALL_ACHIEVEMENTS };
