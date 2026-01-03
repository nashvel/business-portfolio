interface EmailRequest {
  email: string;
  subject: string;
  body: string;
  orderId?: string;
}

export default async function handler(req: Request) {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  const { email, subject, body, orderId } = await req.json() as EmailRequest;

  if (!email || !subject || !body) {
    return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400 });
  }

  const RESEND_API_KEY = process.env.RESEND_API_KEY;
  if (!RESEND_API_KEY) {
    return new Response(JSON.stringify({ error: 'Email service not configured' }), { status: 500 });
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'Nacht Dev <noreply@nachtdev.com>',
        to: [email],
        subject: subject,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #1a1a2e;">${subject}</h2>
            ${orderId ? `<p style="color: #64748b; font-size: 14px;">Order ID: ${orderId}</p>` : ''}
            <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; white-space: pre-wrap;">
              ${body.replace(/\n/g, '<br>')}
            </div>
            <p style="color: #94a3b8; font-size: 12px;">If you have any questions, feel free to reply to this email.</p>
          </div>
        `,
      }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      return new Response(JSON.stringify(data), { status: 400 });
    }

    return new Response(JSON.stringify(data), { status: 200 });
  } catch {
    return new Response(JSON.stringify({ error: 'Failed to send email' }), { status: 500 });
  }
}
