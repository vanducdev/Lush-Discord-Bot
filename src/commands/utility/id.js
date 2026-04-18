const { SlashCommandBuilder } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('id')
        .setDescription('Lấy ID của một người dùng hoặc kênh.')
        .addUserOption(opt => opt.setName('user').setDescription('Người dùng'))
        .addChannelOption(opt => opt.setName('channel').setDescription('Kênh')),

    async executeInteraction(interaction) {
        const user = interaction.options.getUser('user');
        const channel = interaction.options.getChannel('channel');

        let targetName = 'Thông tin ID';
        let idValue = '';

        if (user) {
            targetName = `Người dùng: ${user.tag}`;
            idValue = user.id;
        } else if (channel) {
            targetName = `Kênh: ${channel.name}`;
            idValue = channel.id;
        } else {
            targetName = `Phòng hiện tại: ${interaction.channel.name}`;
            idValue = interaction.channel.id;
        }

        const embed = createPremiumEmbed('🔍 Tra Cứu ID', `Chi tiết ID của đối tượng yêu cầu.`)
            .addFields(
                { name: 'Đối tượng', value: targetName, inline: true },
                { name: '🆔 ID', value: `\`${idValue}\``, inline: true }
            );

        await interaction.editReply({ embeds: [embed] });
    }
};
