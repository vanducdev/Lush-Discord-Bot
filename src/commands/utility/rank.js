const { SlashCommandBuilder, AttachmentBuilder } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');
const { generateRankCard } = require('../../utils/canvasHelper');
const User = require('../../database/models/User');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('rank')
        .setDescription('Xem thẻ rank kinh nghiệm của bạn.'),

    async executeInteraction(interaction, client) {
        const user = await User.findOne({ userId: interaction.user.id, guildId: interaction.guild.id });
        
        if (!user) {
            return interaction.editReply({ content: '❌ Bạn chưa có dữ liệu kinh nghiệm trên máy chủ này.' });
        }

        const xpNeeded = user.level * user.level * 100;
        const rankData = {
            username: interaction.user.username,
            avatar: interaction.user.displayAvatarURL({ extension: 'png' }),
            level: user.level,
            xp: user.xp,
            xpNeeded: xpNeeded,
            rank: 1 // TODO: Implement actual leaderboard rank
        };

        const buffer = await generateRankCard(rankData);
        const attachment = new AttachmentBuilder(buffer, { name: 'rank.png' });

        await interaction.editReply({ files: [attachment] });
    }
};
