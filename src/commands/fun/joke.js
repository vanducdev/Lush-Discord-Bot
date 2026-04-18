const { EmbedBuilder, SlashCommandBuilder } = require('discord.js');
const axios = require('axios');
const config = require('../../config/config');

module.exports = {
    name: 'joke',
    description: 'Get a random joke.',
    cooldown: 5,
    
    data: new SlashCommandBuilder()
        .setName('joke')
        .setDescription('Get a random joke.'),

    async execute(message, args, client) {
        try {
            const response = await axios.get('https://v2.jokeapi.dev/joke/Any?safe-mode');
            const data = response.data;

            let jokeText = '';
            if (data.type === 'single') {
                jokeText = data.joke;
            } else {
                jokeText = `**${data.setup}**\n\n${data.delivery}`;
            }

            const embed = new EmbedBuilder()
                .setColor(config.colors.primary)
                .setTitle('Random Joke')
                .setDescription(jokeText)
                .setFooter({ text: config.footer });

            message.reply({ embeds: [embed] });
        } catch (error) {
            client.logger.error('Joke Command Error:', error);
            message.reply('❌ Could not fetch a joke at the moment.');
        }
    },

    async executeInteraction(interaction, client) {
        try {
            const response = await axios.get('https://v2.jokeapi.dev/joke/Any?safe-mode');
            const data = response.data;

            let jokeText = '';
            if (data.type === 'single') {
                jokeText = data.joke;
            } else {
                jokeText = `**${data.setup}**\n\n${data.delivery}`;
            }

            const embed = new EmbedBuilder()
                .setColor(config.colors.primary)
                .setTitle('Random Joke')
                .setDescription(jokeText)
                .setFooter({ text: config.footer });

            await interaction.reply({ embeds: [embed] });
        } catch (error) {
            client.logger.error('Joke Interaction Error:', error);
            await interaction.reply({ content: '❌ Could not fetch a joke at the moment.', ephemeral: true });
        }
    }
};
