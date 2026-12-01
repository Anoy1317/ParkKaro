/**
 * Time-slot utilities for 30-minute interval discretization and reservation.
 */

/**
 * Convert time (HH:mm) to a 30-minute slot index (0 to 48).
 * Supports 24:00 (index 48) for full 24-hour parking days.
 */
export function timeToSlotIndex(time: string): number {
  const [hourStr, minStr] = time.split(':');
  const hour = parseInt(hourStr, 10);
  const min = parseInt(minStr, 10);
  if (hour === 24 && min === 0) return 48;
  if (hour === 23 && min === 59) return 48;
  return hour * 2 + (min >= 30 ? 1 : 0);
}

/**
 * Convert a 30-minute slot index (0 to 48) back to HH:mm.
 */
export function slotIndexToTime(slotIndex: number): string {
  if (slotIndex >= 48) return '24:00';
  const hour = Math.floor(slotIndex / 2);
  const min = (slotIndex % 2) * 30;
  return `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}

export interface SlotInfo {
  time: string;
  slotIndex: number;
  slotKey: string; // {date}#{slotIndex}
}

/**
 * Generate 30-minute interval slots for half-open range [startTime, endTime).
 * For full-day 00:00 - 24:00, returns indices 0..47 (all 48 half-hour slots).
 */
export function getTimeSlotsForRange(
  date: string,
  startTime: string,
  endTime: string
): SlotInfo[] {
  const startIdx = timeToSlotIndex(startTime);
  const endIdx = timeToSlotIndex(endTime);

  const slots: SlotInfo[] = [];
  for (let idx = startIdx; idx < endIdx; idx++) {
    slots.push({
      time: slotIndexToTime(idx),
      slotIndex: idx,
      slotKey: `${date}#${idx}`,
    });
  }
  return slots;
}

/**
 * Generate all 30-minute start slots within operating hours [openTime, closeTime].
 * Caps at slot index 47 (23:30) when closeTime is 24:00.
 */
export function generateOperatingSlots(
  date: string,
  openTime: string,
  closeTime: string
): SlotInfo[] {
  const openIdx = timeToSlotIndex(openTime);
  const closeIdx = timeToSlotIndex(closeTime);
  const lastStartIdx = closeIdx >= 48 ? 47 : closeIdx;

  const slots: SlotInfo[] = [];
  for (let idx = openIdx; idx <= lastStartIdx; idx++) {
    slots.push({
      time: slotIndexToTime(idx),
      slotIndex: idx,
      slotKey: `${date}#${idx}`,
    });
  }
  return slots;
}