const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('rps')
        .setDescription('Chơi Kéo-Búa-Bao với Bot.'),

    async executeInteraction(interaction) {
        const choices = [
            { name: 'Kéo', emoji: '✂️', value: 'scissors' },
            { name: 'Búa', emoji: '🪨', value: 'rock' },
            { name: 'Bao', emoji: '📄', value: 'paper' }
        ];

        const row = new ActionRowBuilder().addComponents(
            choices.map(c => new ButtonBuilder().setCustomId(c.value).setEmoji(c.emoji).setStyle(ButtonStyle.Primary))
        );

        const embed = createPremiumEmbed('🎮 Oẳn Tù Tì', 'Hãy chọn Kéo, Búa hoặc Bao bên dưới để tỉ thí với Lush Bot!')
            .setFooter({ text: 'Thời gian chờ: 30 giây' });

        const response = await interaction.editReply({ embeds: [embed], components: [row] });

        const collector = response.createMessageComponentCollector({
            componentType: ComponentType.Button,
            time: 30000
        });

        collector.on('collect', async (i) => {
            if (i.user.id !== interaction.user.id) return i.reply({ content: '❌ Đây không phải lượt của bạn!', ephemeral: true });

            const userChoice = i.customId;
            const botChoice = choices[Math.floor(Math.random() * choices.length)].value;

            let result = '';
            let color = '#FFFFFF';

            if (userChoice === botChoice) {
                result = 'Hòa rồi!';
            } else if (
                (userChoice === 'rock' && botChoice === 'scissors') ||
                (userChoice === 'paper' && botChoice === 'rock') ||
                (userChoice === 'scissors' && botChoice === 'paper')
            ) {
                result = 'Bạn Thắng!';
                color = '#57F287';
            } else {
                result = 'Bot Thắng!';
                color = '#ED4245';
            }

            const resultEmbed = createPremiumEmbed('🎮 Kết Quả Oẳn Tù Tì', `**Bạn chọn:** ${userChoice.toUpperCase()}\n**Bot chọn:** ${botChoice.toUpperCase()}\n\n🏆 **${result}**`, color);

            await i.update({ embeds: [resultEmbed], components: [] });
            collector.stop();
        });
    }
};
