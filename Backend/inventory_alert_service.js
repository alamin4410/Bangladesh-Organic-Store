/**
 * ==============================================================================
 * ইনভেন্টরি ট্র্যাকিং ও লো-স্টক অ্যালার্ট সার্ভিস (Low-Stock Alert & Inventory Engine)
 * ==============================================================================
 * 
 * এই ফাইলের মূল কাজ:
 * ১. প্রতিটি পণ্যের বর্তমান বিক্রি ও অবশিষ্ট স্টক নিখুঁতভাবে হিসাব রাখা।
 * ২. স্টকে থাকা পণ্যের সংখ্যা একটি নির্দিষ্ট থ্রেশহোল্ড (যেমন: ৫ বা ৩টির নিচে) নামলেই 
 *    অ্যাডমিন প্যানেলে লাল রঙের "Warning / Alert" নোটিফিকেশন পাঠানো।
 * ৩. সাধারণ কাস্টমাররা শুধু দেখবে "In Stock" নাকি "Out of Stock"; কিন্তু কয়টা পণ্য 
 *    অবশিষ্ট আছে বা কয়টা বিক্রি হয়েছে তা শুধু অ্যাডমিন দেখতে পাবেন।
 */

class InventoryAlertService {
  constructor(defaultThreshold = 5) {
    this.defaultThreshold = defaultThreshold; // ডিফল্টভাবে ৫টির নিচে নামলে সতর্কবার্তা দেবে
    this.items = new Map(); // variantId -> { title, size, color, currentStock, soldCount, threshold }
  }

  /**
   * ইনভেন্টরিতে নতুন পণ্য বা ভ্যারিয়েন্ট যোগ করা
   */
  registerItem(variantId, details) {
    this.items.set(variantId, {
      id: variantId,
      title: details.title,
      size: details.size || 'Standard',
      color: details.color || 'Standard',
      currentStock: details.initialStock || 0,
      soldCount: 0,
      threshold: details.threshold || this.defaultThreshold
    });
  }

  /**
   * কাস্টমার অর্ডার করার পর স্টক হ্রাস ও বিক্রির হিসাব আপডেট
   * @param {string} variantId 
   * @param {number} quantity 
   */
  recordSale(variantId, quantity) {
    const item = this.items.get(variantId);
    if (!item) return { success: false, message: 'পণ্যটি খুঁজে পাওয়া যায়নি।' };

    if (item.currentStock < quantity) {
      return {
        success: false,
        message: `স্টক শেষ! বাকি আছে মাত্র ${item.currentStock} টি।`,
        isOutOfStock: item.currentStock === 0
      };
    }

    item.currentStock -= quantity;
    item.soldCount += quantity;

    // চেক করা হচ্ছে পণ্যটি লো-স্টক সীমায় পৌঁছেছে কি না
    const isLowStock = item.currentStock <= item.threshold && item.currentStock > 0;
    const isOutOfStock = item.currentStock === 0;

    let alertData = null;
    if (isOutOfStock) {
      alertData = {
        level: 'CRITICAL',
        type: 'OUT_OF_STOCK',
        message: `🚨 স্টক শূন্য! "${item.title} (সাইজ: ${item.size})" সম্পূর্ণ শেষ হয়ে গেছে। জরুরি রিস্টক প্রয়োজন।`
      };
    } else if (isLowStock) {
      alertData = {
        level: 'WARNING',
        type: 'LOW_STOCK',
        message: `⚠️ স্টক সতর্কবার্তা! "${item.title} (সাইজ: ${item.size})" আর মাত্র ${item.currentStock}টি বাকি আছে!`
      };
    }

    return {
      success: true,
      variantId,
      remainingStock: item.currentStock,
      totalSold: item.soldCount,
      alert: alertData
    };
  }

  /**
   * অ্যাডমিন ড্যাশবোর্ডের জন্য সম্পূর্ণ স্ট্যাটাস রিপোর্ট (কাস্টমাররা এটি দেখতে পাবে না)
   */
  getAdminInventoryOverview() {
    const report = [];
    const activeAlerts = [];

    for (const item of this.items.values()) {
      const isLow = item.currentStock <= item.threshold && item.currentStock > 0;
      const isOut = item.currentStock === 0;

      const row = {
        title: item.title,
        size: item.size,
        color: item.color,
        currentStock: item.currentStock,
        totalSold: item.soldCount,
        status: isOut ? 'OUT_OF_STOCK' : isLow ? 'LOW_STOCK' : 'HEALTHY'
      };
      report.push(row);

      if (isOut) {
        activeAlerts.push({ level: 'CRITICAL', text: `🚨 "${item.title} - ${item.size}" স্টক শেষ!` });
      } else if (isLow) {
        activeAlerts.push({ level: 'WARNING', text: `⚠️ "${item.title} - ${item.size}" মাত্র ${item.currentStock}টি বাকি!` });
      }
    }

    return { report, activeAlerts };
  }
}

module.exports = InventoryAlertService;
