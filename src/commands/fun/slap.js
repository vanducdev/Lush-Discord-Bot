const { SlashCommandBuilder } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');
const { getGif } = require('../../utils/tenor.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('slap')
        .setDescription('Tát một người (đùa thôi nhé!).')
        .addUserOption(opt => opt.setName('user').setDescription('Người bạn muốn tát').setRequired(true)),

    async executeInteraction(interaction) {
        const target = interaction.options.getUser('user');
        const gif = await getGif('anime slap');

        const embed = createPremiumEmbed('🖐️ Bốp!', `**${interaction.user.username}** đã tát **${target.username}** một cái trời giáng!`)
            .setImage(gif);

        await interaction.editReply({ embeds: [embed] });
    }
};
