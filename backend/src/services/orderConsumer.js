const { getChannel } = require('../config/rabbitmq');
const Booking = require('../models/Booking');

const startOrderConsumer = async () => {
    const channel = getChannel();
    if (!channel) return;

    const cancelQueue = 'order_cancel_queue';
    
    console.log(`📡 Order Cancel Consumer started, listening on ${cancelQueue}`);

    channel.consume(cancelQueue, async (msg) => {
        if (msg !== null) {
            const bookingId = msg.content.toString();
            console.log(`⏰ Checking timeout for booking: ${bookingId}`);

            try {
                const booking = await Booking.findById(bookingId);
                
                if (booking && booking.status === 'PENDING') {
                    // Đã quá 10 phút mà vẫn PENDING -> Chuyển sang EXPIRED
                    booking.status = 'EXPIRED';
                    await booking.save();
                    console.log(`❌ Booking ${bookingId} has EXPIRED and seats released.`);
                }

                channel.ack(msg);
            } catch (error) {
                console.error(`❌ Error processing cancel for booking ${bookingId}:`, error);
                // Nack if error to retry later or send to another error queue
                channel.nack(msg);
            }
        }
    });
};

module.exports = { startOrderConsumer };
