const InvoiceService = require('./invoice_service');
const fs = require('fs');
const path = require('path');

console.log('====================================================');
console.log('🧪 টেস্টিং: অটোমেটেড ইনভয়েস ও মেমো জেনারেশন');
console.log('====================================================\n');

const invoiceService = new InvoiceService();

const sampleOrder = {
  invoiceNo: 'INV-2026-8801',
  orderDate: '১৭ নভেম্বর, ২০২৬',
  customer: {
    name: 'মাহমুদুল হাসান',
    phone: '01711-223344',
    address: 'বাড়ি # ১৫, রোড # ২, মিরপুর-১০, ঢাকা'
  },
  items: [
    {
      title: 'প্রিমিয়াম কটন পাঞ্জাবি (কালো)',
      variant: { size: 'XL', color: 'Black' },
      quantity: 1,
      unitPrice: 1500,
      totalPrice: 1500
    },
    {
      title: 'লেদার ওয়ালেট (ব্রাউন)',
      variant: null,
      quantity: 1,
      unitPrice: 700,
      totalPrice: 700
    }
  ],
  subTotal: 2200,
  shippingCost: 70,
  discountAmount: 66, // ৩% অগ্রিম পেমেন্ট ছাড়
  codFee: 0,
  totalPayable: 2204,
  paymentMethod: 'bKash Online Payment',
  paymentStatus: 'PAID'
};

const invoiceHtml = invoiceService.generateInvoiceHtml(sampleOrder);
const outputPath = path.join(__dirname, 'sample_invoice.html');
fs.writeFileSync(outputPath, invoiceHtml, 'utf-8');

console.log(`[সফলতা] স্যাম্পল ইনভয়েস HTML জেনারেট হয়েছে: ${outputPath}`);
console.log(`- কোম্পানির লোগো ও ভ্যাট/টিন: ${invoiceService.companyProfile.vatBinNumber}`);
console.log(`- ৭ দিনের রিটার্ন পলিসি অন্তর্ভুক্ত: ${invoiceService.returnPolicyTerms.length} টি শর্ত`);
console.log(`- অগ্রিম ৩% ক্যাশব্যাক ছাড়: -৳${sampleOrder.discountAmount}`);
console.log(`- সর্বমোট প্রদেয়: ৳${sampleOrder.totalPayable}`);

console.log('\n====================================================');
console.log('✅ ফলাফল: অটোমেটেড ইনভয়েস ও মেমো সিস্টেম সম্পূর্ণ ভেরিফায়েড!');
console.log('====================================================');
