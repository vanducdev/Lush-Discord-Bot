const { SlashCommandBuilder } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');
const axios = require('axios');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('dog')
        .setDescription('Xem một tấm ảnh chó đáng yêu.'),

    async executeInteraction(interaction) {
        try {
            const res = await axios.get('https://dog.ceo/api/breeds/image/random');
            const url = res.data.message;

            const embed = createPremiumEmbed('🐶 Chó Đáng Yêu', 'Gâu gâu! Một chú chó dành cho bạn.')
                .setImage(url);

            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            await interaction.editReply('❌ Không thể tải ảnh chó lúc này.');
        }
    }
};
