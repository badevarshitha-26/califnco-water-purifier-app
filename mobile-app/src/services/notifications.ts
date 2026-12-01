import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (Platform.OS === 'web') return null;

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('califnco-alerts', {
        name: 'Califnco Order & Service Alerts',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#0B82F5',
      });
    }

    if (!Device.isDevice) return 'emulator-local-push';

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') return null;

    const tokenData = await Notifications.getDevicePushTokenAsync().catch(() => null);
    return tokenData?.data ? String(tokenData.data) : 'local-push-enabled';
  } catch {
    return null;
  }
}

export async function triggerLocalPushNotification(title: string, body: string) {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
      },
      trigger: null,
    });
  } catch {
    // Ignore in environments without notification permissions
  }
}

export async function sendOrderEmailAndSms(params: {
  email?: string;
  phone?: string;
  name?: string;
  subject: string;
  message: string;
}) {
  const results = { email: 'skipped', sms: 'skipped' };

  // 1. EmailJS (Free 200 emails/month)
  const serviceId = process.env.EXPO_PUBLIC_EMAILJS_SERVICE_ID;
  const templateId = process.env.EXPO_PUBLIC_EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.EXPO_PUBLIC_EMAILJS_PUBLIC_KEY;

  if (serviceId && templateId && publicKey && params.email) {
    try {
      const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: serviceId,
          template_id: templateId,
          user_id: publicKey,
          template_params: {
            to_email: params.email,
            email: params.email,
            to_name: params.name || 'Customer',
            name: params.name || 'Customer',
            subject: params.subject,
            title: params.subject,
            time: new Date().toLocaleString('en-IN'),
            message: params.message,
          },
        }),
      });
      results.email = res.ok ? 'sent' : 'failed';
    } catch {
      results.email = 'failed';
    }
  }

  // 2. TextBee Android SMS Gateway (Free)
  const textbeeKey = process.env.EXPO_PUBLIC_TEXTBEE_API_KEY;
  const textbeeDevice = process.env.EXPO_PUBLIC_TEXTBEE_DEVICE_ID;
  if (textbeeKey && textbeeDevice && params.phone) {
    try {
      const cleaned = params.phone.replace(/\D/g, '').slice(-10);
      const res = await fetch(
        `https://api.textbee.dev/api/v1/gateway/devices/${textbeeDevice}/send-sms`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': textbeeKey,
          },
          body: JSON.stringify({
            recipients: [`+91${cleaned}`],
            message: `Califnco: ${params.subject} — ${params.message}`,
          }),
        }
      );
      results.sms = res.ok ? 'sent' : 'failed';
    } catch {
      results.sms = 'failed';
    }
  }

  return results;
}
