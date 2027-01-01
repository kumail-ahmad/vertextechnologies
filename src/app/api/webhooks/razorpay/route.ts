import { NextRequest, NextResponse } from 'next/server';
import { createAdminSupabase, isSupabaseConfigured } from '@/lib/supabase/server';
import { verifyRazorpayWebhookSignature } from '@/lib/razorpay';

export async function POST(req: NextRequest) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
    }

    const rawBody = await req.text();
    const signature = req.headers.get('x-razorpay-signature') || '';

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 400 });
    }

    const event = JSON.parse(rawBody) as {
      event: string;
      payload?: {
        payment?: { entity?: { id?: string; order_id?: string } };
        order?: { entity?: { id?: string } };
      };
    };

    const paymentId = event.payload?.payment?.entity?.id || null;
    const rzpOrderId =
      event.payload?.payment?.entity?.order_id ||
      event.payload?.order?.entity?.id ||
      null;

    if (!rzpOrderId) {
      return NextResponse.json({ received: true });
    }

    const supabase = createAdminSupabase();
    const { data: order } = await supabase
      .from('orders')
      .select('id, payment_status, stock_deducted')
      .eq('razorpay_order_id', rzpOrderId)
      .maybeSingle();

    if (!order) {
      return NextResponse.json({ received: true });
    }

    if (event.event === 'payment.captured' || event.event === 'order.paid') {
      if (!order.stock_deducted) {
        await supabase.rpc('finalize_paid_order', {
          p_order_id: order.id,
          p_razorpay_payment_id: paymentId,
          p_razorpay_signature: null,
        });
      }
    } else if (event.event === 'payment.failed' && order.payment_status === 'pending') {
      await supabase
        .from('orders')
        .update({ payment_status: 'failed', updated_at: new Date().toISOString() })
        .eq('id', order.id);
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error('webhook error:', err);
    return NextResponse.json({ error: 'Webhook processing failed.' }, { status: 500 });
  }
}
