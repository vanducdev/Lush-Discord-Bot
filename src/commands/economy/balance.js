const { EmbedBuilder, SlashCommandBuilder } = require('discord.js');
const User = require('../../database/models/User');
const config = require('../../config/config');

module.exports = {
    name: 'balance',
    description: 'Check your balance or another user\'s balance.',
    aliases: ['bal', 'money'],
    usage: '[@user]',
    
    data: new SlashCommandBuilder()
        .setName('balance')
        .setDescription('Check your balance or another user\'s balance.')
        .addUserOption(option => 
            option.setName('target')
                .setDescription('The user to check')),

    async execute(message, args, client) {
        const target = message.mentions.users.first() || message.author;
        
        let userData = await User.findOne({ userId: target.id, guildId: message.guild.id });
        if (!userData) {
            userData = new User({ userId: target.id, guildId: message.guild.id });
        }

        const embed = new EmbedBuilder()
            .setColor(config.colors.primary)
            .setTitle(`${target.username}'s Balance`)
            .addFields(
                { name: 'Wallet', value: `🪙 ${userData.balance.toLocaleString()}`, inline: true },
                { name: 'Bank', value: `🏦 ${userData.bank.toLocaleString()}`, inline: true },
                { name: 'Total', value: `💰 ${(userData.balance + userData.bank).toLocaleString()}`, inline: true }
            )
            .setTimestamp()
            .setFooter({ text: config.footer });

        message.reply({ embeds: [embed] });
    },

    async executeInteraction(interaction, client) {
        const target = interaction.options.getUser('target') || interaction.user;
        
        let userData = await User.findOne({ userId: target.id, guildId: interaction.guild.id });
        if (!userData) {
            userData = new User({ userId: target.id, guildId: interaction.guild.id });
        }

        const embed = new EmbedBuilder()
            .setColor(config.colors.primary)
            .setTitle(`${target.username}'s Balance`)
            .addFields(
                { name: 'Wallet', value: `🪙 ${userData.balance.toLocaleString()}`, inline: true },
                { name: 'Bank', value: `🏦 ${userData.bank.toLocaleString()}`, inline: true },
                { name: 'Total', value: `💰 ${(userData.balance + userData.bank).toLocaleString()}`, inline: true }
            )
            .setTimestamp()
            .setFooter({ text: config.footer });

        await interaction.reply({ embeds: [embed] });
    }
};
