const { EmbedBuilder } = require('discord.js');
const Guild = require('../database/models/Guild');
const config = require('../config/config');

async function logAction(guild, { action, target, moderator, reason, color }) {
    try {
        const guildData = await Guild.findOne({ guildId: guild.id });
        if (!guildData || !guildData.logChannel) return;

        const channel = guild.channels.cache.get(guildData.logChannel);
        if (!channel) return;

        const embed = new EmbedBuilder()
            .setColor(color || config.colors.info)
            .setTitle(`Mod Log: ${action}`)
            .addFields(
                { name: 'Target', value: `${target.user.tag} (${target.id})`, inline: true },
                { name: 'Moderator', value: `${moderator.tag} (${moderator.id})`, inline: true },
                { name: 'Reason', value: reason || 'No reason provided' }
            )
            .setTimestamp()
            .setFooter({ text: config.footer });

        await channel.send({ embeds: [embed] });
    } catch (error) {
        console.error('Error logging mod action:', error);
    }
}

module.exports = { logAction };
