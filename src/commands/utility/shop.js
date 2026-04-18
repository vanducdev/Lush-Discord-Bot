const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const config = require('../../config/config');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('shop')
        .setDescription('Mở cửa hàng bán hàng tự động của LushShop.'),

    async executeInteraction(interaction, client) {
        // We don't need deferReply here if it's already in interactionCreate,
        // BUT to be safe and follow the editReply flow:
        const embed = createPremiumEmbed('🛒 Cửa Hàng LushShop', 'Chào mừng bạn đến với hệ thống bán hàng tự động.\n\nVui lòng chọn danh mục sản phẩm bạn quan tâm bên dưới.')
            .setThumbnail(client.user.displayAvatarURL());

        const row = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId('shop_category_select')
                .setPlaceholder('📂 Chọn danh mục...')
                .addOptions(config.shop.categories.map(cat => ({
                    label: cat,
                    value: cat,
                    emoji: '📁'
                })))
        );

        await interaction.editReply({ embeds: [embed], components: [row] });
    }
};
