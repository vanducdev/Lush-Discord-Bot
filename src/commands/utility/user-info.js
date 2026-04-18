const { SlashCommandBuilder } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('user-info')
        .setDescription('Xem thông tin chi tiết về một người dùng.')
        .addUserOption(opt => opt.setName('user').setDescription('Người dùng cần xem')),

    async executeInteraction(interaction) {
        const user = interaction.options.getUser('user') || interaction.user;
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);
        
        const embed = createPremiumEmbed(`👤 Profile: ${user.username}`, `Thông tin về người dùng @${user.tag}`)
            .setThumbnail(user.displayAvatarURL({ dynamic: true }))
            .addFields(
                { name: '🆔 ID', value: `\`${user.id}\``, inline: true },
                { name: '📅 Tham gia Discord', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`, inline: true }
            );

        if (member) {
            embed.addFields(
                { name: '🏰 Gia nhập Server', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`, inline: true },
                { name: '🎭 Vai trò cao nhất', value: `${member.roles.highest}`, inline: true },
                { name: '⏳ Chế độ (Status)', value: `\`${member.presence?.status || 'offline'}\``, inline: true }
            );
        }

        await interaction.editReply({ embeds: [embed] });
    }
};
