const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('mute')
        .setDescription('Tạm thời tắt quyền nói của một thành viên (Timeout).')
        .addUserOption(opt => opt.setName('user').setDescription('Người cần mute').setRequired(true))
        .addIntegerOption(opt => opt.setName('duration').setDescription('Thời gian (phút)').setRequired(true))
        .addStringOption(opt => opt.setName('reason').setDescription('Lý do'))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async executeInteraction(interaction) {
        const user = interaction.options.getUser('user');
        const duration = interaction.options.getInteger('duration');
        const reason = interaction.options.getString('reason') || 'Không có lý do';
        const member = await interaction.guild.members.fetch(user.id);

        if (!member.moderatable) return interaction.editReply('❌ Tôi không có quyền mute người này!');

        await member.timeout(duration * 60 * 1000, reason);

        const embed = createPremiumEmbed('🔇 Xử Phạt: Mute', `Đã tắt quyền nói của **${user.tag}**.`)
            .addFields(
                { name: '🕒 Thời gian', value: `\`${duration} phút\``, inline: true },
                { name: '📝 Lý do', value: reason, inline: true },
                { name: '🛡️ Người thực hiện', value: interaction.user.tag }
            );

        await interaction.editReply({ embeds: [embed] });
    }
};
