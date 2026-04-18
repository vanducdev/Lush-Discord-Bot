const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unban')
        .setDescription('Gỡ cấm cho một người dùng bằng ID.')
        .addStringOption(opt => opt.setName('userid').setDescription('ID người dùng cần gỡ cấm').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

    async executeInteraction(interaction) {
        const userId = interaction.options.getString('userid');
        
        try {
            await interaction.guild.bans.remove(userId);
            const embed = createPremiumEmbed('🔓 Gỡ Lệnh Cấm', `Đã gỡ cấm thành công cho người dùng có ID: \`${userId}\`.`)
                .addFields({ name: '🛡️ Người thực hiện', value: interaction.user.tag });
            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            await interaction.editReply('❌ Không tìm thấy lệnh cấm nào cho ID này hoặc ID không hợp lệ.');
        }
    }
};
