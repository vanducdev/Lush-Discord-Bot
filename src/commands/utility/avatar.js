const { SlashCommandBuilder } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('avatar')
        .setDescription('Xem ảnh đại diện của một người dùng.')
        .addUserOption(opt => opt.setName('user').setDescription('Người dùng cần xem')),

    async executeInteraction(interaction) {
        const user = interaction.options.getUser('user') || interaction.user;
        const avatarUrl = user.displayAvatarURL({ dynamic: true, size: 1024 });

        const embed = createPremiumEmbed(`🖼️ Avatar: ${user.username}`, `Tải ảnh đại diện tại [đây](${avatarUrl})`)
            .setImage(avatarUrl);

        await interaction.editReply({ embeds: [embed] });
    }
};
