import { createClient } from '@supabase/supabase-js';

interface VercelReq {
  method?: string;
  body?: Record<string, unknown>;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
}

interface RequestItem {
  productId: string;
  size: 'M' | 'L' | 'XL';
  quantity: number;
}

interface ShippingDetails {
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  referralCode?: string | null;
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl =
    process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const rzpKeyId = process.env.RAZORPAY_KEY_ID || '';
  const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET || '';

  if (!supabaseUrl || !serviceRoleKey || !rzpKeyId || !rzpKeySecret) {
    return res
      .status(500)
      .json({ error: 'Server payment configuration is incomplete.' });
  }

  try {
    const body = (req.body || {}) as {
      items?: RequestItem[];
      shippingDetails?: ShippingDetails;
      userId?: string | null;
      referralId?: string | null;
    };

    const items = Array.isArray(body.items) ? body.items : [];
    const shipping = body.shippingDetails || {};
    const userId = body.userId || null;
    const referralId = body.referralId || null;

    if (items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty.' });
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

    const productIds = Array.from(new Set(items.map((i) => i.productId)));
    const { data: dbProducts, error: prodError } = await supabaseAdmin
      .from('store_products')
      .select('id, name, price, original_price, size_stock, in_stock')
      .in('id', productIds);

    if (prodError || !dbProducts) {
      return res
        .status(500)
        .json({ error: 'Failed to load product pricing from database.' });
    }

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    let mrpTotal = 0;
    let finalAmount = 0;
    const verifiedItems: Array<{
      productId: string;
      name: string;
      size: string;
      quantity: number;
      price: number;
    }> = [];

    for (const reqItem of items) {
      const qty = Math.floor(Number(reqItem.quantity));
      if (!reqItem.productId || !Number.isFinite(qty) || qty < 1) {
        return res.status(400).json({ error: 'Invalid item quantity.' });
      }

      const dbProd = productMap.get(reqItem.productId);
      if (!dbProd || dbProd.in_stock === false) {
        return res.status(400).json({
          error: `${dbProd?.name || 'Selected product'} is currently out of stock.`,
        });
      }

      const sizeStock = dbProd.size_stock as Record<string, number> | null;
      if (sizeStock && typeof sizeStock === 'object') {
        const available = Number(sizeStock[reqItem.size] ?? 0);
        if (available < qty) {
          return res.status(400).json({
            error: `Insufficient stock for ${dbProd.name} (Size ${reqItem.size}). Only ${available} left.`,
          });
        }
      }

      const unitPrice = Number(dbProd.price);
      const unitMrp = Number(dbProd.original_price ?? dbProd.price);

      mrpTotal += unitMrp * qty;
      finalAmount += unitPrice * qty;

      verifiedItems.push({
        productId: dbProd.id,
        name: dbProd.name,
        size: reqItem.size,
        quantity: qty,
        price: unitPrice,
      });
    }

    if (finalAmount <= 0) {
      return res.status(400).json({ error: 'Invalid order total.' });
    }

    const discountTotal = Math.max(mrpTotal - finalAmount, 0);
    const orderCode = `PS-${Date.now().toString().slice(-6)}`;

    // Create Razorpay Order via REST API
    const authToken = Buffer.from(`${rzpKeyId}:${rzpKeySecret}`).toString(
      'base64'
    );
    const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: finalAmount * 100,
        currency: 'INR',
        receipt: orderCode,
        notes: {
          order_code: orderCode,
          pincode: shipping.pincode || '',
        },
      }),
    });

    if (!rzpResponse.ok) {
      const errText = await rzpResponse.text();
      console.error('Razorpay order creation failed:', errText);
      return res
        .status(502)
        .json({ error: 'Could not initialize payment order.' });
    }

    const rzpOrder = (await rzpResponse.json()) as { id: string };

    // Server-side referral commission lookup
    let referredBy: string | null = null;
    let commissionRate = 0;
    let commissionAmount = 0;
    let commissionStatus: string | undefined;

    if (referralId && referralId !== userId) {
      const { data: refProfile } = await supabaseAdmin
        .from('profiles')
        .select('*')
        .eq('id', referralId)
        .maybeSingle();

      if (refProfile) {
        const refRow = refProfile as Record<string, unknown>;
        const statusVal = String(
          refRow.status ??
            refRow.package_status ??
            refRow.payment_status ??
            refRow.approval_status ??
            ''
        )
          .trim()
          .toLowerCase();
        const explicitApproved =
          refRow.is_approved === true ||
          refRow.approved === true ||
          refRow.is_active === true;
        const explicitUnapproved =
          refRow.is_approved === false ||
          refRow.approved === false ||
          refRow.is_active === false ||
          statusVal === 'pending' ||
          statusVal === 'unapproved' ||
          statusVal === 'rejected' ||
          statusVal === 'inactive';
        const statusApproved =
          explicitApproved ||
          statusVal === 'approved' ||
          statusVal === 'active' ||
          statusVal === 'verified' ||
          statusVal === 'paid' ||
          statusVal === 'completed';
        const hasStatusField =
          refRow.is_approved !== undefined ||
          refRow.approved !== undefined ||
          refRow.is_active !== undefined ||
          refRow.status !== undefined ||
          refRow.package_status !== undefined ||
          refRow.payment_status !== undefined ||
          refRow.approval_status !== undefined;

        const isReferrerApproved = hasStatusField
          ? statusApproved && !explicitUnapproved
          : true;

        if (isReferrerApproved) {
          const { data: rpcRate, error: rpcErr } = await supabaseAdmin.rpc(
            'get_referrer_commission_rate',
            { p_ref_id: referralId }
          );
          const numericRate = Number(rpcRate ?? 0);
          if (!rpcErr && numericRate > 0) {
            referredBy = referralId;
            commissionRate = numericRate;
            commissionAmount = Math.round((finalAmount * numericRate) / 100);
            commissionStatus = 'pending';
          }
        }
      }
    }

    const insertPayload: Record<string, unknown> = {
      order_code: orderCode,
      user_id: userId,
      customer_name: (shipping.fullName || '').trim(),
      customer_phone: (shipping.phone || '').trim(),
      shipping_address: (shipping.address || '').trim(),
      city: (shipping.city || '').trim(),
      state: (shipping.state || '').trim(),
      pincode: (shipping.pincode || '').trim(),
      items: verifiedItems,
      total_amount: finalAmount,
      payment_method: 'RAZORPAY',
      payment_status: 'pending',
      status: 'Pending Payment',
      order_status: 'pending',
      razorpay_order_id: rzpOrder.id,
      affiliate_ref_code: shipping.referralCode || null,
      commission_amount: commissionAmount,
      commission_credited: false,
    };

    if (referredBy && commissionRate > 0) {
      insertPayload.referred_by = referredBy;
      insertPayload.commission_rate = commissionRate;
      insertPayload.commission_status = commissionStatus;
    }

    const { error: insertError } = await supabaseAdmin
      .from('store_orders')
      .insert(insertPayload);

    if (insertError) {
      console.error('store_orders pending insert failed:', insertError.message);
      return res.status(500).json({ error: 'Could not create order record.' });
    }

    return res.status(200).json({
      razorpayOrderId: rzpOrder.id,
      orderCode,
      amount: finalAmount * 100,
      mrpTotal,
      discountTotal,
      keyId: rzpKeyId,
    });
  } catch (err) {
    console.error('create-order error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}
