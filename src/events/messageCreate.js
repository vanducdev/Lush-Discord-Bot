const { Events, Collection, EmbedBuilder } = require('discord.js');
const config = require('../config/config');

module.exports = {
    name: Events.MessageCreate,
    async execute(message, client) {
        if (message.author.bot || !message.guild) return;

        const prefix = config.bot.prefix;
        if (!message.content.startsWith(prefix)) return;

        const args = message.content.slice(prefix.length).trim().split(/ +/);
        const commandName = args.shift().toLowerCase();

        const command = client.commands.get(commandName) || 
                        client.commands.find(cmd => cmd.aliases && cmd.aliases.includes(commandName));

        if (!command) return;

        // Cooldowns
        const { cooldowns } = client;
        if (!cooldowns.has(command.name)) {
            cooldowns.set(command.name, new Collection());
        }

        const now = Date.now();
        const timestamps = cooldowns.get(command.name);
        const cooldownAmount = (command.cooldown || 3) * 1000;

        if (timestamps.has(message.author.id)) {
            const expirationTime = timestamps.get(message.author.id) + cooldownAmount;

            if (now < expirationTime) {
                const timeLeft = (expirationTime - now) / 1000;
                const embed = new EmbedBuilder()
                    .setColor(config.colors.danger)
                    .setDescription(`❌ Please wait **${timeLeft.toFixed(1)}** more second(s) before reusing the \`${command.name}\` command.`)
                    .setFooter({ text: config.footer });
                
                return message.reply({ embeds: [embed] });
            }
        }

        timestamps.set(message.author.id, now);
        setTimeout(() => timestamps.delete(message.author.id), cooldownAmount);

        try {
            await command.execute(message, args, client);
        } catch (error) {
            client.logger.error(`Error executing command ${command.name}:`, error);
            const embed = new EmbedBuilder()
                .setColor(config.colors.danger)
                .setTitle('Command Error')
                .setDescription('There was an error while executing this command!')
                .setFooter({ text: config.footer });
            
            message.reply({ embeds: [embed] });
        }
    },
};
