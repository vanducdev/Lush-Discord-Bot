const { SlashCommandBuilder } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');
const axios = require('axios');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('cat')
        .setDescription('Xem một tấm ảnh mèo dễ thương.'),

    async executeInteraction(interaction) {
        try {
            const res = await axios.get('https://api.thecatapi.com/v1/images/search');
            const url = res.data[0].url;

            const embed = createPremiumEmbed('🐱 Mèo Dễ Thương', 'Meo meo! Một chú mèo dành cho bạn.')
                .setImage(url);

            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            await interaction.editReply('❌ Không thể tải ảnh mèo lúc này.');
        }
    }
};
