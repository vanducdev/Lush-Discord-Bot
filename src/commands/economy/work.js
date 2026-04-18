const { EmbedBuilder, SlashCommandBuilder } = require('discord.js');
const User = require('../../database/models/User');
const config = require('../../config/config');
const moment = require('moment');

const jobs = [
    'Software Engineer', 'Discord Mod', 'Designer', 'Chef', 'Doctor',
    'Streamer', 'Pro Gamer', 'Artist', 'Writer', 'Teacher'
];

module.exports = {
    name: 'work',
    description: 'Work to earn some money.',
    cooldown: 5,
    
    data: new SlashCommandBuilder()
        .setName('work')
        .setDescription('Work to earn some money.'),

    async execute(message, args, client) {
        let userData = await User.findOne({ userId: message.author.id, guildId: message.guild.id });
        if (!userData) {
            userData = new User({ userId: message.author.id, guildId: message.guild.id });
        }

        const workLastPerformed = userData.workLastPerformed;
        if (workLastPerformed && moment().diff(workLastPerformed, 'hours') < 1) {
            const timeLeft = moment.duration(1, 'hours').subtract(moment().diff(workLastPerformed)).humanize();
            return message.reply(`❌ You are too tired! Chill for **${timeLeft}** before working again.`);
        }

        const reward = Math.floor(Math.random() * 300) + 100;
        const job = jobs[Math.floor(Math.random() * jobs.length)];

        userData.balance += reward;
        userData.workLastPerformed = new Date();
        await userData.save();

        const embed = new EmbedBuilder()
            .setColor(config.colors.primary)
            .setTitle('Work Done!')
            .setDescription(`💼 You worked as a **${job}** and earned **🪙 ${reward.toLocaleString()}**!`)
            .setTimestamp()
            .setFooter({ text: config.footer });

        message.reply({ embeds: [embed] });
    },

    async executeInteraction(interaction, client) {
        let userData = await User.findOne({ userId: interaction.user.id, guildId: interaction.guild.id });
        if (!userData) {
            userData = new User({ userId: interaction.user.id, guildId: interaction.guild.id });
        }

        const workLastPerformed = userData.workLastPerformed;
        if (workLastPerformed && moment().diff(workLastPerformed, 'hours') < 1) {
            const timeLeft = moment.duration(1, 'hours').subtract(moment().diff(workLastPerformed)).humanize();
            return interaction.reply({ content: `❌ You are too tired! Chill for **${timeLeft}** before working again.`, ephemeral: true });
        }

        const reward = Math.floor(Math.random() * 300) + 100;
        const job = jobs[Math.floor(Math.random() * jobs.length)];

        userData.balance += reward;
        userData.workLastPerformed = new Date();
        await userData.save();

        const embed = new EmbedBuilder()
            .setColor(config.colors.primary)
            .setTitle('Work Done!')
            .setDescription(`💼 You worked as a **${job}** and earned **🪙 ${reward.toLocaleString()}**!`)
            .setTimestamp()
            .setFooter({ text: config.footer });

        await interaction.reply({ embeds: [embed] });
    }
};
