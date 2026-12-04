import crypto from 'node:crypto';
import type { IncomingMessage } from 'node:http';
import { createClient } from '@supabase/supabase-js';
import { resolveReferrerCommissionRate } from './_commission';

export const config = {
  api: {
    bodyParser: false,
  },
};

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
}

function readRawBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer | string) => {
      chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export default async function handler(req: IncomingMessage, res: VercelRes) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl =
    process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';

  if (!supabaseUrl || !serviceRoleKey || !webhookSecret) {
    return res
      .status(500)
      .json({ error: 'Webhook configuration is incomplete.' });
  }

  try {
    const rawBody = await readRawBody(req);
    const signature = req.headers['x-razorpay-signature'];
    const sigStr = Array.isArray(signature) ? signature[0] : signature || '';

    const expectedSig = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    const sigBuf = Buffer.from(sigStr, 'utf8');
    const expBuf = Buffer.from(expectedSig, 'utf8');
    if (
      !sigStr ||
      sigBuf.length !== expBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expBuf)
    ) {
      return res.status(400).json({ error: 'Invalid webhook signature.' });
    }

    const eventBody = JSON.parse(rawBody.toString('utf8')) as {
      event?: string;
      payload?: {
        payment?: { entity?: { id?: string; order_id?: string } };
        order?: { entity?: { id?: string } };
      };
    };

    if (
      eventBody.event === 'payment.captured' ||
      eventBody.event === 'order.paid'
    ) {
      const paymentEntity = eventBody.payload?.payment?.entity;
      const orderEntity = eventBody.payload?.order?.entity;
      const razorpayOrderId = paymentEntity?.order_id || orderEntity?.id;
      const razorpayPaymentId = paymentEntity?.id || '';

      if (razorpayOrderId) {
        const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);
        const { data: order } = await supabaseAdmin
          .from('store_orders')
          .select('id, payment_status, items, referred_by, total_amount')
          .eq('razorpay_order_id', razorpayOrderId)
          .maybeSingle();

        if (order && order.payment_status !== 'paid') {
          const confirmPayload: Record<string, unknown> = {
            payment_status: 'paid',
            status: 'Confirmed',
            order_status: 'placed',
            razorpay_payment_id: razorpayPaymentId || null,
            upi_utr: razorpayPaymentId || null,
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

          if (!updateError) {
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
        }
      }
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    console.error('razorpay-webhook error:', err);
    return res.status(500).json({ error: 'Webhook processing failed.' });
  }
}
