import { NextRequest, NextResponse } from 'next/server';
import { createAdminSupabase } from '@/lib/supabase/server';
import { verifyRazorpayPaymentSignature } from '@/lib/razorpay';

interface VerifyBody {
  orderId: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as VerifyBody;
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ error: 'Missing payment verification fields.' }, { status: 400 });
    }

    const isValid = verifyRazorpayPaymentSignature({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    });

    if (!isValid) {
      return NextResponse.json({ error: 'Invalid payment signature.' }, { status: 400 });
    }

    const supabase = createAdminSupabase();

    // Ensure the order matches the razorpay_order_id
    const { data: order, error: fetchErr } = await supabase
      .from('orders')
      .select('id, razorpay_order_id')
      .eq('id', orderId)
      .single();

    if (fetchErr || !order || order.razorpay_order_id !== razorpay_order_id) {
      return NextResponse.json({ error: 'Order mismatch.' }, { status: 404 });
    }

    // Atomically mark paid & decrement stock (only once)
    const { error: rpcErr } = await supabase.rpc('finalize_paid_order', {
      p_order_id: orderId,
      p_razorpay_payment_id: razorpay_payment_id,
      p_razorpay_signature: razorpay_signature,
    });

    if (rpcErr) {
      console.error('finalize_paid_order error:', rpcErr);
      return NextResponse.json({ error: 'Failed to finalize order.' }, { status: 500 });
    }

    return NextResponse.json({ verified: true, orderId });
  } catch (err) {
    console.error('verify error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
