/** [English, Arabic] */
export const GOVERNORATES: [string, string][] = [["Cairo", "القاهرة"], ["Giza", "الجيزة"], ["Alexandria", "الإسكندرية"], ["Qalyubia", "القليوبية"], ["Dakahlia", "الدقهلية"], ["Sharqia", "الشرقية"], ["Gharbia", "الغربية"], ["Monufia", "المنوفية"], ["Beheira", "البحيرة"], ["Kafr El Sheikh", "كفر الشيخ"], ["Damietta", "دمياط"], ["Port Said", "بورسعيد"], ["Ismailia", "الإسماعيلية"], ["Suez", "السويس"], ["North Sinai", "شمال سيناء"], ["South Sinai", "جنوب سيناء"], ["Fayoum", "الفيوم"], ["Beni Suef", "بني سويف"], ["Minya", "المنيا"], ["Assiut", "أسيوط"], ["Sohag", "سوهاج"], ["Qena", "قنا"], ["Luxor", "الأقصر"], ["Aswan", "أسوان"], ["Red Sea", "البحر الأحمر"], ["New Valley", "الوادي الجديد"], ["Matrouh", "مطروح"]];
/** Egyptian mobile: 01[0125] + 8 digits. Accepts spaces, dashes and +20 / 0020 prefixes; returns the local 11-digit form or null. */
export function normalizePhone(raw: string): string | null {
  let d = raw.replace(/[\s\-().]/g, "").replace(/^(\+20|0020)/, "0"); d = d.replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c)));
  return /^01[0125]\d{8}$/.test(d) ? d : null;
}
export const validEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) && s.length <= 120;
