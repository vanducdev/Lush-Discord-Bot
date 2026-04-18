const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, ActionRowBuilder } = require('discord.js');
const Product = require('../../database/models/Product');
const Inventory = require('../../database/models/Inventory');
const config = require('../../config/config');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    name: 'admin-shop',
    description: 'Bảng điều khiển quản lý shop (Chỉ dành cho Admin).',
    permissions: [PermissionFlagsBits.Administrator],

    data: new SlashCommandBuilder()
        .setName('admin-shop')
        .setDescription('Bảng điều khiển quản lý shop (Chỉ dành cho Admin).')
        .addSubcommand(sub => 
            sub.setName('add-product')
                .setDescription('Thêm sản phẩm mới vào shop.')
                .addStringOption(opt => opt.setName('name').setDescription('Tên sản phẩm').setRequired(true))
                .addNumberOption(opt => opt.setName('price').setDescription('Giá tiền (VNĐ)').setRequired(true))
                .addStringOption(opt => opt.setName('category').setDescription('Danh mục').setRequired(true)
                    .addChoices(
                        ...config.shop.categories.map(c => ({ name: c, value: c }))
                    ))
                .addStringOption(opt => opt.setName('description').setDescription('Mô tả sản phẩm')))
        .addSubcommand(sub => 
            sub.setName('add-stock')
                .setDescription('Thêm kho hàng (tài khoản/link) cho sản phẩm.')
                .addStringOption(opt => opt.setName('id').setDescription('ID sản phẩm (MongoDB ID)').setRequired(true))
                .addStringOption(opt => opt.setName('data').setDescription('Dữ liệu (mồi dòng 1 món hàng)').setRequired(true)))
        .addSubcommand(sub =>
            sub.setName('set-channel')
                .setDescription('Thiết lập kênh nhận thông báo duyệt đơn.')
                .addChannelOption(opt => opt.setName('channel').setDescription('Kênh thông báo').setRequired(true))),

    async executeInteraction(interaction, client) {
        const subcommand = interaction.options.getSubcommand();

        if (subcommand === 'add-product') {
            const name = interaction.options.getString('name');
            const price = interaction.options.getNumber('price');
            const category = interaction.options.getString('category');
            const description = interaction.options.getString('description') || '';

            const product = await Product.create({ name, price, category, description });

            const embed = createPremiumEmbed('✅ Đã thêm sản phẩm', `Sản phẩm **${name}** đã được tạo thành công.`)
                .addFields(
                    { name: '💰 Giá', value: `${price.toLocaleString()} VNĐ`, inline: true },
                    { name: '📁 Danh mục', value: category, inline: true },
                    { name: '🆔 ID', value: `\`${product._id}\`` }
                );

            await interaction.editReply({ embeds: [embed] });
        }

        else if (subcommand === 'add-stock') {
            const productId = interaction.options.getString('id');
            const data = interaction.options.getString('data').split('\n');

            const product = await Product.findById(productId);
            if (!product) return interaction.editReply({ content: '❌ Không tìm thấy sản phẩm với ID này.' });

            const stockItems = data.filter(line => line.trim() !== '').map(line => ({
                productId: product._id,
                content: line.trim()
            }));

            await Inventory.insertMany(stockItems);

            await interaction.editReply({ content: `✅ Đã thêm **${stockItems.length}** món hàng vào kho cho sản phẩm **${product.name}**!` });
        }

        else if (subcommand === 'set-channel') {
            const channel = interaction.options.getChannel('channel');
            config.shop.adminChannelId = channel.id;
            
            // Note: This only updates in memory. To persist, we might need a DB or .env edit.
            // For now, I'll recommend the user updates config.js for permanent save or I can do it.
            await interaction.editReply({ content: `✅ Đã thiết lập kênh duyệt đơn là ${channel}.` });
        }
    }
};
