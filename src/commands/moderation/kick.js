const { EmbedBuilder, PermissionFlagsBits, SlashCommandBuilder } = require('discord.js');
const config = require('../../config/config');

module.exports = {
    name: 'kick',
    description: 'Kick a member from the server.',
    aliases: ['k'],
    usage: '<@user> [reason]',
    permissions: [PermissionFlagsBits.KickMembers],
    cooldown: 5,
    
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Kick a member from the server.')
        .addUserOption(option => 
            option.setName('target')
                .setDescription('The member to kick')
                .setRequired(true))
        .addStringOption(option => 
            option.setName('reason')
                .setDescription('The reason for the kick')),

    async execute(message, args, client) {
        const target = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
        const reason = args.slice(1).join(' ') || 'No reason provided';

        if (!target) return message.reply('Please mention a valid member to kick.');
        if (!target.kickable) return message.reply('I cannot kick this member.');
        if (target.id === message.author.id) return message.reply('You cannot kick yourself!');

        await target.kick(reason);

        const embed = new EmbedBuilder()
            .setColor(config.colors.warning)
            .setTitle('Member Kicked')
            .addFields(
                { name: 'Target', value: `${target.user.tag} (${target.id})`, inline: true },
                { name: 'Moderator', value: `${message.author.tag}`, inline: true },
                { name: 'Reason', value: reason }
            )
            .setTimestamp()
            .setFooter({ text: config.footer });

        message.reply({ embeds: [embed] });
    },

    async executeInteraction(interaction, client) {
        const target = interaction.options.getMember('target');
        const reason = interaction.options.getString('reason') || 'No reason provided';

        if (!target.kickable) return interaction.reply({ content: 'I cannot kick this member.', ephemeral: true });

        await target.kick(reason);

        const embed = new EmbedBuilder()
            .setColor(config.colors.warning)
            .setTitle('Member Kicked')
            .addFields(
                { name: 'Target', value: `${target.user.tag} (${target.id})`, inline: true },
                { name: 'Moderator', value: `${interaction.user.tag}`, inline: true },
                { name: 'Reason', value: reason }
            )
            .setTimestamp()
            .setFooter({ text: config.footer });

        await interaction.reply({ embeds: [embed] });
    }
};
