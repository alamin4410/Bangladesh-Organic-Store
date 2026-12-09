/**
 * Courier Automation Service (Steadfast / Pathao Sandbox & Production Engine)
 */

const https = require('https');
const { loadBackendEnv } = require('./utils/envLoader');

loadBackendEnv();

class CourierService {
  constructor(isTestMode = process.env.COURIER_TEST_MODE !== 'false') {
    this.isTestMode = Boolean(isTestMode);
    this.apiKey = process.env.STEADFAST_API_KEY || '';
    this.secretKey = process.env.STEADFAST_SECRET_KEY || '';
    this.baseUrl = 'https://portal.steadfast.com.bd/api/v1';
  }

  requestSteadfast(endpoint, method = 'GET', data = null) {
    return new Promise((resolve, reject) => {
      const payload = data ? JSON.stringify(data) : null;
      const url = new URL(`${this.baseUrl}/${endpoint.replace(/^\//, '')}`);
      let settled = false;

      const req = https.request(
        url,
        {
          method,
          headers: {
            'Api-Key': this.apiKey,
            'Secret-Key': this.secretKey,
            'Content-Type': 'application/json',
            ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {})
          }
        },
        (res) => {
          let raw = '';
          res.on('data', (c) => (raw += c));
          res.on('end', () => {
            if (settled) return;
            settled = true;
            try {
              const json = JSON.parse(raw || '{}');
              if (res.statusCode >= 400) {
                reject(new Error(json.message || `Steadfast HTTP ${res.statusCode}`));
              } else {
                resolve(json);
              }
            } catch (e) {
              reject(e);
            }
          });
        }
      );

      req.setTimeout(10000, () => {
        if (settled) return;
        settled = true;
        req.destroy(new Error('Steadfast API timeout'));
      });
      req.on('error', (err) => {
        if (settled) return;
        settled = true;
        reject(err);
      });
      if (payload) req.write(payload);
      req.end();
    });
  }

  async createParcelBooking(orderDetails) {
    const {
      orderNumber,
      customerName,
      phone,
      address,
      codAmount = 0,
      carrier = 'Steadfast',
      note = ''
    } = orderDetails;

    if (this.isTestMode || !this.apiKey || !this.secretKey) {
      const prefix = String(carrier).toLowerCase().includes('pathao') ? 'MOCK-PTH-' : 'MOCK-ST-';
      const mockConsignmentId = `${prefix}${Math.floor(100000 + Math.random() * 900000)}`;
      return {
        success: true,
        mode: 'TEST_SANDBOX',
        courier: `${carrier} Courier (Simulated)`,
        consignmentId: mockConsignmentId,
        trackingCode: mockConsignmentId,
        trackingUrl: `https://steadfast.com.bd/t/${mockConsignmentId}`,
        codAmount: Number(codAmount) || 0,
        status: 'IN_REVIEW',
        message: '✅ টেস্ট মোডে পার্সেল সফলভাবে এন্ট্রি হয়েছে! কোনো চার্জ কাটা হয়নি।'
      };
    }

    const res = await this.requestSteadfast('create_order', 'POST', {
      invoice: orderNumber,
      recipient_name: customerName,
      recipient_phone: phone,
      recipient_address: address,
      cod_amount: Number(codAmount) || 0,
      note
    });

    const cid = res.consignment?.consignment_id || res.consignment?.tracking_code;
    const tCode = res.consignment?.tracking_code || cid;
    return {
      success: res.status === 200 || Boolean(cid),
      mode: 'PRODUCTION',
      courier: 'Steadfast Courier',
      consignmentId: cid,
      trackingCode: tCode,
      trackingUrl: `https://steadfast.com.bd/t/${tCode}`,
      codAmount: Number(codAmount) || 0,
      status: res.consignment?.status || 'in_review',
      raw: res
    };
  }

  async getDeliveryStatus(consignmentId) {
    if (!this.isTestMode && this.apiKey && this.secretKey && !String(consignmentId).startsWith('MOCK-')) {
      const res = await this.requestSteadfast(`status_by_trackingcode/${encodeURIComponent(consignmentId)}`, 'GET');
      return {
        consignmentId,
        status: res.delivery_status || 'IN_TRANSIT',
        mode: 'PRODUCTION',
        lastUpdate: new Date().toISOString()
      };
    }

    return {
      consignmentId,
      status: 'DELIVERED',
      mode: 'TEST_SANDBOX',
      lastUpdate: new Date().toISOString()
    };
  }
}

module.exports = CourierService;
