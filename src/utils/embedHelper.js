const { EmbedBuilder } = require('discord.js');
const config = require('../config/config');

/**
 * Creates a standardized premium embed for the bot.
 */
function createPremiumEmbed(title, description, color = config.colors.primary) {
    return new EmbedBuilder()
        .setColor(color)
        .setTitle(title)
        .setDescription(description ? `>>> ${description}` : null)
        .setTimestamp()
        .setFooter({ text: config.footer });
}

module.exports = { createPremiumEmbed };
