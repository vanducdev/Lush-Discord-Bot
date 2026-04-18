const { SlashCommandBuilder } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('roll')
        .setDescription('Tung xúc xắc (1-100).')
        .addIntegerOption(opt => opt.setName('max').setDescription('Giá trị tối đa (Mặc định 100)').setMinValue(2)),

    async executeInteraction(interaction) {
        const max = interaction.options.getInteger('max') || 100;
        const result = Math.floor(Math.random() * max) + 1;

        const embed = createPremiumEmbed('🎲 Tung Xúc Xắc', `Bạn đã tung được con số...`)
            .addFields({ name: '🔢 Kết quả', value: `💎 **${result}** (trong khoảng 1-${max})` });

        await interaction.editReply({ embeds: [embed] });
    }
};
