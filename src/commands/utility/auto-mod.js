const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const Guild = require('../../database/models/Guild');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('auto-mod')
        .setDescription('Cấu hình các tính năng tự động kiểm soát nội dung.')
        .addStringOption(opt => 
            opt.setName('feature')
                .setDescription('Tính năng cần bật/tắt')
                .setRequired(true)
                .addChoices(
                    { name: 'Chống Spam (Anti-Spam)', value: 'antiSpam' },
                    { name: 'Chống Link (Anti-Link)', value: 'antiLink' }
                ))
        .addBooleanOption(opt => opt.setName('enabled').setDescription('Bật hoặc Tắt').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async executeInteraction(interaction) {
        const feature = interaction.options.getString('feature');
        const enabled = interaction.options.getBoolean('enabled');

        let guildData = await Guild.findOne({ guildId: interaction.guild.id });
        if (!guildData) {
            guildData = await Guild.create({ guildId: interaction.guild.id });
        }

        guildData.moderation[feature] = enabled;
        await guildData.save();

        const embed = createPremiumEmbed('🤖 Cấu Hình Auto-Mod', `Đã cập nhật tính năng thành công.`)
            .addFields(
                { name: '✨ Tính năng', value: feature === 'antiSpam' ? 'Chống Spam' : 'Chống Link', inline: true },
                { name: '📊 Trạng thái', value: enabled ? '✅ Bật' : '❌ Tắt', inline: true }
            );

        await interaction.editReply({ embeds: [embed] });
    }
};
