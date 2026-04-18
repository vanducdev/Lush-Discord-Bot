const { Events, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits, StringSelectMenuBuilder, AttachmentBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const path = require('path');
const fs = require('fs');
const config = require('../config/config');
const logger = require('../utils/logger');
const { createPremiumEmbed } = require('../utils/embedHelper');
const { checkTokens } = require('../utils/tokenChecker');
const { createDeliveryFile, deleteTempFile } = require('../utils/fileHelper');

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction, client) {
        if (interaction.isChatInputCommand()) {
            const command = client.slashCommands.get(interaction.commandName);
            if (!command) return;

            try {
                await interaction.deferReply({ ephemeral: command.ephemeral || false }).catch(() => {});

                if (command.executeInteraction) {
                    await command.executeInteraction(interaction, client);
                } else {
                    await command.execute(interaction, [], client);
                }
            } catch (error) {
                logger.error(`Error executing slash command ${interaction.commandName}:`, error);
                const errorMethod = interaction.deferred || interaction.replied ? 'editReply' : 'reply';
                await interaction[errorMethod]({ content: '❌ Có lỗi xảy ra khi thực hiện lệnh này!', ephemeral: true }).catch(() => {});
            }
        }

        else if (interaction.isButton()) {
            try {
                if (interaction.customId === 'create_ticket') {
                    await handleTicketCreate(interaction, client);
                } else if (interaction.customId === 'close_ticket') {
                    await handleTicketClose(interaction, client);
                } else if (interaction.customId.startsWith('open_buy_modal_')) {
                    // DO NOT DEFER! Modals require immediate response.
                    await handleOpenBuyModal(interaction, client);
                } else if (interaction.customId.startsWith('confirm_payment_')) {
                    await handleConfirmPayment(interaction, client);
                } else if (interaction.customId.startsWith('approve_order_')) {
                    await interaction.deferReply({ ephemeral: true });
                    await handleApproveOrder(interaction, client);
                } else if (interaction.customId.startsWith('reject_order_')) {
                    await interaction.deferReply({ ephemeral: true });
                    await handleRejectOrder(interaction, client);
                }
            } catch (error) {
                logger.error('Button Interaction Error:', error);
                const errorMethod = interaction.deferred || interaction.replied ? 'editReply' : 'reply';
                if (!interaction.replied && !interaction.deferred) {
                    await interaction.reply({ content: '❌ Lỗi xử lý nút bấm!', ephemeral: true }).catch(() => {});
                } else {
                    await interaction.editReply({ content: '❌ Lỗi xử lý nút bấm!' }).catch(() => {});
                }
            }
        }

        else if (interaction.isStringSelectMenu()) {
            try {
                if (interaction.customId === 'shop_category_select') {
                    await interaction.deferReply({ ephemeral: true });
                    await handleCategorySelect(interaction, client);
                } else if (interaction.customId === 'shop_product_select') {
                    await interaction.deferReply({ ephemeral: true });
                    await handleProductSelect(interaction, client);
                }
            } catch (error) {
                logger.error('Select Menu Interaction Error:', error);
                const errorMethod = interaction.deferred || interaction.replied ? 'editReply' : 'reply';
                await interaction[errorMethod]({ content: '❌ Lỗi xử lý menu!', ephemeral: true }).catch(() => {});
            }
        }

        else if (interaction.isModalSubmit()) {
            if (interaction.customId.startsWith('buy_modal_')) {
                await interaction.deferReply({ ephemeral: true });
                await handleBuyModalSubmit(interaction, client);
            }
        }
    },
};

// --- Shop Handlers ---
const Product = require('../database/models/Product');
const Inventory = require('../database/models/Inventory');
const Order = require('../database/models/Order');

async function handleCategorySelect(interaction, client) {
    const category = interaction.values[0];
    const products = await Product.find({ category, active: true });

    if (!products.length) return interaction.editReply({ content: `❌ Không có sản phẩm nào trong danh mục **${category}**.` });

    const embed = createPremiumEmbed(`📁 Danh Mục: ${category}`, `Chào mừng bạn! Vui lòng chọn sản phẩm **${category}** muốn mua bên dưới.`)
        .addFields({ name: '✨ Ưu điểm', value: '✅ Giao hàng tự động\n✅ Hỗ trợ 24/7\n✅ Bảo hành uy tín', inline: true });

    const row = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
            .setCustomId('shop_product_select')
            .setPlaceholder('🚀 Chọn sản phẩm của bạn...')
            .addOptions(products.map(p => ({
                label: p.name,
                description: `Giá: ${p.price.toLocaleString()} VNĐ`,
                value: p._id.toString(),
                emoji: '🔖'
            })))
    );

    await interaction.editReply({ embeds: [embed], components: [row] });
}

async function handleProductSelect(interaction, client) {
    const productId = interaction.values[0];
    const product = await Product.findById(productId);
    if (!product) return interaction.editReply({ content: '❌ Không tìm thấy sản phẩm.' });

    const stockCount = await Inventory.countDocuments({ productId: product._id, isSold: false });

    const embed = createPremiumEmbed(product.name, product.description || 'Sản phẩm cao cấp cung cấp bởi TrietBot.')
        .addFields(
            { name: '💰 Giá Niêm Yết', value: `\`${product.price.toLocaleString()} VNĐ / món\``, inline: true },
            { name: '📦 Kho Hàng', value: stockCount > 0 ? `✅ Còn **${stockCount}** món` : '❌ Hết hàng', inline: true }
        )
        .setThumbnail(interaction.guild.iconURL());

    if (stockCount === 0) {
        return interaction.editReply({ embeds: [embed], components: [] });
    }

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId(`open_buy_modal_${product._id}`)
            .setLabel('MUA NGAY')
            .setStyle(ButtonStyle.Success)
            .setEmoji('🛒')
    );

    await interaction.editReply({ embeds: [embed], components: [row] });
}

async function handleOpenBuyModal(interaction, client) {
    const productId = interaction.customId.replace('open_buy_modal_', '');
    const product = await Product.findById(productId);
    if (!product) return interaction.reply({ content: '❌ Lỗi: Không tìm thấy sản phẩm.', ephemeral: true });

    const modal = new ModalBuilder()
        .setCustomId(`buy_modal_${productId}`)
        .setTitle(`Mua ${product.name}`);

    const qtyInput = new TextInputBuilder()
        .setCustomId('quantity_input')
        .setLabel('Số lượng cần mua')
        .setPlaceholder('Ví dụ: 10, 20, 50...')
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setMinLength(1)
        .setMaxLength(3);

    const firstActionRow = new ActionRowBuilder().addComponents(qtyInput);
    modal.addComponents(firstActionRow);

    await interaction.showModal(modal);
}

async function handleBuyModalSubmit(interaction, client) {
    const productId = interaction.customId.replace('buy_modal_', '');
    const quantityStr = interaction.fields.getTextInputValue('quantity_input');
    const quantity = parseInt(quantityStr);

    if (isNaN(quantity) || quantity <= 0) {
        return interaction.editReply({ content: '❌ Vui lòng nhập số lượng hợp lệ (số nguyên dương).' });
    }

    const product = await Product.findById(productId);
    if (!product) return interaction.editReply({ content: '❌ Lỗi: Không tìm thấy sản phẩm.' });

    const stockCount = await Inventory.countDocuments({ productId: product._id, isSold: false });
    if (stockCount < quantity) return interaction.editReply({ content: `❌ Rất tiếc, hiện chỉ còn **${stockCount}** món trong kho!` });

    const totalPrice = product.price * quantity;

    const order = await Order.create({
        userId: interaction.user.id,
        guildId: interaction.guild.id,
        productId: product._id,
        quantity: quantity,
        totalPrice: totalPrice,
    });

    const qrUrl = `https://img.vietqr.io/image/${config.shop.bankName}-${config.shop.accountNo}-${config.shop.qrTemplate}.jpg?amount=${totalPrice}&addInfo=TRIETBOT${order._id}&accountName=${encodeURIComponent(config.shop.accountName)}`;

    const embed = createPremiumEmbed('💳 Thanh Toán Đơn Hàng', `Bạn đang mua **${quantity}x ${product.name}**.\n\n**Cách thanh toán:**\n1. Quét mã QR bên dưới hoặc chuyển khoản thủ công.\n2. Nội dung: **TRIETBOT${order._id}**\n3. Sau khi chuyển xong, bấm nút xác nhận bên dưới.`)
        .addFields(
            { name: '💰 Tổng tiền', value: `**${totalPrice.toLocaleString()} VNĐ**`, inline: true },
            { name: '🆔 Mã đơn', value: `\`${order._id}\``, inline: true }
        )
        .setImage(qrUrl);

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId(`confirm_payment_${order._id}`)
            .setLabel('Xác Nhận Đã Chuyển Khoản')
            .setStyle(ButtonStyle.Success)
            .setEmoji('🛡️')
    );

    let files = [];
    const staticQrPath = path.join(__dirname, '../assets/qr-bank.jpg');
    if (fs.existsSync(staticQrPath)) {
        files.push(new AttachmentBuilder(staticQrPath, { name: 'qr-bank.jpg' }));
        embed.setThumbnail(`attachment://qr-bank.jpg`);
    }

    await interaction.editReply({ embeds: [embed], components: [row], files });
}

async function handleConfirmPayment(interaction, client) {
    const orderId = interaction.customId.replace('confirm_payment_', '');
    const order = await Order.findById(orderId).populate('productId');
    
    if (!order) return interaction.reply({ content: '❌ Duy nhất chỉ dùng được 1 lần cho đơn hàng này.', ephemeral: true });
    if (order.status !== 'pending') return interaction.reply({ content: '❌ Đơn hàng này đang được xử lý.', ephemeral: true });

    const waitEmbed = createPremiumEmbed('⏳ Đang Chờ Duyệt', `Đơn hàng **\`${order._id}\`** của bạn đã được gửi tới Admin.\n\nHệ thống sẽ tự động gửi hàng vào DM sau khi được duyệt.`)
        .addFields({ name: '💎 Sản phẩm', value: `${order.quantity}x ${order.productId.name}`, inline: true });
    
    await interaction.update({ embeds: [waitEmbed], components: [], files: [] });

    order.status = 'processing';
    await order.save();

    let adminChannel = client.channels.cache.get(config.shop.adminChannelId);
    if (!adminChannel) {
        adminChannel = interaction.guild.channels.cache.find(c => c.name === 'bill-shop' || c.name === 'admin-shop' || c.name === 'duyệt-đơn');
    }

    if (!adminChannel) return;

    const adminEmbed = createPremiumEmbed('🔔 Đơn Hàng Mới', `Có đơn hàng mới cần duyệt.`)
        .addFields(
            { name: '👤 Khách hàng', value: `<@${order.userId}>`, inline: true },
            { name: '💎 Sản phẩm', value: `${order.quantity}x ${order.productId.name}`, inline: true },
            { name: '💰 Số tiền', value: `**${order.totalPrice.toLocaleString()} VNĐ**`, inline: true },
            { name: '🆔 Mã đơn', value: `\`${order._id}\`` }
        );

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`approve_order_${order._id}`).setLabel('DUYỆT ĐƠN').setStyle(ButtonStyle.Success).setEmoji('✅'),
        new ButtonBuilder().setCustomId(`reject_order_${order._id}`).setLabel('HỦY ĐƠN').setStyle(ButtonStyle.Danger).setEmoji('❌')
    );

    await adminChannel.send({ embeds: [adminEmbed], components: [row] });
}

async function handleApproveOrder(interaction, client) {
    const orderId = interaction.customId.replace('approve_order_', '');
    const order = await Order.findById(orderId).populate('productId');

    if (!order || order.status !== 'processing') return interaction.editReply({ content: '❌ Đơn hàng đã xử lý.' });

    const approvedEmbed = EmbedBuilder.from(interaction.message.embeds[0])
        .setTitle('✅ ĐƠN HÀNG ĐÃ DUYỆT')
        .setColor(config.colors.success);
    await interaction.editReply({ embeds: [approvedEmbed], components: [] });

    let items = await Inventory.find({ productId: order.productId._id, isSold: false }).limit(order.quantity * 2); 
    
    if (items.length < order.quantity) {
        return interaction.followUp({ content: `❌ Kho không đủ Live hàng.`, ephemeral: true });
    }

    let finalItems = [];
    let checkResults = { live: 0, die: 0, verified: 0 };
    const isTokenProduct = order.productId.name.toLowerCase().includes('token') || order.productId.category.toLowerCase().includes('token');

    if (isTokenProduct) {
        let index = 0;
        while (finalItems.length < order.quantity && index < items.length) {
            const currentItem = items[index];
            const check = await checkTokens([currentItem.content]);
            const res = check[0];
            if (res.status === 'live') {
                finalItems.push(currentItem);
                checkResults.live++;
                if (res.verified) checkResults.verified++;
            } else {
                checkResults.die++;
            }
            index++;
        }
        if (finalItems.length < order.quantity) return interaction.followUp({ content: `❌ Không đủ token Live.`, ephemeral: true });
    } else {
        finalItems = items.slice(0, order.quantity);
    }

    for (const item of finalItems) {
        item.isSold = true;
        item.soldTo = order.userId;
        item.soldAt = new Date();
        await item.save();
    }

    order.status = 'completed';
    order.assignedItems = finalItems.map(i => i.content);
    await order.save();

    const fileContent = finalItems.map(i => i.content).join('\n');
    const filePath = createDeliveryFile(fileContent, order._id);
    const attachment = new AttachmentBuilder(filePath, { name: `Order_${order._id}.txt` });

    const user = await client.users.fetch(order.userId).catch(() => null);
    if (user) {
        const deliveryEmbed = createPremiumEmbed('🌸 LUSH SHOP 🌸', 'Cảm ơn bạn đã tin tưởng dịch vụ!')
            .addFields(
                { name: '📋 Thông tin đơn hàng:', value: `🆔 Mã đơn: \`${order._id}\`\n📦 Loại: **${order.productId.name}**\n🔢 Số lượng: **${order.quantity}**` },
                { name: '🕒 Thời gian giao dịch:', value: `📅 Ngày: ${new Date().toLocaleDateString('vi-VN')}\n⏰ Lúc: ${new Date().toLocaleTimeString('vi-VN')}` }
            );

        if (isTokenProduct) {
            deliveryEmbed.addFields({ name: '💓 Kiểm tra Token:', value: `✅ Live & Verified: **${checkResults.verified}**\n⚡ Live: **${checkResults.live}**\n💀 Die: **${checkResults.die}**` });
        }

        deliveryEmbed.addFields({ name: '📥 Tải file sản phẩm:', value: `Đính kèm bên dưới.` });
        await user.send({ embeds: [deliveryEmbed], files: [attachment] }).catch(() => {
            interaction.channel.send(`❌ Không thể DM. Bàn giao tại đây:`);
            interaction.channel.send({ files: [attachment] });
        });
    }
    deleteTempFile(filePath);
}

async function handleRejectOrder(interaction, client) {
    const orderId = interaction.customId.replace('reject_order_', '');
    const order = await Order.findById(orderId);
    if (order) { order.status = 'cancelled'; await order.save(); }
    const rejectedEmbed = EmbedBuilder.from(interaction.message.embeds[0]).setTitle('❌ ĐƠN HÀNG ĐÃ HỦY').setColor(config.colors.danger);
    await interaction.editReply({ embeds: [rejectedEmbed], components: [] });
}

async function handleTicketCreate(interaction, client) {
    const { guild, user } = interaction;
    const channelName = `ticket-${user.username.toLowerCase()}`;
    const existing = guild.channels.cache.find(c => c.name === channelName);
    if (existing) return interaction.reply({ content: `Bạn đã có một ticket!`, ephemeral: true });
    const channel = await guild.channels.create({ name: channelName, type: 0, permissionOverwrites: [{ id: guild.id, deny: [PermissionFlagsBits.ViewChannel] }, { id: user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }] });
    const embed = createPremiumEmbed('🎫 Hỗ Trợ', `Chào ${user}, vui lòng trình bày vấn đề.`);
    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('close_ticket').setLabel('Đóng').setStyle(ButtonStyle.Danger));
    await channel.send({ content: `${user}`, embeds: [embed], components: [row] });
    await interaction.reply({ content: `✅ Đã tạo: ${channel}`, ephemeral: true });
}

async function handleTicketClose(interaction, client) { await interaction.reply('🔒 Đang đóng...'); setTimeout(() => interaction.channel.delete().catch(() => {}), 3000); }
