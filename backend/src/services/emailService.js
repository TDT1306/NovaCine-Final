const nodemailer = require('nodemailer');
const QRCode = require('qrcode');

class EmailService {
    constructor() {
        this.initTransporter();
    }

    async initTransporter() {
        if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
            this.transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS
                }
            });
            console.log('📧 SMTP Transporter initialized (Real)');
        } else {
            // Use Ethereal for testing if no env vars are set
            const testAccount = await nodemailer.createTestAccount();
            this.transporter = nodemailer.createTransport({
                host: 'smtp.ethereal.email',
                port: 587,
                secure: false,
                auth: {
                    user: testAccount.user,
                    pass: testAccount.pass
                }
            });
            console.log(`📧 Ethereal Test Account created for ticketing: ${testAccount.user}`);
        }
    }

    /**
     * Gửi vé điện tử cho khách hàng
     */
    async sendTicketEmail(userEmail, bookingData) {
        if (!this.transporter) await this.initTransporter();

        try {
            // Generate real QR Code data URI from bookingId
            const qrDataUrl = await QRCode.toDataURL(bookingData.bookingId || 'TEST_BOOKING');

            const html = `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 650px; margin: 0 auto; background-color: #0a0a0a; color: #fff; border-radius: 16px; overflow: hidden; border: 1px solid #222; box-shadow: 0 20px 40px rgba(0,0,0,0.5);">
                <div style="background: linear-gradient(135deg, #E8001E, #8b0000); padding: 30px; text-align: center; border-bottom: 3px solid #ff4b4b;">
                    <h1 style="margin: 0; color: #fff; font-size: 32px; font-weight: 900; letter-spacing: 4px; text-shadow: 0 2px 4px rgba(0,0,0,0.3);">NOVACINE</h1>
                    <p style="margin: 5px 0 0 0; color: #ffcccc; font-size: 11px; letter-spacing: 6px; text-transform: uppercase;">Cinematic Experience</p>
                </div>
                
                <div style="padding: 40px;">
                    <h2 style="color: #fff; margin-top: 0; font-size: 24px; font-weight: 800;">Xin chào tín đồ điện ảnh! 🎬</h2>
                    <p style="color: #ccc; line-height: 1.8; font-size: 15px;">Chúc mừng bạn đã đặt vé thành công tại <strong>NovaCine</strong>. Đây là vé điện tử của bạn, vui lòng xuất trình mã QR này cho nhân viên soát vé trước khi vào rạp nhé.</p>
                    
                    <div style="background-color: #141414; border-left: 4px solid #E8001E; padding: 25px; margin: 30px 0; border-radius: 8px; border-top: 1px solid #222; border-right: 1px solid #222; border-bottom: 1px solid #222;">
                        <h3 style="margin: 0 0 20px 0; color: #E8001E; font-size: 22px; font-weight: 900; text-transform: uppercase;">${bookingData.movieTitle}</h3>
                        
                        <div style="display: flex; flex-direction: column; gap: 12px;">
                            <div style="display: flex; justify-content: space-between; border-bottom: 1px dashed #333; padding-bottom: 10px;">
                                <span style="color: #888; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Cụm Rạp</span>
                                <strong style="color: #fff; font-size: 14px;">${bookingData.cinemaName}</strong>
                            </div>
                            <div style="display: flex; justify-content: space-between; border-bottom: 1px dashed #333; padding-bottom: 10px;">
                                <span style="color: #888; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Suất Chiếu</span>
                                <strong style="color: #fff; font-size: 14px;">${bookingData.showtime}</strong>
                            </div>
                            <div style="display: flex; justify-content: space-between; border-bottom: 1px dashed #333; padding-bottom: 10px;">
                                <span style="color: #888; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Số Ghế</span>
                                <strong style="color: #E8001E; font-size: 16px; font-weight: 900;">${bookingData.seats.join(', ')}</strong>
                            </div>
                            <div style="display: flex; justify-content: space-between; padding-top: 5px;">
                                <span style="color: #888; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Tổng Thanh Toán</span>
                                <strong style="color: #fff; font-size: 16px;">${bookingData.totalAmount?.toLocaleString() || 0} VNĐ</strong>
                            </div>
                        </div>
                    </div>
                    
                    <div style="text-align: center; margin-top: 40px; padding: 20px; background: rgba(255,255,255,0.02); border-radius: 12px; border: 1px solid rgba(255,255,255,0.05);">
                        <p style="color: #888; font-size: 11px; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 2px;">Quét mã này tại cửa kiểm soát</p>
                        <div style="background: #fff; padding: 15px; display: inline-block; border-radius: 12px; box-shadow: 0 10px 25px rgba(232,0,30,0.2);">
                            <img src="${qrDataUrl}" alt="Ticket QR Code" style="width: 200px; height: 200px; display: block;" />
                        </div>
                        <p style="color: #E8001E; font-weight: 900; margin-top: 20px; font-size: 16px; letter-spacing: 3px;">MÃ VÉ: ${(bookingData.bookingId || '12345678').substring(0, 8).toUpperCase()}</p>
                    </div>
                </div>
                
                <div style="background-color: #050505; padding: 25px; text-align: center; border-top: 1px solid #1a1a1a;">
                    <p style="color: #555; font-size: 12px; margin: 0 0 10px 0; line-height: 1.5;">Trải nghiệm của bạn là ưu tiên hàng đầu của chúng tôi.<br/>Nếu cần hỗ trợ, vui lòng liên hệ hotline: <strong>1900 8888</strong></p>
                    <p style="color: #444; font-size: 10px; margin: 0; text-transform: uppercase; letter-spacing: 1px;">© 2026 NovaCine Vietnam. All rights reserved.</p>
                </div>
            </div>
            `;

            const mailOptions = {
                from: `"NovaCine Box Office" <noreply@novacine.vn>`,
                to: userEmail,
                subject: `🎟️ Vé Xem Phim: ${bookingData.movieTitle}`,
                html: html
            };

            const info = await this.transporter.sendMail(mailOptions);
            console.log(`📧 Ticket Email sent to ${userEmail}`);
            
            // If using Ethereal, log the preview URL for the user to click
            if (info.messageId && nodemailer.getTestMessageUrl(info)) {
                console.log(`\n=============================================================`);
                console.log(`🔍 [DEMO TICKETING] CLICK TO VIEW THE TICKET EMAIL:`);
                console.log(`👉 ${nodemailer.getTestMessageUrl(info)}`);
                console.log(`=============================================================\n`);
            }
        } catch (error) {
            console.error('❌ Email Sending Error:', error);
        }
    }
}

module.exports = new EmailService();
