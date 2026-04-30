const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function seedAdmin() {
  try {
    // Kết nối MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/web_xem_phim');
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    // Admin credentials
    const adminUsername = 'admin';
    const adminEmail = 'admin@novacine.com';
    const adminPassword = 'admin123456'; // Thay đổi mật khẩu sau khi đăng nhập lần đầu!

    // Kiểm tra admin đã tồn tại
    const existingAdmin = await usersCollection.findOne({ username: adminUsername });
    if (existingAdmin) {
      console.log('⚠️  Admin đã tồn tại!');
      console.log(`   Username: ${existingAdmin.username}`);
      console.log(`   Email: ${existingAdmin.email}`);
      process.exit(0);
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    // Tạo admin document
    const result = await usersCollection.insertOne({
      username: adminUsername,
      email: adminEmail,
      password: hashedPassword,
      role: 'ADMIN',
      phoneNumber: '0123456789',
      createdAt: new Date(),
    });

    console.log('✅ Admin tài khoản đã được tạo thành công!');
    console.log('');
    console.log('📝 Chi tiết đăng nhập:');
    console.log(`   Username: ${adminUsername}`);
    console.log(`   Email: ${adminEmail}`);
    console.log(`   Password: ${adminPassword}`);
    console.log('');
    console.log('⚠️  Lưu ý: Thay đổi mật khẩu sau khi đăng nhập lần đầu!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi khi tạo admin:', error.message);
    process.exit(1);
  }
}

seedAdmin();
