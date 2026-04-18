const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits, SlashCommandBuilder } = require('discord.js');
const config = require('../../config/config');

module.exports = {
    name: 'setup-tickets',
    description: 'Setup the ticket system in the current channel.',
    permissions: [PermissionFlagsBits.Administrator],
    
    data: new SlashCommandBuilder()
        .setName('setup-tickets')
        .setDescription('Setup the ticket system in the current channel.')
        .addChannelOption(option => 
            option.setName('channel')
                .setDescription('The channel to send the ticket message to')
                .setRequired(true)),

    async execute(message, args, client) {
        const channel = message.mentions.channels.first() || message.channel;

        const embed = new EmbedBuilder()
            .setColor(config.colors.primary)
            .setTitle('Support Ticket')
            .setDescription('Need help? Click the button below to open a support ticket.\nOur staff will get back to you as soon as possible.')
            .setFooter({ text: config.footer });

        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('create_ticket')
                    .setLabel('Create Ticket')
                    .setEmoji('🎫')
                    .setStyle(ButtonStyle.Primary),
            );

        await channel.send({ embeds: [embed], components: [row] });
        message.reply(`✅ Ticket system setup in ${channel}!`);
    },

    async executeInteraction(interaction, client) {
        const channel = interaction.options.getChannel('channel');

        const embed = new EmbedBuilder()
            .setColor(config.colors.primary)
            .setTitle('Support Ticket')
            .setDescription('Need help? Click the button below to open a support ticket.\nOur staff will get back to you as soon as possible.')
            .setFooter({ text: config.footer });

        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('create_ticket')
                    .setLabel('Create Ticket')
                    .setEmoji('🎫')
                    .setStyle(ButtonStyle.Primary),
            );

        await channel.send({ embeds: [embed], components: [row] });
        await interaction.reply({ content: `✅ Ticket system setup in ${channel}!`, ephemeral: true });
    }
};
