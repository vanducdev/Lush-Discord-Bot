const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unmute')
        .setDescription('Gỡ bỏ trạng thái mute (timeout) cho thành viên.')
        .addUserOption(opt => opt.setName('user').setDescription('Người cần unmute').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async executeInteraction(interaction) {
        const user = interaction.options.getUser('user');
        const member = await interaction.guild.members.fetch(user.id);

        if (!member.isCommunicationDisabled()) return interaction.editReply('❌ Người này hiện không bị mute!');

        await member.timeout(null);

        const embed = createPremiumEmbed('🔊 Gỡ Xử Phạt: Unmute', `Đã cho phép **${user.tag}** nói chuyện trở lại.`)
            .addFields({ name: '🛡️ Người thực hiện', value: interaction.user.tag });

        await interaction.editReply({ embeds: [embed] });
    }
};
