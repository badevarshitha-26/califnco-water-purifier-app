import { addDoc, collection } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';

interface NotificationPayload {
  userId?: string;
  toEmail?: string;
  toPhone?: string;
  toName?: string;
  title: string;
  message: string;
  type: 'order' | 'service' | 'dealer' | 'promo';
}

export interface DispatchResult {
  firestore: boolean;
  email: 'sent' | 'skipped' | 'error';
  sms: 'sent' | 'skipped' | 'error';
}

export async function dispatchCustomerNotification(
  payload: NotificationPayload
): Promise<DispatchResult> {
  const result: DispatchResult = {
    firestore: false,
    email: 'skipped',
    sms: 'skipped',
  };

  // 1. Write in-app / push trigger document to Firestore
  if (isFirebaseConfigured && db && payload.userId) {
    try {
      await addDoc(collection(db, 'notifications'), {
        userId: payload.userId,
        title: payload.title,
        body: payload.message,
        type: payload.type,
        read: false,
        createdAt: new Date().toISOString(),
      });
      result.firestore = true;
    } catch (e) {
      console.warn('Firestore notification write failed:', e);
    }
  }

  // 2. EmailJS (Free tier: 200 emails/month)
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  if (serviceId && templateId && publicKey && payload.toEmail) {
    try {
      const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: serviceId,
          template_id: templateId,
          user_id: publicKey,
          template_params: {
            to_email: payload.toEmail,
            email: payload.toEmail,
            to_name: payload.toName || 'Valued Customer',
            name: payload.toName || 'Valued Customer',
            subject: payload.title,
            title: payload.title,
            time: new Date().toLocaleString('en-IN'),
            message: payload.message,
          },
        }),
      });
      result.email = res.ok ? 'sent' : 'error';
    } catch {
      result.email = 'error';
    }
  }

  // 3. TextBee SMS Gateway (Free Android SMS Gateway)
  const textbeeKey = import.meta.env.VITE_TEXTBEE_API_KEY;
  const textbeeDevice = import.meta.env.VITE_TEXTBEE_DEVICE_ID;

  if (textbeeKey && textbeeDevice && payload.toPhone) {
    try {
      const phone = payload.toPhone.startsWith('+')
        ? payload.toPhone
        : `+91${payload.toPhone.replace(/\D/g, '').slice(-10)}`;
      const res = await fetch(
        `https://api.textbee.dev/api/v1/gateway/devices/${textbeeDevice}/send-sms`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': textbeeKey,
          },
          body: JSON.stringify({
            recipients: [phone],
            message: `Califnco: ${payload.title} — ${payload.message}`,
          }),
        }
      );
      result.sms = res.ok ? 'sent' : 'error';
    } catch {
      result.sms = 'error';
    }
  }

  return result;
}
