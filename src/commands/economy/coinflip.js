const { SlashCommandBuilder } = require('discord.js');
const User = require('../../database/models/User');
const { createPremiumEmbed } = require('../../utils/embedHelper');
const config = require('../../config/config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('coinflip')
        .setDescription('Cược tiền bằng cách tung đồng xu (Ngửa/Sấp).')
        .addStringOption(opt => 
            opt.setName('choice')
                .setDescription('Chọn mặt đồng xu')
                .setRequired(true)
                .addChoices(
                    { name: 'Ngửa (Heads)', value: 'heads' },
                    { name: 'Sấp (Tails)', value: 'tails' }
                ))
        .addIntegerOption(opt => opt.setName('bet').setDescription('Số tiền cược').setRequired(true).setMinValue(10)),

    async executeInteraction(interaction) {
        const choice = interaction.options.getString('choice');
        const bet = interaction.options.getInteger('bet');

        const user = await User.findOne({ userId: interaction.user.id, guildId: interaction.guild.id });
        if (!user || user.balance < bet) return interaction.editReply(`❌ Số dư của bạn không đủ! (Hiện có: ${user?.balance || 0} ${config.shop.currencyName})`);

        const win = Math.random() < 0.5;
        const result = win ? choice : (choice === 'heads' ? 'tails' : 'heads');

        if (win) {
            user.balance += bet;
            await user.save();
            const embed = createPremiumEmbed('🪙 Kết Quả Tung Xu', `Chúc mừng! Đồng xu rơi vào mặt **${result === 'heads' ? 'Ngửa' : 'Sấp'}**.`)
                .addFields(
                    { name: '💰 Kết quả', value: `Thắng +${bet.toLocaleString()} ${config.shop.currencyName}` },
                    { name: '🏦 Số dư mới', value: `${user.balance.toLocaleString()} ${config.shop.currencyName}` }
                )
                .setColor(config.colors.success);
            await interaction.editReply({ embeds: [embed] });
        } else {
            user.balance -= bet;
            await user.save();
            const embed = createPremiumEmbed('🪙 Kết Quả Tung Xu', `Rất tiếc! Đồng xu rơi vào mặt **${result === 'heads' ? 'Ngửa' : 'Sấp'}**.`)
                .addFields(
                    { name: '💰 Kết quả', value: `Thua -${bet.toLocaleString()} ${config.shop.currencyName}` },
                    { name: '🏦 Số dư mới', value: `${user.balance.toLocaleString()} ${config.shop.currencyName}` }
                )
                .setColor(config.colors.danger);
            await interaction.editReply({ embeds: [embed] });
        }
    }
};
