const { EmbedBuilder, PermissionFlagsBits, SlashCommandBuilder } = require('discord.js');
const config = require('../../config/config');
const { getGif } = require('../../utils/tenor');

module.exports = {
    name: 'ban',
    description: 'Ban a member from the server.',
    aliases: ['b'],
    usage: '<@user> [reason]',
    permissions: [PermissionFlagsBits.BanMembers],
    cooldown: 5,
    
    // Slash command data
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Ban a member from the server.')
        .addUserOption(option => 
            option.setName('target')
                .setDescription('The member to ban')
                .setRequired(true))
        .addStringOption(option => 
            option.setName('reason')
                .setDescription('The reason for the ban')),

    // Prefix command execution
    async execute(message, args, client) {
        const target = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
        const reason = args.slice(1).join(' ') || 'No reason provided';

        if (!target) {
            return message.reply('Please mention a valid member to ban.');
        }

        if (!target.bannable) {
            return message.reply('I cannot ban this member. They might have a higher role than me.');
        }

        if (target.id === message.author.id) {
            return message.reply('You cannot ban yourself!');
        }

        await target.ban({ reason });

        const gifUrl = await getGif('anime ban');

        const embed = new EmbedBuilder()
            .setColor(config.colors.success)
            .setTitle('Member Banned')
            .addFields(
                { name: 'Target', value: `${target.user.tag} (${target.id})`, inline: true },
                { name: 'Moderator', value: `${message.author.tag}`, inline: true },
                { name: 'Reason', value: reason }
            )
            .setImage(gifUrl)
            .setTimestamp()
            .setFooter({ text: config.footer });

        message.reply({ embeds: [embed] });
        
        // Log to mod logs (to be implemented)
    },

    // Slash command execution
    async executeInteraction(interaction, client) {
        const target = interaction.options.getMember('target');
        const reason = interaction.options.getString('reason') || 'No reason provided';

        if (!target.bannable) {
            return interaction.reply({ content: 'I cannot ban this member.', ephemeral: true });
        }

        await target.ban({ reason });

        const gifUrl = await getGif('anime ban');

        const embed = new EmbedBuilder()
            .setColor(config.colors.success)
            .setTitle('Member Banned')
            .addFields(
                { name: 'Target', value: `${target.user.tag} (${target.id})`, inline: true },
                { name: 'Moderator', value: `${interaction.user.tag}`, inline: true },
                { name: 'Reason', value: reason }
            )
            .setImage(gifUrl)
            .setTimestamp()
            .setFooter({ text: config.footer });

        await interaction.reply({ embeds: [embed] });
    }
};
