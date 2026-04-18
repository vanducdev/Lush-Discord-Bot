const { SlashCommandBuilder, version } = require('discord.js');
const { createPremiumEmbed } = require('../../utils/embedHelper');
const os = require('os');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('stats')
        .setDescription('Xem thông số kỹ thuật và tình trạng của Bot.'),

    async executeInteraction(interaction, client) {
        const uptime = process.uptime();
        const days = Math.floor(uptime / 86400);
        const hours = Math.floor(uptime / 3600) % 24;
        const minutes = Math.floor(uptime / 60) % 60;
        const seconds = Math.floor(uptime % 60);

        const embed = createPremiumEmbed('📊 Lush Bot Statistics', `Tình trạng hoạt động của hệ thống.`)
            .addFields(
                { name: '⏱️ Uptime', value: `\`${days}d ${hours}h ${minutes}m ${seconds}s\``, inline: true },
                { name: '📦 Node.js', value: `\`${process.version}\``, inline: true },
                { name: '📜 Discord.js', value: `\`v${version}\``, inline: true },
                { name: '🖥️ OS', value: `\`${os.type()} ${os.arch()}\``, inline: true },
                { name: '🧠 RAM Usage', value: `\`${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB\``, inline: true },
                { name: '👥 Servers', value: `\`${client.guilds.cache.size}\``, inline: true }
            );

        await interaction.editReply({ embeds: [embed] });
    }
};
