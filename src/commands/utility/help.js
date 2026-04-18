const { EmbedBuilder, SlashCommandBuilder, ActionRowBuilder, StringSelectMenuBuilder, ComponentType } = require('discord.js');
const config = require('../../config/config');
const { createPremiumEmbed } = require('../../utils/embedHelper');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('Bảng điều hướng tất cả tính năng của Lush Bot.'),

    async executeInteraction(interaction) {
        const client = interaction.client;

        const categories = [
            { label: '🛒 Shop & Bán Hàng', value: 'cat_shop', emoji: '🛒', desc: 'Hệ thống shop tự động, nạp thẻ, quản lý kho.' },
            { label: '🛡️ Điều Hành & Mod', value: 'cat_mod', emoji: '🛡️', desc: 'Các lệnh quản trị: Ban, Kick, Mute, Purge, Lock...' },
            { label: '💰 Kinh Tế & Games', value: 'cat_eco', emoji: '💰', desc: 'Cày tiền, cá cược, tung xu, bảng xếp hạng.' },
            { label: '🎁 Tiện Ích & Info', value: 'cat_util', emoji: '🔧', desc: 'Rank, Server Info, User Info, Ping, Stats...' },
            { label: '🎮 Giải Trí & Fun', value: 'cat_fun', emoji: '🎮', desc: 'Meme, Joke, 8-Ball, Roll, RPS, Slap, Hug...' },
            { label: '🤖 Tự Động & Bảo Mật', value: 'cat_auto', emoji: '🤖', desc: 'Auto-Mod, Auto-Dame, Auto-Reply, Auto-Role.' },
            { label: '🎥 Downloader', value: 'cat_dl', emoji: '📥', desc: 'Tải video TikTok, YouTube, Facebook...' }
        ];

        const mainEmbed = createPremiumEmbed('🌸 Lush Bot - Menu Hướng Dẫn 🌸', 'Chào mừng bạn đến với hệ thống Lush Bot v2.0!\nVui lòng chọn một danh mục bên dưới để xem chi tiết các lệnh.')
            .setThumbnail(client.user.displayAvatarURL())
            .addFields(
                { name: '📊 Thống kê', value: `\`40+\` Chức năng\n\`7\` Danh mục\n\`Premium\` UI`, inline: true },
                { name: '🛡️ Hỗ trợ', value: `[Support Server](${config.bot.supportServer || 'https://discord.gg/'})\n[Website](https://lushbot.com)`, inline: true }
            );

        const row = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId('help_category_select')
                .setPlaceholder('🚀 Khám phá danh mục tính năng...')
                .addOptions(categories.map(c => ({
                    label: c.label,
                    description: c.desc,
                    value: c.value,
                    emoji: c.emoji
                })))
        );

        const response = await interaction.editReply({ embeds: [mainEmbed], components: [row] });

        // Category Details Map
        const helpData = {
            cat_shop: {
                title: '🛒 Shop & Bán Hàng',
                commands: '`/shop`, `/admin-shop`, `/orders`, `/inventory`, `/add-product`, `/add-stock`'
            },
            cat_mod: {
                title: '🛡️ Điều Hành & Moderation',
                commands: '`/ban`, `/unban`, `/kick`, `/mute`, `/unmute`, `/warn`, `/purge`, `/slowmode`, `/lock`, `/unlock`'
            },
            cat_eco: {
                title: '💰 Kinh Tế & Giải Trí',
                commands: '`/balance`, `/daily`, `/work`, `/pay`, `/gamble`, `/coinflip`, `/slots`, `/leaderboard`'
            },
            cat_util: {
                title: '🔧 Tiện Ích Hệ Thống',
                commands: '`/rank`, `/help`, `/ping`, `/stats`, `/server-info`, `/user-info`, `/avatar`, `/id`, `/setup-tickets`'
            },
            cat_fun: {
                title: '🎮 Vui Chơi & Giải Trí',
                commands: '`/meme`, `/joke`, `/8ball`, `/roll`, `/rps`, `/slap`, `/hug`, `/kiss`, `/cat`, `/dog`'
            },
            cat_auto: {
                title: '🤖 Tự Động & Bảo Mật',
                commands: '`/auto-mod`, `/auto-dame`, `/auto-reply`, `/auto-role`, `/logs`'
            },
            cat_dl: {
                title: '📥 Bộ Tải Video',
                commands: '`/download`, `/tiktok`, `/youtube`, `/facebook`'
            }
        };

        const collector = response.createMessageComponentCollector({
            componentType: ComponentType.StringSelect,
            time: 60000
        });

        collector.on('collect', async (i) => {
            if (i.user.id !== interaction.user.id) return i.reply({ content: '❌ Đây không phải menu của bạn!', ephemeral: true });
            
            const selected = helpData[i.values[0]];
            const categoryEmbed = createPremiumEmbed(selected.title, 'Dưới đây là danh sách các lệnh trong danh mục này.')
                .addFields({ name: '✨ Danh sách lệnh', value: selected.commands });

            await i.update({ embeds: [categoryEmbed] });
        });

        collector.on('end', () => {
            row.components[0].setDisabled(true);
            interaction.editReply({ components: [row] }).catch(() => {});
        });
    }
};
