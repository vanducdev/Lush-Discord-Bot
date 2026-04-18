const Parser = require('rss-parser');
const SocialChannel = require('../../database/models/SocialChannel');
const { EmbedBuilder } = require('discord.js');
const logger = require('../../utils/logger');
const config = require('../../config/config');

const parser = new Parser();

async function checkYouTube(client) {
    try {
        const channels = await SocialChannel.find({ platform: 'youtube' });

        for (const channel of channels) {
            const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channel.platformId}`;
            const feed = await parser.parseURL(feedUrl).catch(() => null);

            if (!feed || !feed.items.length) continue;

            const latestVideo = feed.items[0];
            if (channel.lastPostId === latestVideo.id) continue;

            // New video found!
            channel.lastPostId = latestVideo.id;
            await channel.save();

            const discordChannel = await client.channels.fetch(channel.channelId).catch(() => null);
            if (!discordChannel) continue;

            const messageText = channel.message
                .replace('{name}', feed.title)
                .replace('{link}', latestVideo.link);

            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle(latestVideo.title)
                .setURL(latestVideo.link)
                .setAuthor({ name: feed.title, iconURL: client.user.displayAvatarURL() })
                .setImage(`https://img.youtube.com/vi/${latestVideo.id.split(':')[2]}/maxresdefault.jpg`)
                .setTimestamp()
                .setFooter({ text: config.footer });

            await discordChannel.send({ content: messageText, embeds: [embed] });
        }
    } catch (error) {
        logger.error('YouTube Monitor Error:', error);
    }
}

module.exports = { checkYouTube };
