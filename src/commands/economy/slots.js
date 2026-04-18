const { SlashCommandBuilder } = require('discord.js');
const User = require('../../database/models/User');
const { createPremiumEmbed } = require('../../utils/embedHelper');
const config = require('../../config/config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('slots')
        .setDescription('Thử vận may với máy đánh bạc (Slot Machine).')
        .addIntegerOption(opt => opt.setName('bet').setDescription('Số tiền cược').setRequired(true).setMinValue(10)),

    async executeInteraction(interaction) {
        const bet = interaction.options.getInteger('bet');
        const user = await User.findOne({ userId: interaction.user.id, guildId: interaction.guild.id });
        
        if (!user || user.balance < bet) return interaction.editReply(`❌ Số dư không đủ! (Có: ${user?.balance || 0})`);

        const emojis = ['🍎', '🍒', '🍋', '🔔', '💎', '7️⃣'];
        const slot1 = emojis[Math.floor(Math.random() * emojis.length)];
        const slot2 = emojis[Math.floor(Math.random() * emojis.length)];
        const slot3 = emojis[Math.floor(Math.random() * emojis.length)];

        let win = false;
        let multiplier = 0;

        if (slot1 === slot2 && slot2 === slot3) {
            win = true;
            multiplier = 5;
        } else if (slot1 === slot2 || slot2 === slot3 || slot1 === slot3) {
            win = true;
            multiplier = 2;
        }

        const slotValue = `[ ${slot1} | ${slot2} | ${slot3} ]`;

        if (win) {
            const profit = bet * multiplier;
            user.balance += (profit - bet);
            await user.save();
            const embed = createPremiumEmbed('🎰 Slot Machine', `**${slotValue}**\n\nChúc mừng! Bạn đã thắng **${profit.toLocaleString()} ${config.shop.currencyName}**!`)
                .setColor(config.colors.success);
            await interaction.editReply({ embeds: [embed] });
        } else {
            user.balance -= bet;
            await user.save();
            const embed = createPremiumEmbed('🎰 Slot Machine', `**${slotValue}**\n\nRất tiếc! Bạn đã thua **${bet.toLocaleString()} ${config.shop.currencyName}**.`)
                .setColor(config.colors.danger);
            await interaction.editReply({ embeds: [embed] });
        }
    }
};
