const { SlashCommandBuilder } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Kiểm tra độ trễ của Bot.'),

    async executeInteraction(interaction, client) {
        const embed = createPremiumEmbed('🏓 Pong!', `Độ trễ của hệ thống hiện tại.`)
            .addFields(
                { name: '🌐 API Latency', value: `\`${client.ws.ping}ms\``, inline: true },
                { name: '🤖 Bot Latency', value: `\`${Date.now() - interaction.createdTimestamp}ms\``, inline: true }
            );

        await interaction.editReply({ embeds: [embed] });
    }
};
