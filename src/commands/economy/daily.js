const { EmbedBuilder, SlashCommandBuilder } = require('discord.js');
const User = require('../../database/models/User');
const config = require('../../config/config');
const moment = require('moment');

module.exports = {
    name: 'daily',
    description: 'Claim your daily reward.',
    cooldown: 5,
    
    data: new SlashCommandBuilder()
        .setName('daily')
        .setDescription('Claim your daily reward.'),

    async execute(message, args, client) {
        const reward = Math.floor(Math.random() * 200) + 500; // 500-700
        
        let userData = await User.findOne({ userId: message.author.id, guildId: message.guild.id });
        if (!userData) {
            userData = new User({ userId: message.author.id, guildId: message.guild.id });
        }

        const dailyLastClaimed = userData.dailyLastClaimed;
        if (dailyLastClaimed && moment().isSame(dailyLastClaimed, 'day')) {
            const nextDay = moment(dailyLastClaimed).add(1, 'day').startOf('day');
            const timeLeft = moment.duration(nextDay.diff(moment())).humanize();
            return message.reply(`❌ You already claimed your daily reward today! Come back in **${timeLeft}**.`);
        }

        userData.balance += reward;
        userData.dailyLastClaimed = new Date();
        await userData.save();

        const embed = new EmbedBuilder()
            .setColor(config.colors.success)
            .setTitle('Daily Reward')
            .setDescription(`💰 You claimed your daily reward of **🪙 ${reward.toLocaleString()}**!`)
            .addFields({ name: 'New Balance', value: `🪙 ${userData.balance.toLocaleString()}` })
            .setTimestamp()
            .setFooter({ text: config.footer });

        message.reply({ embeds: [embed] });
    },

    async executeInteraction(interaction, client) {
        const reward = Math.floor(Math.random() * 200) + 500;
        
        let userData = await User.findOne({ userId: interaction.user.id, guildId: interaction.guild.id });
        if (!userData) {
            userData = new User({ userId: interaction.user.id, guildId: interaction.guild.id });
        }

        const dailyLastClaimed = userData.dailyLastClaimed;
        if (dailyLastClaimed && moment().isSame(dailyLastClaimed, 'day')) {
            const nextDay = moment(dailyLastClaimed).add(1, 'day').startOf('day');
            const timeLeft = moment.duration(nextDay.diff(moment())).humanize();
            return interaction.reply({ content: `❌ You already claimed your daily reward today! Come back in **${timeLeft}**.`, ephemeral: true });
        }

        userData.balance += reward;
        userData.dailyLastClaimed = new Date();
        await userData.save();

        const embed = new EmbedBuilder()
            .setColor(config.colors.success)
            .setTitle('Daily Reward')
            .setDescription(`💰 You claimed your daily reward of **🪙 ${reward.toLocaleString()}**!`)
            .addFields({ name: 'New Balance', value: `🪙 ${userData.balance.toLocaleString()}` })
            .setTimestamp()
            .setFooter({ text: config.footer });

        await interaction.reply({ embeds: [embed] });
    }
};
