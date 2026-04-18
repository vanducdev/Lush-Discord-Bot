const mongoose = require('mongoose');
const Product = require('./models/Product');
const Inventory = require('./models/Inventory');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/trietbot';

async function seed() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('🌱 Đang khởi tạo dữ liệu mẫu chuyên nghiệp...');

        // Clear existing (optional - proceed with caution)
        // await Product.deleteMany({});
        // await Inventory.deleteMany({});

        const products = [
            {
                name: '🎬 Capcut Pro - 1 Tháng',
                description: 'Full quyền sử dụng kho hiệu ứng, âm nhạc và mẫu cao cấp. Hỗ trợ xuất video 4K không logo.',
                price: 50000,
                category: 'Tài Khoản Premium',
            },
            {
                name: '💎 Discord Nitro - 1 Tháng',
                description: 'Nâng cấp tài khoản Discord với Badge Nitro, Boost Server và Emoji động siêu đẹp.',
                price: 150000,
                category: 'Tài Khoản Premium',
            },
            {
                name: '🔫 Acc Free Fire - Rank Cực Căng',
                description: 'Tài khoản có sẵn trang phục súng vip, rank huyền thoại. Giao acc trắng thông tin.',
                price: 200000,
                category: 'Tokens - Acc Free Fire',
            },
            {
                name: '🔓 Mở Khóa Facebook - 2FA/Checkpoint',
                description: 'Dịch vụ hỗ trợ mở khóa FB bị dính mã 2FA hoặc checkpoint 956. Tỉ lệ về 99%.',
                price: 100000,
                category: 'Auto Dame - Unlock - Facebook',
            },
            {
                name: '🛠️ Tool Auto Facebook - Pro Edition',
                description: 'Phần mềm tự động tương tác, spam, kết bạn theo danh sách hàng loạt. Siêu nhanh!',
                price: 300000,
                category: 'Tools - Phần Mềm',
            }
        ];

        for (const p of products) {
            const product = await Product.findOneAndUpdate(
                { name: p.name },
                p,
                { upsert: true, new: true }
            );

            // Add some dummy stock if none exists
            const count = await Inventory.countDocuments({ productId: product._id });
            if (count === 0) {
                await Inventory.create({
                    productId: product._id,
                    content: `DATA_SAMPLE_FOR_${product.name.replace(/\s+/g, '_')}_KEY_123456`,
                });
            }
        }

        console.log('✅ Đã nạp dữ liệu mẫu thành công!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Lỗi Seeding:', error);
        process.exit(1);
    }
}

seed();
