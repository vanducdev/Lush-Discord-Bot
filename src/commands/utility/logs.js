const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const Guild = require('../../database/models/Guild');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('logs')
        .setDescription('Thiết lập kênh nhật ký (audit logs) cho server.')
        .addChannelOption(opt => 
            opt.setName('channel')
                .setDescription('Kênh sẽ nhận nhật ký')
                .addChannelTypes(ChannelType.GuildText)
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async executeInteraction(interaction) {
        const channel = interaction.options.getChannel('channel');

        let guildData = await Guild.findOne({ guildId: interaction.guild.id });
        if (!guildData) {
            guildData = await Guild.create({ guildId: interaction.guild.id });
        }

        guildData.logChannel = channel.id;
        await guildData.save();

        const embed = createPremiumEmbed('📜 Nhật Ký Server', `Đã thiết lập kênh nhật ký thành công.`)
            .addFields({ name: '📍 Kênh nhật ký', value: `${channel}` });

        await interaction.editReply({ embeds: [embed] });
    }
};
