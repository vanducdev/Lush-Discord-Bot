const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('slowmode')
        .setDescription('Thiết lập chế độ chậm cho kênh.')
        .addIntegerOption(opt => 
            opt.setName('seconds')
                .setDescription('Số giây giãn cách (0 để tắt)')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    async executeInteraction(interaction) {
        const seconds = interaction.options.getInteger('seconds');
        
        await interaction.channel.setRateLimitPerUser(seconds);
        
        const embed = createPremiumEmbed('⏲️ Chế Độ Chậm', seconds === 0 ? 'Đã tắt chế độ chậm.' : `Đã thiết lập giãn cách **${seconds}** giây cho kênh này.`)
            .addFields({ name: '🛡️ Người thực hiện', value: interaction.user.tag });

        await interaction.editReply({ embeds: [embed] });
    }
};
