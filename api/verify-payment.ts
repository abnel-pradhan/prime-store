import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { resolveReferrerCommissionRate } from './_commission';

interface VercelReq {
  method?: string;
  body?: Record<string, unknown>;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl =
    process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET || '';

  if (!supabaseUrl || !serviceRoleKey || !rzpKeySecret) {
    return res
      .status(500)
      .json({ error: 'Server verification configuration is incomplete.' });
  }

  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = (req.body || {}) as {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
    };

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing payment verification fields.' });
    }

    const expectedSig = crypto
      .createHmac('sha256', rzpKeySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuf = Buffer.from(razorpay_signature, 'utf8');
    const expBuf = Buffer.from(expectedSig, 'utf8');
    if (
      sigBuf.length !== expBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expBuf)
    ) {
      return res.status(400).json({ error: 'Invalid payment signature.' });
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

    const { data: order, error: fetchError } = await supabaseAdmin
      .from('store_orders')
      .select('id, order_code, payment_status, items, referred_by, total_amount')
      .eq('razorpay_order_id', razorpay_order_id)
      .maybeSingle();

    if (fetchError || !order) {
      return res.status(404).json({ error: 'Order record not found.' });
    }

    // Idempotency guard: only confirm & deduct stock once
    if (order.payment_status !== 'paid') {
      const confirmPayload: Record<string, unknown> = {
        payment_status: 'paid',
        status: 'Confirmed',
        order_status: 'placed',
        razorpay_payment_id,
        upi_utr: razorpay_payment_id,
      };

      if (order.referred_by) {
        const liveRate = await resolveReferrerCommissionRate(
          supabaseAdmin,
          String(order.referred_by)
        );
        confirmPayload.commission_rate = liveRate;
        confirmPayload.commission_amount =
          liveRate > 0
            ? Math.round((Number(order.total_amount ?? 0) * liveRate) / 100)
            : 0;
        confirmPayload.commission_status = liveRate > 0 ? 'pending' : null;
      }

      const { error: updateError } = await supabaseAdmin
        .from('store_orders')
        .update(confirmPayload)
        .eq('id', order.id)
        .neq('payment_status', 'paid');

      if (updateError) {
        console.error('Order confirm update failed:', updateError.message);
        return res.status(500).json({ error: 'Failed to confirm order.' });
      }

      const orderItems = Array.isArray(order.items) ? order.items : [];
      for (const item of orderItems as Array<{
        productId?: string;
        size?: string;
        quantity?: number;
      }>) {
        if (!item.productId || !item.size || !item.quantity) continue;
        await supabaseAdmin.rpc('deduct_product_stock', {
          p_product_id: item.productId,
          p_size: item.size,
          p_qty: item.quantity,
        });
      }
    }

    return res.status(200).json({
      verified: true,
      orderCode: order.order_code,
    });
  } catch (err) {
    console.error('verify-payment error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}
