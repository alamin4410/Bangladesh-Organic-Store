/**
 * ==============================================================================
 * অটোমেটেড ইনভয়েস জেনারেশন সার্ভিস (Automated Invoice Module)
 * ==============================================================================
 * 
 * এই ফাইলের মূল কাজ:
 * ১. কাস্টমার সফলভাবে অর্ডার করার পর একটি প্রফেশনাল ডিজিটাল ইনভয়েস (মেমো) তৈরি করা।
 * ২. এতে স্বয়ংক্রিয়ভাবে কোম্পানির নাম, লোগো, ভ্যাট/টিন (BIN/TIN) নম্বর যুক্ত থাকবে।
 * ৩. কাস্টমারের নাম, ফোন, ঠিকানা ও কেনা পণ্যের ভ্যারিয়েন্ট (সাইজ, কালার) তালিকা থাকবে।
 * ৪. অনলাইনে পেমেন্ট করলে ৩% ছাড় অথবা ক্যাশ অন ডেলিভারিতে ১০ টাকা ফি স্পষ্টভাবে দেখাবে।
 * ৫. চালানের নিচে ৭ দিনের রিটার্ন পলিসির শর্তাবলী থাকবে যাতে ভবিষ্যতে কোনো বিরোধ না হয়।
 */

class InvoiceService {
  constructor() {
    // প্ল্যাটফর্ম বা কোম্পানির মূল আইনি তথ্য
    this.companyProfile = {
      name: "বাংলাদেশ অর্গানিক স্টোর (Bangladesh Organic Store)",
      logoUrl: "/images/brand_logo_8k.png",
      address: "গুলশান-১, ঢাকা - ১২১২, বাংলাদেশ",
      supportPhone: "+880 1613-295859",
      supportEmail: "hello.alaminmedia@gmail.com",
      vatBinNumber: "BIN: 001234567-0101 (ভ্যাট ও কাস্টমস নিবন্ধিত)",
      tinNumber: "TIN: 123456789012"
    };

    // রিটার্ন ও রিফান্ড নীতিমালার আইনি শর্তাবলী
    this.returnPolicyTerms = [
      "পণ্য ডেলিভারি পাওয়ার পর আনবক্সিং করার স্পষ্ট ভিডিও ধারণ করার অনুরোধ করা হচ্ছে।",
      "ভুল বা ক্ষতিগ্রস্ত পণ্য পেলে ডেলিভারির সর্বোচ্চ ৭২ ঘণ্টার মধ্যে হেল্পলাইনে যোগাযোগ করতে হবে।",
      "পণ্যের অরিজিনাল ট্যাগ, ইনট্যাক্ট বক্স ও ইনভয়েস মেমো অক্ষত অবস্থায় ফেরত পাঠাতে হবে।",
      "যথাযথ কারণে রিটার্ন গৃহীত হলে ৩-৫ কার্যদিবসের মধ্যে পূর্ণ রিফান্ড নিশ্চিত করা হবে।"
    ];
  }

  /**
   * অর্ডারের ডেটা থেকে রেডি-টু-প্রিন্ট প্রফেশনাল HTML ইনভয়েস তৈরি
   * @param {Object} orderData 
   */
  generateInvoiceHtml(orderData) {
    const invoiceNo = orderData.invoiceNo || orderData.orderNumber || orderData.orderId || 'INV-N/A';
    const orderDate = orderData.orderDate || orderData.createdAt || new Date().toLocaleDateString('bn-BD');
    const customer = orderData.customer || { name: 'Customer', phone: '-', address: '-' };
    const items = Array.isArray(orderData.items) ? orderData.items : [];
    const subTotal = Number(orderData.subTotal || 0);
    const shippingCost = Number(orderData.shippingCost || 0);
    const discountAmount = Number(orderData.discountAmount ?? orderData.discount ?? 0);
    const codFee = Number(orderData.codFee ?? 0);
    const totalPayable = Number(orderData.totalPayable ?? orderData.grandTotal ?? 0);
    const paymentMethod = orderData.paymentMethod || 'COD';
    const paymentStatus = orderData.paymentStatus || (paymentMethod === 'ONLINE' ? 'PENDING' : 'COD_UNPAID');

    const itemsRows = items.map((item, index) => {
      const qty = Number(item.quantity ?? item.qty ?? 1);
      const unitPrice = Number(item.unitPrice ?? item.price ?? 0);
      const totalPrice = Number(item.totalPrice ?? item.total ?? (unitPrice * qty));
      const variantHtml = item.variant
        ? (typeof item.variant === 'string'
            ? `<br><small style="color: #6b7280;">ভ্যারিয়েন্ট: ${item.variant}</small>`
            : `<br><small style="color: #6b7280;">ভ্যারিয়েন্ট: সাইজ ${item.variant.size || 'N/A'}, কালার: ${item.variant.color || 'N/A'}</small>`)
        : '';
      return `
      <tr style="border-bottom: 1px solid #e5e7eb;">
        <td style="padding: 10px; text-align: center; color: #4b5563;">${index + 1}</td>
        <td style="padding: 10px; font-weight: 500; color: #111827;">
          ${item.title}
          ${variantHtml}
        </td>
        <td style="padding: 10px; text-align: center; color: #4b5563;">${qty}</td>
        <td style="padding: 10px; text-align: right; color: #4b5563;">৳${unitPrice}</td>
        <td style="padding: 10px; text-align: right; font-weight: 600; color: #111827;">৳${totalPrice}</td>
      </tr>
    `;
    }).join('');

    return `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8">
  <title>ইনভয়েস - ${invoiceNo}</title>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 20px; color: #1f2937; background: #f9fafb; }
    .invoice-card { max-width: 800px; margin: 0 auto; background: #ffffff; padding: 35px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); border: 1px solid #e5e7eb; }
    .header { display: flex; justify-content: space-between; border-bottom: 2px solid #3b82f6; padding-bottom: 20px; }
    .company-info h2 { margin: 0 0 5px 0; color: #1e3a8a; }
    .company-info p { margin: 2px 0; font-size: 13px; color: #4b5563; }
    .invoice-meta { text-align: right; }
    .invoice-badge { display: inline-block; padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: bold; background: #dbeafe; color: #1e40af; }
    .bill-to { margin-top: 25px; padding: 15px; background: #f3f4f6; border-radius: 8px; font-size: 14px; }
    table { width: 100%; border-collapse: collapse; margin-top: 25px; font-size: 14px; }
    th { background: #f8fafc; padding: 12px; text-align: left; border-bottom: 2px solid #cbd5e1; font-weight: 600; color: #334155; }
    .totals { margin-top: 20px; display: flex; justify-content: flex-end; }
    .totals table { width: 320px; font-size: 14px; }
    .totals td { padding: 6px 12px; }
    .policy-box { margin-top: 30px; padding: 15px; border-left: 4px solid #f59e0b; background: #fffbeb; font-size: 12px; border-radius: 4px; }
    .policy-box h4 { margin: 0 0 6px 0; color: #b45309; }
  </style>
</head>
<body>
  <div class="invoice-card">
    <div class="header">
      <div class="company-info">
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 8px;">
          <img src="${this.companyProfile.logoUrl}" alt="Brand Logo" style="height: 46px; width: auto; border-radius: 6px; object-fit: contain;" onerror="this.style.display='none'">
          <h2 style="margin: 0; color: #1e3a8a;">${this.companyProfile.name}</h2>
        </div>
        <p>${this.companyProfile.address}</p>
        <p>ফোন: ${this.companyProfile.supportPhone} | ইমেইল: ${this.companyProfile.supportEmail}</p>
        <p><strong>${this.companyProfile.vatBinNumber}</strong></p>
        <p><small>${this.companyProfile.tinNumber}</small></p>
      </div>
      <div class="invoice-meta">
        <span class="invoice-badge">${paymentStatus === 'PAID' ? 'পেমেন্ট সম্পন্ন (PAID)' : 'ক্যাশ অন ডেলিভারি (COD)'}</span>
        <h3 style="margin: 10px 0 5px 0; color: #111827;">ইনভয়েস নং: ${invoiceNo}</h3>
        <p style="margin: 0; font-size: 13px; color: #6b7280;">তারিখ: ${orderDate}</p>
        <p style="margin: 4px 0 0 0; font-size: 13px;">পেমেন্ট মেথড: <strong>${paymentMethod}</strong></p>
      </div>
    </div>

    <div class="bill-to">
      <strong>বিলিং ও শিপিং ঠিকানা:</strong><br>
      নাম: ${customer.name}<br>
      মোবাইল: ${customer.phone}<br>
      ঠিকানা: ${customer.address}
    </div>

    <table>
      <thead>
        <tr>
          <th style="width: 50px; text-align: center;">ক্র.</th>
          <th>পণ্যের বিবরণ</th>
          <th style="width: 70px; text-align: center;">পরিমাণ</th>
          <th style="width: 100px; text-align: right;">একক মূল্য</th>
          <th style="width: 120px; text-align: right;">মোট মূল্য</th>
        </tr>
      </thead>
      <tbody>
        ${itemsRows}
      </tbody>
    </table>

    <div class="totals">
      <table>
        <tr>
          <td>সাব-টোটাল:</td>
          <td style="text-align: right; font-weight: 500;">৳${subTotal}</td>
        </tr>
        <tr>
          <td>ডেলিভারি চার্জ:</td>
          <td style="text-align: right; font-weight: 500;">৳${shippingCost}</td>
        </tr>
        ${discountAmount > 0 ? `
        <tr style="color: #16a34a;">
          <td>অগ্রিম পেমেন্ট ছাড় (৩%):</td>
          <td style="text-align: right; font-weight: 600;">-৳${discountAmount}</td>
        </tr>` : ''}
        ${codFee > 0 ? `
        <tr style="color: #dc2626;">
          <td>ক্যাশ অন ডেলিভারি ফি:</td>
          <td style="text-align: right; font-weight: 500;">+৳${codFee}</td>
        </tr>` : ''}
        <tr style="border-top: 2px solid #e5e7eb; font-size: 16px; font-weight: bold; color: #1e3a8a;">
          <td style="padding-top: 10px;">সর্বমোট প্রদেয়:</td>
          <td style="padding-top: 10px; text-align: right;">৳${totalPayable}</td>
        </tr>
      </table>
    </div>

    <div class="policy-box">
      <h4>রিটার্ন ও রিফান্ড নীতিমালার সাধারণ শর্তাবলী (৭ দিনের পলিসি):</h4>
      <ul style="margin: 0; padding-left: 18px; color: #78350f;">
        ${this.returnPolicyTerms.map(term => `<li>${term}</li>`).join('')}
      </ul>
    </div>
  </div>
</body>
</html>`;
  }
}

module.exports = InvoiceService;
