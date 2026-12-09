/**
 * Multi-Currency Converter & Display Engine
 * Base Currency: BDT (Bangladeshi Taka)
 * Allows international buyers to view prices in USD, EUR, GBP, AED, etc.
 */

class CurrencyConverterService {
  constructor() {
    // লাইভ বা ক্যাশড এক্সচেঞ্জ রেট (১ BDT এর বিপরীতে অন্যান্য কারেন্সির মান)
    this.exchangeRates = {
      BDT: 1.0,
      USD: 0.0082,  // ১ BDT = ০.০০৮২ USD (বা $1 = ~122 BDT)
      EUR: 0.0078,  // ১ BDT = ০.০০৭৮ EUR
      GBP: 0.0065,  // ১ BDT = ০.০০৬৫ GBP
      SAR: 0.0308,  // ১ BDT = ০.০৩০৮ SAR (সৌদি রিয়াল)
      AED: 0.0301   // ১ BDT = ০.০৩০১ AED (দুবাই দিরহাম)
    };
  }

  /**
   * বিডি টাকা থেকে অন্য কারেন্সিতে কনভার্ট করে দেখানো
   * @param {number} amountInBDT
   * @param {string} targetCurrency
   */
  displayPrice(amountInBDT, targetCurrency = 'BDT') {
    const currency = targetCurrency.toUpperCase();
    const rate = this.exchangeRates[currency] || 1.0;
    const convertedAmount = Math.round((amountInBDT * rate) * 100) / 100;

    return {
      baseAmountBDT: amountInBDT,
      targetCurrency: currency,
      displayPrice: convertedAmount,
      formattedText: currency === 'BDT'
        ? `৳${amountInBDT.toLocaleString('bn-BD')}`
        : `${currency} ${convertedAmount.toFixed(2)} (প্রায় ৳${amountInBDT})`
    };
  }
}

module.exports = CurrencyConverterService;
