/**
 * Dynamic Courier Rate & Shipping Engine
 * Calculates real-time delivery charges based on Courier Company, Destination, and Weight.
 * Supports Steadfast Courier & Pathao Logistics.
 */

class DynamicShippingEngine {
  constructor() {
    this.rates = {
      STEADFAST: {
        name: 'Steadfast Courier',
        insideDhakaBase: 70,       // ১ কেজি পর্যন্ত (ঢাকার ভেতরে)
        dhakaSuburbsBase: 120,     // সাভার, গাজীপুর, নারায়ণগঞ্জ, কেরানীগঞ্জ
        outsideDhakaBase: 170,     // ঢাকার বাইরে সমগ্র বাংলাদেশ
        extraPerKg: 20             // ১ কেজির পর প্রতি কেজিতে
      },
      PATHAO: {
        name: 'Pathao Courier',
        insideDhakaBase: 80,
        dhakaSuburbsBase: 130,
        outsideDhakaBase: 180,
        extraPerKg: 25
      }
    };
  }

  /**
   * শিপিং চার্জ গণনা
   * @param {string} courier - 'STEADFAST' অথবা 'PATHAO'
   * @param {string} destinationType - 'INSIDE_DHAKA', 'DHAKA_SUBURBS', 'OUTSIDE_DHAKA'
   * @param {number} weightInKg - পণ্যের ওজন কেজিতে
   */
  calculateShipping(courier = 'STEADFAST', destinationType = 'INSIDE_DHAKA', weightInKg = 1) {
    const courierConfig = this.rates[courier.toUpperCase()] || this.rates.STEADFAST;
    
    let baseRate = courierConfig.insideDhakaBase;
    if (destinationType === 'DHAKA_SUBURBS') {
      baseRate = courierConfig.dhakaSuburbsBase;
    } else if (destinationType === 'OUTSIDE_DHAKA') {
      baseRate = courierConfig.outsideDhakaBase;
    }

    // অতিরিক্ত ওজনের হিসাব
    const billableWeight = Math.max(1, Math.ceil(weightInKg));
    const extraWeight = Math.max(0, billableWeight - 1);
    const extraCharge = extraWeight * courierConfig.extraPerKg;

    const totalShipping = baseRate + extraCharge;

    return {
      courierName: courierConfig.name,
      destinationType,
      weightInKg: billableWeight,
      baseRate,
      extraCharge,
      totalShippingCost: totalShipping,
      summaryText: `${courierConfig.name} (${destinationType === 'INSIDE_DHAKA' ? 'ঢাকার ভেতরে' : destinationType === 'DHAKA_SUBURBS' ? 'ঢাকার উপশহর' : 'ঢাকার বাইরে'}, ${billableWeight} কেজি): ৳${totalShipping}`
    };
  }

  /**
   * সেরা ও সবচেয়ে সাশ্রয়ী কুরিয়ার রেট অটো-সিলেক্ট
   */
  getBestRate(destinationType, weightInKg) {
    const steadfast = this.calculateShipping('STEADFAST', destinationType, weightInKg);
    const pathao = this.calculateShipping('PATHAO', destinationType, weightInKg);

    const recommended = steadfast.totalShippingCost <= pathao.totalShippingCost ? steadfast : pathao;

    return {
      options: [steadfast, pathao],
      recommendedCourier: recommended.courierName,
      lowestCost: recommended.totalShippingCost
    };
  }
}

module.exports = DynamicShippingEngine;
