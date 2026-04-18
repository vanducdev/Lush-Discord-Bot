const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const Guild = require('../../database/models/Guild');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('auto-dame')
        .setDescription('Kích hoạt chế độ bảo vệ tối cao (Anti-Raid/Auto-Dame).')
        .addBooleanOption(opt => opt.setName('enabled').setDescription('Bật hoặc Tắt').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async executeInteraction(interaction) {
        const enabled = interaction.options.getBoolean('enabled');

        let guildData = await Guild.findOne({ guildId: interaction.guild.id });
        if (!guildData) {
            guildData = await Guild.create({ guildId: interaction.guild.id });
        }

        guildData.moderation.autoDame = enabled;
        await guildData.save();

        const embed = createPremiumEmbed('🛡️ Chế Độ Bảo Vệ Tối Cao', enabled ? '✅ Đã kích hoạt chế độ Auto-Dame. Bot sẽ tự động ngăn chặn các cuộc tấn công!' : '❌ Đã tắt chế độ Auto-Dame.')
            .addFields({ name: '⚠️ Lưu ý', value: 'Khi bật, các tài khoản mới hoặc nghi vấn sẽ bị kiểm soát chặt chẽ.' });

        await interaction.editReply({ embeds: [embed] });
    }
};
