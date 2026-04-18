const { SlashCommandBuilder } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');
const { getGif } = require('../../utils/tenor.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('hug')
        .setDescription('Ôm một người bạn.')
        .addUserOption(opt => opt.setName('user').setDescription('Người bạn muốn ôm').setRequired(true)),

    async executeInteraction(interaction) {
        const target = interaction.options.getUser('user');
        const gif = await getGif('anime hug');

        const embed = createPremiumEmbed('🤗 Một Cái Ôm Ấm Áp', `**${interaction.user.username}** đã ôm **${target.username}**! Thật là tình cảm quá đi.`)
            .setImage(gif);

        await interaction.editReply({ embeds: [embed] });
    }
};
