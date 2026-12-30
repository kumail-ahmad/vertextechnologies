import { NextRequest, NextResponse } from 'next/server';
import { createAdminSupabase } from '@/lib/supabase/server';
import { verifyRazorpayWebhookSignature } from '@/lib/razorpay';

export async function POST(req: NextRequest) {
  try {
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

    if (event.event === 'payment.captured' || event.event === 'order.paid') {
      const paymentId = event.payload?.payment?.entity?.id || null;
      const rzpOrderId =
        event.payload?.payment?.entity?.order_id ||
        event.payload?.order?.entity?.id ||
        null;

      if (rzpOrderId) {
        const supabase = createAdminSupabase();
        const { data: order } = await supabase
          .from('orders')
          .select('id')
          .eq('razorpay_order_id', rzpOrderId)
          .single();

        if (order) {
          await supabase.rpc('finalize_paid_order', {
            p_order_id: order.id,
            p_razorpay_payment_id: paymentId,
            p_razorpay_signature: null,
          });
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error('webhook error:', err);
    return NextResponse.json({ error: 'Webhook processing failed.' }, { status: 500 });
  }
}
