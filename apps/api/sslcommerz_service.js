/**
 * ==============================================================================
 * এসএসএলকমার্জ পেমেন্ট গেটওয়ে সার্ভিস (SSLCommerz Payment Gateway Module)
 * ==============================================================================
 */

const https = require('https');
const { loadBackendEnv } = require('./utils/envLoader');

loadBackendEnv();

class SSLCommerzService {
  constructor(isSandbox = process.env.SSLC_IS_SANDBOX !== 'false') {
    this.isSandbox = Boolean(isSandbox);
    this.storeId = process.env.SSLC_STORE_ID || '';
    this.storePassword = process.env.SSLC_STORE_PASSWORD || '';

    this.sessionUrl = this.isSandbox
      ? 'https://sandbox.sslcommerz.com/gwprocess/v4/api.php'
      : 'https://securepay.sslcommerz.com/gwprocess/v4/api.php';

    this.validatorUrl = this.isSandbox
      ? 'https://sandbox.sslcommerz.com/validator/api/validationserverAPI.php'
      : 'https://securepay.sslcommerz.com/validator/api/validationserverAPI.php';
  }

  postForm(urlString, paramsObj) {
    return new Promise((resolve, reject) => {
      const body = new URLSearchParams(paramsObj).toString();
      const url = new URL(urlString);
      let settled = false;

      const req = https.request(
        url,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Content-Length': Buffer.byteLength(body)
          }
        },
        (res) => {
          let raw = '';
          res.on('data', (c) => (raw += c));
          res.on('end', () => {
            if (settled) return;
            settled = true;
            try {
              resolve(JSON.parse(raw || '{}'));
            } catch (err) {
              reject(err);
            }
          });
        }
      );

      req.setTimeout(10000, () => {
        if (settled) return;
        settled = true;
        req.destroy(new Error('SSLCommerz API timeout'));
      });

      req.on('error', (err) => {
        if (settled) return;
        settled = true;
        reject(err);
      });

      req.write(body);
      req.end();
    });
  }

  async initiatePayment(orderData) {
    const {
      orderId,
      discountAmount = 0,
      totalPayable,
      customer = {},
      baseUrl = process.env.PUBLIC_BASE_URL || 'http://localhost:5000'
    } = orderData;

    if (!this.storeId || !this.storePassword) {
      if (!this.isSandbox) {
        return {
          success: false,
          mode: 'PRODUCTION',
          message: 'SSLCommerz live store credentials (SSLC_STORE_ID / SSLC_STORE_PASSWORD) are missing.'
        };
      }

      const mockSessionKey = `SSLC-SES-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const mockGatewayUrl = `${baseUrl}/api/payment/sslcommerz/sandbox-checkout?orderId=${encodeURIComponent(orderId)}&amount=${encodeURIComponent(totalPayable)}&session=${mockSessionKey}`;

      return {
        success: true,
        mode: 'SANDBOX_SIMULATION',
        status: 'SUCCESS',
        sessionKey: mockSessionKey,
        GatewayPageURL: mockGatewayUrl,
        payableAmount: totalPayable,
        discountApplied: discountAmount,
        currency: 'BDT',
        message: '✅ এসএসএলকমার্জ টেস্ট সেশন সফলভাবে তৈরি হয়েছে! কাস্টমার এই লিংকে গিয়ে বিকাশ/কার্ডে পে করবেন।'
      };
    }

    // Real SSLCommerz API call when storeId & storePassword are configured
    const params = {
      store_id: this.storeId,
      store_passwd: this.storePassword,
      total_amount: String(totalPayable),
      currency: 'BDT',
      tran_id: orderId,
      success_url: `${baseUrl}/api/payment/sslcommerz/success`,
      fail_url: `${baseUrl}/api/payment/sslcommerz/fail`,
      cancel_url: `${baseUrl}/api/payment/sslcommerz/cancel`,
      ipn_url: `${baseUrl}/api/payment/sslcommerz/ipn`,
      shipping_method: 'Courier',
      product_name: 'Bangladesh Organic Store Order',
      product_category: 'Organic Food',
      product_profile: 'general',
      cus_name: customer.name || 'Customer',
      cus_email: customer.email || 'hello.alaminmedia@gmail.com',
      cus_add1: customer.address || 'Dhaka',
      cus_city: 'Dhaka',
      cus_country: 'Bangladesh',
      cus_phone: customer.phone || '01700000000',
      ship_name: customer.name || 'Customer',
      ship_add1: customer.address || 'Dhaka',
      ship_city: 'Dhaka',
      ship_country: 'Bangladesh'
    };

    const json = await this.postForm(this.sessionUrl, params);
    if (json.status === 'SUCCESS' && json.GatewayPageURL) {
      return {
        success: true,
        mode: this.isSandbox ? 'SANDBOX_LIVE' : 'PRODUCTION',
        status: 'SUCCESS',
        sessionKey: json.sessionkey,
        GatewayPageURL: json.GatewayPageURL,
        payableAmount: totalPayable,
        discountApplied: discountAmount,
        currency: 'BDT',
        message: '✅ এসএসএলকমার্জ পেমেন্ট সেশন তৈরি হয়েছে।'
      };
    }

    return {
      success: false,
      mode: this.isSandbox ? 'SANDBOX_LIVE' : 'PRODUCTION',
      message: json.failedreason || 'Failed to initiate SSLCommerz session.'
    };
  }

  async validateTransaction(valId, expectedAmount) {
    if (!this.storeId || !this.storePassword) {
      if (!this.isSandbox) {
        return { isValid: false, message: 'লাইভ ক্রেডেনশিয়াল কনফিগার প্রয়োজন।' };
      }
      return {
        isValid: true,
        mode: 'SANDBOX_SIMULATION',
        status: 'VALID',
        valId,
        bankTranId: `BANK-TXN-${Date.now()}`,
        cardType: 'BKASH-MobileBanking',
        amount: expectedAmount,
        currency: 'BDT',
        verifiedAt: new Date().toISOString(),
        message: '✅ এসএসএলকমার্জের মাধ্যমে পেমেন্ট শতভাগ নিশ্চিত ও ভেরিফায়েড হয়েছে।'
      };
    }

    const query = new URLSearchParams({
      val_id: valId,
      store_id: this.storeId,
      store_passwd: this.storePassword,
      format: 'json'
    });

    return new Promise((resolve) => {
      const req = https.get(`${this.validatorUrl}?${query.toString()}`, (res) => {
        let raw = '';
        res.on('data', (c) => (raw += c));
        res.on('end', () => {
          try {
            const json = JSON.parse(raw || '{}');
            const amountMatches = Number(json.amount) >= Number(expectedAmount || 0);
            const validStatus = json.status === 'VALID' || json.status === 'VALIDATED';
            resolve({
              isValid: validStatus && amountMatches,
              mode: this.isSandbox ? 'SANDBOX_LIVE' : 'PRODUCTION',
              status: json.status,
              valId,
              bankTranId: json.bank_tran_id,
              cardType: json.card_type,
              amount: Number(json.amount),
              currency: json.currency || 'BDT',
              verifiedAt: new Date().toISOString(),
              message: validStatus && amountMatches
                ? '✅ পেমেন্ট ভ্যালিডেট সম্পন্ন।'
                : '⚠️ ট্রানজেকশন ভ্যালিডেশন ব্যর্থ বা পরিমাণ অমিল।'
            });
          } catch (err) {
            resolve({ isValid: false, message: err.message });
          }
        });
      });
      req.setTimeout(8000, () => {
        req.destroy();
        resolve({ isValid: false, message: 'Validation request timed out' });
      });
      req.on('error', (err) => resolve({ isValid: false, message: err.message }));
    });
  }
}

module.exports = SSLCommerzService;
