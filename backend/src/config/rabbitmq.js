const amqp = require('amqplib');

let channel;

const connectRabbitMQ = async () => {
    try {
        const connection = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://localhost');
        channel = await connection.createChannel();
        
        // Thiết lập Dead Letter Exchange (DLX)
        const exchange = 'order_dlx';
        const queue = 'order_hold_queue';
        const deadLetterQueue = 'order_cancel_queue';

        await channel.assertExchange(exchange, 'direct', { durable: true });
        
        // Hàng đợi chờ 10 phút
        await channel.assertQueue(queue, {
            durable: true,
            arguments: {
                'x-dead-letter-exchange': exchange,
                'x-dead-letter-routing-key': 'order_cancel',
                'x-message-ttl': 600000 // 10 phút
            }
        });

        // Hàng đợi xử lý hủy đơn sau khi hết hạn
        await channel.assertQueue(deadLetterQueue, { durable: true });
        await channel.bindQueue(deadLetterQueue, exchange, 'order_cancel');

        console.log('🐇 RabbitMQ Connected & Queues Initialized');
        
        return channel;
    } catch (error) {
        console.error('❌ RabbitMQ Connection Error:', error);
    }
};

const getChannel = () => channel;

module.exports = { connectRabbitMQ, getChannel };
