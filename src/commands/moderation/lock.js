const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('lock')
        .setDescription('Khóa kênh hiện tại (ngăn người dùng gửi tin nhắn).')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    async executeInteraction(interaction) {
        await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
            SendMessages: false
        });
        
        const embed = createPremiumEmbed('🔒 Khóa Kênh', 'Kênh này hiện đã bị khóa. Chỉ quản trị viên mới có thể gửi tin nhắn.')
            .addFields({ name: '🛡️ Người thực hiện', value: interaction.user.tag });

        await interaction.editReply({ embeds: [embed] });
    }
};
