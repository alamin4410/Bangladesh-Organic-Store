require('../utils/moduleResolver');
const express = require('express');
const router = express.Router();

const CourierService = require('../courier_service');
const dbPersistence = require('../db_persistence');
const { authenticateToken, requireAdmin } = require('../middlewares/authMiddleware');
const SecurityMiddleware = require('../../Security-Management/auth_role_middleware');

const courier = new CourierService(process.env.COURIER_TEST_MODE !== 'false');

/**
 * POST /api/courier/book
 * স্টেডফাস্ট / পাঠাও পার্সেল স্বয়ংক্রিয় এন্ট্রি (Admin Protected + Order Sync)
 */
router.post('/book', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { orderNumber, orderId, customerName, phone, address, codAmount, carrier = 'Steadfast' } = req.body || {};
    const targetOrderId = orderNumber || orderId;

    const existingOrder = targetOrderId ? dbPersistence.getOrderById(targetOrderId) : null;
    if (existingOrder) {
      const dispatchCheck = SecurityMiddleware.validateOrderForDispatch(existingOrder);
      if (!dispatchCheck.canDispatch) {
        return res.status(400).json({ success: false, message: dispatchCheck.reason });
      }
    }

    const finalName = customerName || existingOrder?.customer?.name;
    const finalPhone = phone || existingOrder?.customer?.phone;
    const finalAddress = address || existingOrder?.customer?.address;

    if (!targetOrderId || !finalName || !finalPhone || !finalAddress) {
      return res.status(400).json({ success: false, message: 'পার্সেল বুকিংয়ের জন্য সমস্ত তথ্য প্রয়োজন।' });
    }

    const booking = await courier.createParcelBooking({
      orderNumber: targetOrderId,
      customerName: finalName,
      phone: finalPhone,
      address: finalAddress,
      codAmount: codAmount !== undefined ? codAmount : (existingOrder?.paymentStatus === 'PAID' ? 0 : existingOrder?.totalPayable || 0),
      carrier
    });

    if (existingOrder && booking.success) {
      dbPersistence.updateOrder(existingOrder.orderId, {
        orderStatus: 'HANDED_OVER_COURIER',
        courierName: `${carrier} Courier`,
        consignmentId: booking.consignmentId,
        trackingUrl: booking.trackingUrl
      });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/courier/track/:consignmentId
 * কুরিয়ার ডেলিভারি স্ট্যাটাস দেখা
 */
router.get('/track/:consignmentId', async (req, res) => {
  try {
    const status = await courier.getDeliveryStatus(req.params.consignmentId);
    res.json({ success: true, status });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
