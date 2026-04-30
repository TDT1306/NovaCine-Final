const mongoose = require('mongoose');
require('dotenv').config();

async function checkAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/web_xem_phim');
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    const admin = await usersCollection.findOne({ username: 'admin' });
    if (admin) {
      console.log('✅ Admin user found:');
      console.log('   ID:', admin._id);
      console.log('   Username:', admin.username);
      console.log('   Email:', admin.email);
      console.log('   Role:', admin.role);
      console.log('   Password hash:', admin.password.substring(0, 20) + '...');
    } else {
      console.log('❌ Admin user not found in database!');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkAdmin();
