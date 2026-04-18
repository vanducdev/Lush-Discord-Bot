const { Events, ActivityType } = require('discord.js');
const logger = require('../utils/logger');
const { checkYouTube } = require('../modules/social/youtubeMonitor');

module.exports = {
    name: Events.ClientReady,
    once: true,
    execute(client) {
        logger.info(`Ready! Logged in as ${client.user.tag}`);
        
        client.user.setActivity({
            name: `${client.config.bot.prefix}help | Trần Minh Triết`,
            type: ActivityType.Watching,
        });

        // Initialize Downloader Handler
        require('../handlers/downloaderHandler')(client);

        // Start Social Monitors (Check every 5 minutes)
        setInterval(() => {
            checkYouTube(client);
        }, 5 * 60 * 1000);
        
        // Initial check
        checkYouTube(client);
    },
};
