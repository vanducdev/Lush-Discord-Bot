const { SlashCommandBuilder } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('youtube')
        .setDescription('Tải âm thanh/video từ YouTube.')
        .addStringOption(opt => opt.setName('url').setDescription('Link YouTube').setRequired(true)),

    async executeInteraction(interaction) {
        const downloadCmd = interaction.client.slashCommands.get('download');
        if (downloadCmd) {
            return await downloadCmd.executeInteraction(interaction);
        }
        await interaction.editReply('❌ Hệ thống tải đang bảo trì.');
    }
};
