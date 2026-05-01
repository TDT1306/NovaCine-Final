const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, 'Vui lòng cung cấp tên đăng nhập'],
        unique: true,
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Vui lòng cung cấp email'],
        unique: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Email không hợp lệ']
    },
    password: {
        type: String,
        required: [true, 'Vui lòng cung cấp mật khẩu'],
        minlength: 6,
        select: false
    },
    role: {
        type: String,
        enum: ['CLIENT', 'ADMIN'],
        default: 'CLIENT'
    },
    name: {
        type: String,
        trim: true
    },
    avatar: {
        type: String,
        trim: true
    },
    bio: {
        type: String,
        trim: true
    },
    favoriteGenres: [{
        type: String,
        trim: true
    }],
    phoneNumber: {
        type: String,
        trim: true
    },
    novaPoints: {
        type: Number,
        default: 0
    },
    membershipTier: {
        type: String,
        enum: ['MEMBER', 'SILVER', 'GOLD', 'DIAMOND'],
        default: 'MEMBER'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Mã hóa mật khẩu trước khi lưu
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) {
        return next();
    }
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (err) {
        next(err);
    }
});

// Kiểm tra mật khẩu
userSchema.methods.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
