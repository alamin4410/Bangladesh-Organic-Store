/**
 * Email & Proposal Automation Service
 * Full-Stack Client Communication & Transactional Invoices
 * Supports Resend API when RESEND_API_KEY is configured, with structured simulation fallback.
 */

const https = require('https');
const { loadBackendEnv } = require('../utils/envLoader');

loadBackendEnv();

class EmailAutomationService {
  constructor() {
    this.sender = process.env.STORE_SENDER_EMAIL || 'hello.alaminmedia@gmail.com';
  }

  async dispatchEmail({ to, subject, html }) {
    if (!to) return { success: false, reason: 'Recipient email missing' };

    const resendKey = process.env.RESEND_API_KEY || '';
    if (resendKey) {
      const payload = JSON.stringify({
        from: this.sender,
        to: [to],
        subject,
        html
      });
      return new Promise((resolve) => {
        const req = https.request(
          'https://api.resend.com/emails',
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${resendKey}`,
              'Content-Type': 'application/json',
              'Content-Length': Buffer.byteLength(payload)
            }
          },
          (res) => {
            let body = '';
            res.on('data', (c) => (body += c));
            res.on('end', () => {
              try {
                const json = JSON.parse(body || '{}');
                resolve({
                  success: res.statusCode >= 200 && res.statusCode < 300,
                  mode: 'resend_live',
                  statusCode: res.statusCode,
                  response: json
                });
              } catch {
                resolve({ success: false, mode: 'resend_live', statusCode: res.statusCode });
              }
            });
          }
        );
        req.setTimeout(8000, () => {
          req.destroy();
          resolve({ success: false, mode: 'resend_live', error: 'TIMEOUT' });
        });
        req.on('error', (err) => resolve({ success: false, mode: 'resend_live', error: err.message }));
        req.write(payload);
        req.end();
      });
    }

    return {
      success: true,
      simulated: true,
      mode: 'SIMULATION',
      email: { from: this.sender, to, subject, html }
    };
  }

  async sendOrderConfirmationEmail(order, invoiceHtml) {
    const email = order?.customer?.email;
    if (!email) {
      return { success: false, skipped: true, reason: 'No customer email provided' };
    }
    return this.dispatchEmail({
      to: email,
      subject: `অর্ডার কনফার্মেশন ও ইনভয়েস #${order.orderId} - Bangladesh Organic Store`,
      html: invoiceHtml
    });
  }

  async sendClientProposal(clientEmail, clientName, serviceName, estimatedCost) {
    console.log(`[Email Automation] Generating proposal for ${clientName} (${clientEmail})...`);
    const subject = `Alamin AI Automation - প্রপোজাল ও সার্ভিস কোটেশন (${serviceName})`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">
        <h2 style="color: #2563eb;">Alamin AI Automation</h2>
        <p>প্রিয় <strong>${clientName}</strong>,</p>
        <p>আমাদের সাথে যোগাযোগ করার জন্য ধন্যবাদ। আপনার চাহিদা অনুযায়ী <strong>${serviceName}</strong> প্রজেক্টের প্রাথমিক প্রপোজাল তৈরি করা হয়েছে।</p>
        <div style="background: #f8fafc; padding: 15px; border-radius: 8px; margin: 15px 0;">
          <p style="margin: 5px 0;"><strong>সার্ভিস:</strong> ${serviceName}</p>
          <p style="margin: 5px 0;"><strong>আনুমানিক বাজেট:</strong> ${estimatedCost} ৳</p>
          <p style="margin: 5px 0;"><strong>ডেলিভারি সময়সীমা:</strong> ৩-৫ কর্মদিবস</p>
          <p style="margin: 5px 0;"><strong>সাপোর্ট:</strong> ২৪/৭ এআই মনিটরিং ও গ্যারান্টি</p>
        </div>
        <p>বিস্তারিত আলোচনা বা মিটিং বুকিংয়ের জন্য এই ইমেইলে রিপ্লাই দিন অথবা আমাদের হোয়াটসঅ্যাপে যোগাযোগ করুন।</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 12px; color: #64748b;">Alamin AI Automation | Transforming Businesses with AI Agents</p>
      </div>
    `;
    const result = await this.dispatchEmail({ to: clientEmail, subject, html });
    return { ...result, email: { to: clientEmail, subject, html } };
  }
}

module.exports = new EmailAutomationService();
