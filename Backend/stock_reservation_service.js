/**
 * Stock Reservation & 10-Minute Auto-Expiry Service
 * Handles race-condition prevention, atomic locks, and automatic stock release.
 * Can operate standalone (in-memory) or synchronized with DbPersistence.
 */

class StockReservationService {
  constructor(dbPersistence = null) {
    this.db = dbPersistence;
    this.inventory = new Map();       // variantId -> { stock: number }
    this.reservations = new Map();    // reservationId -> { id, items / variantId, expiresAt, status }
  }

  setInitialStock(variantId, initialQty) {
    this.inventory.set(variantId, { stock: Number(initialQty) || 0 });
  }

  getAvailableStock(variantId) {
    if (this.db) {
      // Available stock = persisted stock minus active (unexpired) reservations for this product
      this.releaseExpiredReservations();
      const baseStock = this.db.getStock(variantId);
      let locked = 0;
      const product = this.db.findProduct(variantId);
      const matchId = product ? product.id : variantId;
      for (const res of this.reservations.values()) {
        if (res.status === 'RESERVED') {
          const resProd = this.db.findProduct(res.variantId);
          const resMatch = resProd ? resProd.id : res.variantId;
          if (resMatch === matchId) {
            locked += res.quantity;
          }
        }
      }
      return Math.max(0, baseStock - locked);
    }
    const item = this.inventory.get(variantId);
    return item ? item.stock : 0;
  }

  reserveStock(reservationId, variantId, quantity, holdMinutes = 10) {
    this.releaseExpiredReservations();

    const qty = parseInt(quantity, 10) || 1;
    const currentStock = this.getAvailableStock(variantId);

    if (currentStock < qty) {
      return {
        success: false,
        message: `পর্যাপ্ত স্টক নেই! উপলব্ধ স্টক: ${currentStock}, অনুরোধ করা হয়েছে: ${qty}`,
        availableStock: currentStock
      };
    }

    if (!this.db) {
      this.inventory.get(variantId).stock -= qty;
    }

    const expiresAt = new Date(Date.now() + holdMinutes * 60 * 1000);
    const key = this.reservations.has(reservationId)
      ? `${reservationId}:${variantId}`
      : reservationId;

    const reservation = {
      id: reservationId,
      key,
      variantId,
      quantity: qty,
      createdAt: new Date(),
      expiresAt,
      status: 'RESERVED'
    };

    this.reservations.set(key, reservation);

    return {
      success: true,
      message: `${qty}টি আইটেম সফলভাবে ${holdMinutes} মিনিটের জন্য রিজার্ভ করা হয়েছে।`,
      reservation: {
        id: reservationId,
        expiresAt: expiresAt.toISOString(),
        expiresInSeconds: holdMinutes * 60,
        remainingStock: this.getAvailableStock(variantId)
      }
    };
  }

  releaseExpiredReservations() {
    const now = new Date();
    let releasedCount = 0;

    for (const [, res] of this.reservations.entries()) {
      if (res.status === 'RESERVED' && res.expiresAt <= now) {
        if (!this.db && this.inventory.has(res.variantId)) {
          this.inventory.get(res.variantId).stock += res.quantity;
        }
        res.status = 'EXPIRED';
        res.releasedAt = now;
        releasedCount++;
      }
    }

    return { releasedCount, checkedAt: now };
  }

  confirmOrder(reservationId) {
    let matched = 0;
    for (const [, res] of this.reservations.entries()) {
      if (res.id === reservationId || res.key === reservationId) {
        if (res.status !== 'RESERVED') {
          return { success: false, message: `রিজার্ভেশনটি ইতোমধ্যেই ${res.status} হয়ে গেছে!` };
        }
        res.status = 'COMPLETED';
        res.completedAt = new Date();
        matched++;
      }
    }
    if (matched === 0) {
      return { success: false, message: 'রিজার্ভেশন পাওয়া যায়নি।' };
    }
    return { success: true, message: 'পেমেন্ট সফল! স্টক স্থায়ীভাবে অর্ডারভুক্ত করা হয়েছে।' };
  }
}

module.exports = StockReservationService;
