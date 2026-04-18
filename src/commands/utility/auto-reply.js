const { PermissionFlagsBits, SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const AutoReply = require('../../database/models/AutoReply');
const config = require('../../config/config');

module.exports = {
    name: 'auto-reply',
    description: 'Manage auto-replies for this server.',
    permissions: [PermissionFlagsBits.ManageGuild],
    
    data: new SlashCommandBuilder()
        .setName('auto-reply')
        .setDescription('Manage auto-replies for this server.')
        .addSubcommand(sub => 
            sub.setName('add')
                .setDescription('Add a new auto-reply')
                .addStringOption(opt => opt.setName('trigger').setDescription('The message that triggers the reply').setRequired(true))
                .addStringOption(opt => opt.setName('response').setDescription('The message the bot should reply with').setRequired(true))
                .addBooleanOption(opt => opt.setName('wildcard').setDescription('Whether the trigger can be anywhere in the message')))
        .addSubcommand(sub => 
            sub.setName('remove')
                .setDescription('Remove an auto-reply')
                .addStringOption(opt => opt.setName('trigger').setDescription('The trigger to remove').setRequired(true)))
        .addSubcommand(sub => 
            sub.setName('list')
                .setDescription('List all auto-replies')),

    async executeInteraction(interaction, client) {
        const subcommand = interaction.options.getSubcommand();

        if (subcommand === 'add') {
            const trigger = interaction.options.getString('trigger');
            const response = interaction.options.getString('response');
            const isWildcard = interaction.options.getBoolean('wildcard') || false;

            await AutoReply.findOneAndUpdate(
                { guildId: interaction.guild.id, trigger },
                { response, isWildcard },
                { upsert: true }
            );

            await interaction.reply({ content: `✅ Auto-reply added for **"${trigger}"**!`, ephemeral: true });
        } 
        
        else if (subcommand === 'remove') {
            const trigger = interaction.options.getString('trigger');
            const deleted = await AutoReply.findOneAndDelete({ guildId: interaction.guild.id, trigger });

            if (deleted) {
                await interaction.reply({ content: `✅ Auto-reply for **"${trigger}"** removed.`, ephemeral: true });
            } else {
                await interaction.reply({ content: `❌ No auto-reply found for **"${trigger}"**.`, ephemeral: true });
            }
        }

        else if (subcommand === 'list') {
            const replies = await AutoReply.find({ guildId: interaction.guild.id });
            
            if (!replies.length) return interaction.reply({ content: 'No auto-replies configured.', ephemeral: true });

            const embed = new EmbedBuilder()
                .setColor(config.colors.primary)
                .setTitle('Auto-Replies')
                .setDescription(replies.map(r => `• **${r.trigger}** -> ${r.response} ${r.isWildcard ? '(Wildcard)' : ''}`).join('\n'))
                .setFooter({ text: config.footer });

            await interaction.reply({ embeds: [embed], ephemeral: true });
        }
    }
};
