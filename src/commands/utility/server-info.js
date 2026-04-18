const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');
const config = require('../../config/config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('server-info')
        .setDescription('Xem thông tin chi tiết về Server này.'),

    async executeInteraction(interaction) {
        const { guild } = interaction;
        
        const embed = createPremiumEmbed(`🏰 Thông Tin Server: ${guild.name}`, `Thông tin chi tiết về máy chủ hiện tại.`)
            .setThumbnail(guild.iconURL({ dynamic: true }))
            .addFields(
                { name: '🆔 ID', value: `\`${guild.id}\``, inline: true },
                { name: '👑 Chủ sở hữu', value: `<@${guild.ownerId}>`, inline: true },
                { name: '📅 Ngày tạo', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true },
                { name: '👥 Thành viên', value: `**${guild.memberCount.toLocaleString()}** người`, inline: true },
                { name: '💬 Kênh', value: `**${guild.channels.cache.size}** kênh`, inline: true },
                { name: '🎭 Vai trò (Roles)', value: `**${guild.roles.cache.size}** roles`, inline: true },
                { name: '⚡ Boost Level', value: `Level **${guild.premiumTier}** (${guild.premiumSubscriptionCount} boosts)`, inline: true }
            );

        await interaction.editReply({ embeds: [embed] });
    }
};
