const { SlashCommandBuilder } = require('discord.js');
const User = require('../../database/models/User');
const { createPremiumEmbed } = require('../../utils/embedHelper');
const config = require('../../config/config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('leaderboard')
        .setDescription('Xem bảng xếp hạng đại gia của Server.'),

    async executeInteraction(interaction) {
        const topUsers = await User.find({ guildId: interaction.guild.id })
            .sort({ balance: -1 })
            .limit(10);

        if (!topUsers.length) return interaction.editReply('❌ Chưa có dữ liệu bảng xếp hạng.');

        let leaderboardText = '';
        for (let i = 0; i < topUsers.length; i++) {
            const u = topUsers[i];
            const discordUser = await interaction.client.users.fetch(u.userId).catch(() => null);
            const name = discordUser ? discordUser.username : 'Ẩn danh';
            leaderboardText += `**#${i + 1}** | ${name} - \`${u.balance.toLocaleString()} ${config.shop.currencyName}\`\n`;
        }

        const embed = createPremiumEmbed('🏆 Bảng Xếp Hạng Đạt Gia', leaderboardText)
            .setThumbnail(interaction.guild.iconURL());

        await interaction.editReply({ embeds: [embed] });
    }
};
