import Notification from '../models/Notification.js';

export async function createNotification({ user, type = 'system', title, message, link = '' }) {
  try {
    const notification = await Notification.create({ user, type, title, message, link });
    return notification;
  } catch (err) {
    console.error('[Notification Error]', err.message);
    return null;
  }
}
