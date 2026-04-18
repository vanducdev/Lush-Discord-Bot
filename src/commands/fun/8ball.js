const { SlashCommandBuilder } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('8ball')
        .setDescription('Hỏi Bot một câu hỏi Có/Không.')
        .addStringOption(opt => opt.setName('question').setDescription('Câu hỏi của bạn').setRequired(true)),

    async executeInteraction(interaction) {
        const responses = [
            'Chắc chắn rồi!', 'Tất nhiên là có.', 'Không còn nghi ngờ gì nữa.',
            'Có lẽ vậy.', 'Cứ tin là thế đi.', 'Tôi thấy khá triển vọng.',
            'Hỏi lại sau nhé.', 'Giờ tôi không thể trả lời.', 'Tốt hơn là đừng biết.',
            'Đừng trông chờ vào nó.', 'Câu trả lời của tôi là Không.', 'Rất khó xảy ra.'
        ];

        const answer = responses[Math.floor(Math.random() * responses.length)];
        const question = interaction.options.getString('question');

        const embed = createPremiumEmbed('🔮 8-Ball Tiên Tri', `Bạn đã hỏi: *${question}*`)
            .addFields({ name: '🎱 Câu trả lời', value: `**${answer}**` });

        await interaction.editReply({ embeds: [embed] });
    }
};
