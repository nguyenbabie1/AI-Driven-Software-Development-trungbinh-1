export const CURRENT_USER = 'Nam';
export const DEFAULT_ROOMS_DATE = '2026-12-14';
export const DEFAULT_BOOKING_DATE = '2026-12-16';

export function formatDate(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-');
  if (!year || !month || !day) return isoDate;
  return `${day}/${month}/${year}`;
}

export function openPicker(event) {
  try {
    event.currentTarget.showPicker?.();
  } catch {
    // Trình duyệt không hỗ trợ showPicker hoặc cần tương tác trực tiếp
  }
}

export async function safeJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}
