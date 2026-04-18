const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unlock')
        .setDescription('Mở khóa kênh hiện tại.')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    async executeInteraction(interaction) {
        await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
            SendMessages: null
        });
        
        const embed = createPremiumEmbed('🔓 Mở Khóa Kênh', 'Kênh này hiện đã được mở khóa. Mọi người có thể trò chuyện bình thường.')
            .addFields({ name: '🛡️ Người thực hiện', value: interaction.user.tag });

        await interaction.editReply({ embeds: [embed] });
    }
};
