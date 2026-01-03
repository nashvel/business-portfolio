// @ts-nocheck
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const statusMessages: Record<string, { subject: string; message: string }> = {
  pending_payment: {
    subject: 'Payment Pending - Order Update',
    message: 'Your order is awaiting payment. Please complete the payment to proceed.',
  },
  pending_review: {
    subject: 'Under Review - Order Update',
    message: 'Your payment has been received and is under review. We will start working on your project soon.',
  },
  in_progress: {
    subject: 'Work Started - Order Update',
    message: 'Great news! Work on your project has begun. We will keep you updated on the progress.',
  },
  completed: {
    subject: 'Project Completed - Order Update',
    message: 'Your project has been completed! Thank you for choosing our services.',
  },
  cancelled: {
    subject: 'Order Cancelled',
    message: 'Your order has been cancelled. If you have any questions, please contact us.',
  },
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { email, status, planName, orderId } = await req.json()

    if (!email || !status) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const statusInfo = statusMessages[status] || {
      subject: 'Order Update',
      message: `Your order status has been updated to: ${status}`,
    }

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'Nacht Dev <noreply@nachtdev.com>',
        to: [email],
        subject: statusInfo.subject,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #1a1a2e;">Order Status Update</h2>
            <p style="color: #64748b; font-size: 14px;">Order ID: ${orderId}</p>
            <p style="color: #64748b; font-size: 14px;">Plan: ${planName}</p>
            <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p style="color: #1a1a2e; font-size: 16px; margin: 0;">${statusInfo.message}</p>
            </div>
            <p style="color: #94a3b8; font-size: 12px;">If you have any questions, feel free to reply to this email.</p>
          </div>
        `,
      }),
    })

    const data = await res.json()

    return new Response(JSON.stringify(data), {
      status: res.ok ? 200 : 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
