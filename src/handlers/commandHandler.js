const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');
const logger = require('../utils/logger');
const config = require('../config/config');

module.exports = (client) => {
    const commandsPath = path.join(__dirname, '../commands');
    const commandFolders = fs.readdirSync(commandsPath);

    const slashCommandsData = [];

    for (const folder of commandFolders) {
        const folderPath = path.join(commandsPath, folder);
        const commandFiles = fs.readdirSync(folderPath).filter(file => file.endsWith('.js'));

        for (const file of commandFiles) {
            const filePath = path.join(folderPath, file);
            const command = require(filePath);

            if ('prefix' in command || 'execute' in command) {
                // Load Prefix Command
                client.commands.set(command.name, command);
            }

            if ('data' in command && (command.execute || command.executeInteraction)) {
                // Load Slash Command
                client.slashCommands.set(command.data.name, command);
                slashCommandsData.push(command.data.toJSON());
            }
        }
    }

    logger.info(`Successfully loaded ${client.commands.size} prefix commands.`);
    logger.info(`Successfully loaded ${client.slashCommands.size} slash commands.`);

    client.once('ready', async () => {
        const rest = new REST({ version: '10' }).setToken(config.bot.token);

        try {
            logger.info('Started refreshing application (/) commands.');

            if (config.bot.guildId) {
                await rest.put(
                    Routes.applicationGuildCommands(client.user.id, config.bot.guildId),
                    { body: slashCommandsData },
                );
                logger.info('Successfully reloaded application (/) commands for development guild.');
            } else {
                await rest.put(
                    Routes.applicationCommands(client.user.id),
                    { body: slashCommandsData },
                );
                logger.info('Successfully reloaded application (/) commands globally.');
            }
        } catch (error) {
            logger.error('Error refreshing application (/) commands:', error);
        }
    });
};
