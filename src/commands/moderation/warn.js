const { EmbedBuilder, PermissionFlagsBits, SlashCommandBuilder } = require('discord.js');
const User = require('../../database/models/User');
const config = require('../../config/config');

module.exports = {
    name: 'warn',
    description: 'Warn a member in the server.',
    usage: '<@user> [reason]',
    permissions: [PermissionFlagsBits.ManageMessages],
    
    data: new SlashCommandBuilder()
        .setName('warn')
        .setDescription('Warn a member in the server.')
        .addUserOption(option => 
            option.setName('target')
                .setDescription('The member to warn')
                .setRequired(true))
        .addStringOption(option => 
            option.setName('reason')
                .setDescription('The reason for the warning')),

    async execute(message, args, client) {
        const target = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
        const reason = args.slice(1).join(' ') || 'No reason provided';

        if (!target) return message.reply('Please mention a valid member.');
        if (target.user.bot) return message.reply('You cannot warn bots.');

        let userData = await User.findOne({ userId: target.id, guildId: message.guild.id });
        if (!userData) {
            userData = new User({ userId: target.id, guildId: message.guild.id });
        }

        userData.warnings.push({
            reason: reason,
            moderatorId: message.author.id,
            timestamp: new Date()
        });

        await userData.save();

        const embed = new EmbedBuilder()
            .setColor(config.colors.warning)
            .setTitle('Member Warned')
            .addFields(
                { name: 'Target', value: `${target.user.tag}`, inline: true },
                { name: 'Warnings', value: `${userData.warnings.length}`, inline: true },
                { name: 'Reason', value: reason }
            )
            .setTimestamp()
            .setFooter({ text: config.footer });

        message.reply({ embeds: [embed] });
    },

    async executeInteraction(interaction, client) {
        const target = interaction.options.getMember('target');
        const reason = interaction.options.getString('reason') || 'No reason provided';

        if (target.user.bot) return interaction.reply({ content: 'You cannot warn bots.', ephemeral: true });

        let userData = await User.findOne({ userId: target.id, guildId: interaction.guild.id });
        if (!userData) {
            userData = new User({ userId: target.id, guildId: interaction.guild.id });
        }

        userData.warnings.push({
            reason: reason,
            moderatorId: interaction.user.id,
            timestamp: new Date()
        });

        await userData.save();

        const embed = new EmbedBuilder()
            .setColor(config.colors.warning)
            .setTitle('Member Warned')
            .addFields(
                { name: 'Target', value: `${target.user.tag}`, inline: true },
                { name: 'Warnings', value: `${userData.warnings.length}`, inline: true },
                { name: 'Reason', value: reason }
            )
            .setTimestamp()
            .setFooter({ text: config.footer });

        await interaction.reply({ embeds: [embed] });
    }
};
