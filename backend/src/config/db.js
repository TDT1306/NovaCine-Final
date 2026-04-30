const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/novacine');

        const host = mongoose.connection && mongoose.connection.host ? mongoose.connection.host : 'mocked';
        console.log(`🚀 MongoDB Connected: ${host}`);
    } catch (error) {
        console.error(`❌ Error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;
