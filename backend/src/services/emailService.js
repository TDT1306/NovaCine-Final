const nodemailer = require('nodemailer');

class EmailService {
    constructor() {
        this.transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
    }

    /**
     * Gửi vé điện tử cho khách hàng
     */
    async sendTicketEmail(userEmail, bookingData) {
        const mailOptions = {
            from: `"NovaCine Cinema" <${process.env.EMAIL_USER}>`,
            to: userEmail,
            subject: `🎟️ Vé Xem Phim Của Bạn: ${bookingData.movieTitle}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 20px;">
                    <h2 style="color: #e8001e; text-align: center;">NOVACINE - CHÚC MỪNG BẠN ĐẶT VÉ THÀNH CÔNG!</h2>
                    <p>Chào bạn, cảm ơn bạn đã lựa chọn NovaCine. Dưới đây là thông tin vé của bạn:</p>
                    <hr/>
                    <p><strong>Phim:</strong> ${bookingData.movieTitle}</p>
                    <p><strong>Rạp:</strong> ${bookingData.cinemaName}</p>
                    <p><strong>Thời gian:</strong> ${bookingData.showtime}</p>
                    <p><strong>Ghế:</strong> ${bookingData.seats.join(', ')}</p>
                    <p><strong>Tổng tiền:</strong> ${bookingData.totalAmount.toLocaleString()} VNĐ</p>
                    <hr/>
                    <div style="text-align: center;">
                        <p><strong>Mã vé (QR Code):</strong></p>
                        <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${bookingData.bookingId}" alt="QR Code"/>
                        <p style="color: #888; font-size: 12px;">Vui lòng đưa mã này cho nhân viên tại quầy để nhận vé.</p>
                    </div>
                </div>
            `
        };

        try {
            if (!process.env.EMAIL_USER) {
                console.log(`\n\n=== 📧 MOCK EMAIL GỬI ĐẾN ${userEmail} ===`);
                console.log(`Tiêu đề: ${mailOptions.subject}`);
                console.log(`Phim: ${bookingData.movieTitle} | Rạp: ${bookingData.cinemaName}`);
                console.log(`Ghế: ${bookingData.seats.join(', ')} | Tổng tiền: ${bookingData.totalAmount}`);
                console.log(`QR Code Link: https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${bookingData.bookingId}`);
                console.log(`====================================================\n\n`);
                return;
            }
            await this.transporter.sendMail(mailOptions);
            console.log(`📧 Email sent to ${userEmail}`);
        } catch (error) {
            console.error('❌ Email Sending Error:', error);
        }
    }
}

module.exports = new EmailService();
