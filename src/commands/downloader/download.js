const { EmbedBuilder, SlashCommandBuilder } = require('discord.js');
const { addJob } = require('../../modules/downloader/queue');
const config = require('../../config/config');

module.exports = {
    name: 'download',
    description: 'Download a video from YouTube, TikTok, Facebook, or Instagram.',
    aliases: ['dl', 'yt', 'tt'],
    usage: '<url>',
    cooldown: 10,
    
    data: new SlashCommandBuilder()
        .setName('download')
        .setDescription('Download a video from YouTube, TikTok, Facebook, or Instagram.')
        .addStringOption(option => 
            option.setName('url')
                .setDescription('The URL of the video')
                .setRequired(true)),

    async execute(message, args, client) {
        const url = args[0];
        if (!url) return message.reply('Please provide a valid URL.');

        await addJob({
            url,
            guildId: message.guild.id,
            channelId: message.channel.id,
            userId: message.author.id,
        });

        const embed = new EmbedBuilder()
            .setColor(config.colors.info)
            .setDescription('📥 Your download request has been added to the queue! Please wait a moment.')
            .setFooter({ text: config.footer });

        message.reply({ embeds: [embed] });
    },

    async executeInteraction(interaction, client) {
        await interaction.deferReply();
        const url = interaction.options.getString('url');

        await addJob({
            url,
            guildId: interaction.guild.id,
            channelId: interaction.channel.id,
            userId: interaction.user.id,
        });

        await interaction.editReply({ 
            content: `🚀 **Đang xử lý yêu cầu tải video của bạn...**\nVui lòng đợi giây lát, mình sẽ gửi hàng ngay khi xong!` 
        });
    }
};
