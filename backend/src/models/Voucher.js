const mongoose = require('mongoose');

const voucherSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        uppercase: true
    },
    discountPercent: {
        type: Number,
        required: true,
        min: 1,
        max: 100
    },
    maxUses: {
        type: Number,
        default: 100
    },
    usedCount: {
        type: Number,
        default: 0
    },
    isActive: {
        type: Boolean,
        default: true
    },
    expiresAt: {
        type: Date,
        required: true
    }
});

// Kiểm tra xem voucher còn dùng được không
voucherSchema.methods.isValid = function() {
    if (!this.isActive) return false;
    if (this.usedCount >= this.maxUses) return false;
    if (new Date() > this.expiresAt) return false;
    return true;
};

module.exports = mongoose.model('Voucher', voucherSchema);
