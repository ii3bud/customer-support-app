import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: Request) {
  try {
    const { to, subject, title, details, orderNumber } = await request.json();

    if (!to || !subject) {
      return NextResponse.json({ error: 'بيانات الإيميل ناقصة' }, { status: 400 });
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });

    const htmlContent = `
      <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; background-color: #ffffff;">
        <div style="background-color: #047857; color: #ffffff; padding: 20px; text-align: center;">
          <h2 style="margin: 0; font-size: 22px;">مجموعة حبيب الطبية</h2>
          <p style="margin: 6px 0 0; font-size: 13px; color: #d1fae5;">البوابة الطبية الذكية - إشعار آلي</p>
        </div>
        <div style="padding: 24px; color: #1f2937; line-height: 1.8;">
          <h3 style="color: #065f46; margin-top: 0;">${title}</h3>
          <p style="background-color: #f0fdf4; border-right: 4px solid #059669; padding: 12px 16px; border-radius: 6px; white-space: pre-line; font-size: 14px;">
            ${details}
          </p>
          <p style="font-size: 13px; color: #4b5563; margin-top: 16px;">
            <strong>الرقم المرجعي للطلب:</strong> #${orderNumber}
          </p>
        </div>
        <div style="background-color: #f9fafb; padding: 14px; text-align: center; font-size: 12px; color: #6b7280; border-top: 1px solid #e5e7eb;">
          تم إرسال هذا الإشعار تلقائياً من نظام البوابة الطبية الذكية - مجموعة حبيب الطبية.
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"مجموعة حبيب الطبية" <${process.env.GMAIL_USER}>`,
      to,
      subject,
      html: htmlContent,
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Email Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
