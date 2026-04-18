const { EmbedBuilder, SlashCommandBuilder } = require('discord.js');
const axios = require('axios');
const config = require('../../config/config');

module.exports = {
    name: 'meme',
    description: 'Get a random meme from Reddit.',
    cooldown: 5,
    
    data: new SlashCommandBuilder()
        .setName('meme')
        .setDescription('Get a random meme from Reddit.'),

    async execute(message, args, client) {
        try {
            const response = await axios.get('https://meme-api.com/gimme');
            const data = response.data;

            if (data.nsfw) return this.execute(message, args, client);

            const embed = new EmbedBuilder()
                .setColor(config.colors.primary)
                .setTitle(data.title)
                .setURL(data.postLink)
                .setImage(data.url)
                .setFooter({ text: `r/${data.subreddit} • 👍 ${data.ups} • ${config.footer}` });

            message.reply({ embeds: [embed] });
        } catch (error) {
            client.logger.error('Meme Command Error:', error);
            message.reply('❌ Could not fetch a meme at the moment.');
        }
    },

    async executeInteraction(interaction, client) {
        await interaction.deferReply();
        try {
            const response = await axios.get('https://meme-api.com/gimme');
            const data = response.data;

            if (data.nsfw) {
                // Try again once more internally or just return error
                return interaction.editReply('❌ The fetch returned an NSFW meme. Please try again.');
            }

            const embed = new EmbedBuilder()
                .setColor(config.colors.primary)
                .setTitle(data.title)
                .setURL(data.postLink)
                .setImage(data.url)
                .setFooter({ text: `r/${data.subreddit} • 👍 ${data.ups} • ${config.footer}` });

            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            client.logger.error('Meme Interaction Error:', error);
            await interaction.editReply('❌ Could not fetch a meme at the moment.');
        }
    }
};
