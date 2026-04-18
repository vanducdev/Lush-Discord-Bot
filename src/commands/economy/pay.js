const { SlashCommandBuilder } = require('discord.js');
const User = require('../../database/models/User');
const { createPremiumEmbed } = require('../../utils/embedHelper');
const config = require('../../config/config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('pay')
        .setDescription('Chuyển tiền cho người khác.')
        .addUserOption(opt => opt.setName('user').setDescription('Người nhận').setRequired(true))
        .addIntegerOption(opt => opt.setName('amount').setDescription('Số tiền chuyển').setRequired(true).setMinValue(1)),

    async executeInteraction(interaction) {
        const target = interaction.options.getUser('user');
        const amount = interaction.options.getInteger('amount');

        if (target.id === interaction.user.id) return interaction.editReply('❌ Bạn không thể tự chuyển tiền cho chính mình!');
        if (target.bot) return interaction.editReply('❌ Bạn không thể chuyển tiền cho Bot!');

        const sender = await User.findOne({ userId: interaction.user.id, guildId: interaction.guild.id });
        if (!sender || sender.balance < amount) return interaction.editReply(`❌ Số dư của bạn không đủ để thực hiện giao dịch này! (Hiện có: ${sender?.balance || 0} ${config.shop.currencyName})`);

        let receiver = await User.findOne({ userId: target.id, guildId: interaction.guild.id });
        if (!receiver) {
            receiver = await User.create({ userId: target.id, guildId: interaction.guild.id });
        }

        sender.balance -= amount;
        receiver.balance += amount;

        await sender.save();
        await receiver.save();

        const embed = createPremiumEmbed('💸 Giao Dịch Thành Công', `Bạn đã chuyển tiền thành công cho **${target.username}**.`)
            .addFields(
                { name: '👤 Người gửi', value: interaction.user.tag, inline: true },
                { name: '👤 Người nhận', value: target.tag, inline: true },
                { name: '💰 Số tiền', value: `\`${amount.toLocaleString()} ${config.shop.currencyName}\`` }
            );

        await interaction.editReply({ embeds: [embed] });
    }
};
