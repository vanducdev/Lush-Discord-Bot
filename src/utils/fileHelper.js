const fs = require('fs');
const path = require('path');
const os = require('os');

/**
 * Creates a temporary text file for delivery.
 * @param {string} content - The items to put in the file
 * @param {string} orderId - The Order ID for the filename
 * @returns {string} - Absolute path to the created file
 */
function createDeliveryFile(content, orderId) {
    const tempDir = path.join(process.cwd(), 'temp_delivery');
    if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir);
    }

    const fileName = `TrietBot_Order_${orderId}.txt`;
    const filePath = path.join(tempDir, fileName);

    const header = `==========================================\n` +
                   `   TRIETBOT AUTOMATED SHOP - DELIVERY   \n` +
                   `==========================================\n` +
                   `Mã đơn hàng: ${orderId}\n` +
                   `Ngày giao: ${new Date().toLocaleString('vi-VN')}\n` +
                   `==========================================\n\n` +
                   `NỘI DUNG SẢN PHẨM:\n` +
                   `------------------------------------------\n` +
                   `${content}\n` +
                   `------------------------------------------\n\n` +
                   `Cảm ơn bạn đã tin tưởng sử dụng TrietBot!\n` +
                   `Hỗ trợ: /ticket create hoặc liên hệ Admin.\n`;

    fs.writeFileSync(filePath, header);
    return filePath;
}

/**
 * Removes temporary file after delivery.
 * @param {string} filePath 
 */
function deleteTempFile(filePath) {
    try {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    } catch (error) {
        console.error('Error deleting temp file:', error);
    }
}

module.exports = { createDeliveryFile, deleteTempFile };
