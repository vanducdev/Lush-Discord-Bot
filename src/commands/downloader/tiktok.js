const { SlashCommandBuilder } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('tiktok')
        .setDescription('Tải video TikTok không logo.')
        .addStringOption(opt => opt.setName('url').setDescription('Link video TikTok').setRequired(true)),

    async executeInteraction(interaction) {
        const url = interaction.options.getString('url');
        
        // This is a specialized redirect for the main download logic
        const downloadCmd = interaction.client.slashCommands.get('download');
        if (downloadCmd) {
            return await downloadCmd.executeInteraction(interaction);
        }
        
        await interaction.editReply('❌ Hệ thống tải đang bảo trì.');
    }
};
