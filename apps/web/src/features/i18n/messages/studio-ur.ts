import type { studioEn } from "./studio-en.ts";

/** Urdu text (studio). Final: complete in every key and checked by tests (placeholders, plural forms). Right to left. */
export const studioUr: Record<keyof typeof studioEn, string> = {
  "studio.data.title": "ڈیٹا",
  "studio.data.search": "فیلڈ تلاش کریں، مثلاً «اندراج شدہ لڑکیاں»",
  "studio.data.empty": "کوئی فیلڈ نہیں ملی۔ کم یا مختلف الفاظ آزمائیں۔",
  "studio.data.notConnected": "منسلک کیا جا رہا ہے",
  "studio.data.fieldComing": "ابھی دستیاب نہیں",
  "studio.data.noAccess": "آپ کا کردار اسے نہیں کھول سکتا",
  "studio.data.guestOk": "شیئر لنکس پر دکھایا جاتا ہے",
  "studio.data.guestNo": "شیئر لنکس پر نہیں دکھایا جاتا",
  "studio.data.measure": "عدد",
  "studio.data.dimension": "گروپ بندی بلحاظ",
  "studio.data.perRow": "ایک قطار {grain} ہے",
  "studio.data.preview": "ڈیٹا دیکھیں",
  "studio.data.unavailable": "یہ نہیں دکھایا جا سکتا: {reason}",
  "studio.live.updatedSeconds": "{value} سیکنڈ پہلے تازہ کیا گیا",
  "studio.live.updatedMinutes": "{value} منٹ پہلے تازہ کیا گیا",
  "studio.live.updatedHours": "{value} گھنٹے پہلے تازہ کیا گیا",
  "studio.live.updatedDays": "{value} دن پہلے تازہ کیا گیا",
  "studio.live.refresh": "تازہ کریں",
  "studio.live.offline": "آف لائن: آخری اعداد دکھائے جا رہے ہیں",
  "studio.live.changed": "اعداد بدل گئے",
};
