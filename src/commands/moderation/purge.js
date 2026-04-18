const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('purge')
        .setDescription('Xóa tin nhắn hàng loạt trong kênh.')
        .addIntegerOption(opt => 
            opt.setName('amount')
                .setDescription('Số lượng tin nhắn cần xóa (1-100)')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(100))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

    async executeInteraction(interaction) {
        const amount = interaction.options.getInteger('amount');
        
        const deleted = await interaction.channel.bulkDelete(amount, true);
        
        const embed = createPremiumEmbed('🧹 Dọn Dẹp Kênh', `Đã dọn dẹp thành công **${deleted.size}** tin nhắn!`)
            .addFields({ name: '🛡️ Người thực hiện', value: interaction.user.tag });

        await interaction.editReply({ embeds: [embed] });
    }
};
