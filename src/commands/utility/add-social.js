const { PermissionFlagsBits, SlashCommandBuilder } = require('discord.js');
const SocialChannel = require('../../database/models/SocialChannel');

module.exports = {
    name: 'add-social',
    description: 'Add a social media channel to monitor for new content.',
    permissions: [PermissionFlagsBits.Administrator],
    
    data: new SlashCommandBuilder()
        .setName('add-social')
        .setDescription('Add a social media channel to monitor for new content.')
        .addStringOption(option => 
            option.setName('platform')
                .setDescription('The platform (youtube, tiktok, twitch)')
                .setRequired(true)
                .addChoices(
                    { name: 'YouTube', value: 'youtube' },
                    { name: 'TikTok', value: 'tiktok' },
                    { name: 'Twitch', value: 'twitch' }
                ))
        .addStringOption(option => 
            option.setName('id')
                .setDescription('The platform-specific ID (e.g. YouTube Channel ID)')
                .setRequired(true))
        .addChannelOption(option => 
            option.setName('discord_channel')
                .setDescription('The Discord channel for alerts')
                .setRequired(true)),

    async execute(message, args, client) {
        // Implementation for prefix if needed
        message.reply('Please use the slash command `/add-social` for this.');
    },

    async executeInteraction(interaction, client) {
        const platform = interaction.options.getString('platform');
        const platformId = interaction.options.getString('id');
        const discordChannel = interaction.options.getChannel('discord_channel');

        await SocialChannel.create({
            guildId: interaction.guild.id,
            channelId: discordChannel.id,
            platform,
            platformId,
        });

        await interaction.reply({ content: `✅ Successfully added **${platform}** channel **${platformId}** to monitor in ${discordChannel}!`, ephemeral: true });
    }
};
