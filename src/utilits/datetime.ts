import { DateTime, Interval } from 'luxon';



export const toOrgTime = (date:Date,timezone:string):DateTime =>{
    return DateTime.fromJSDate(date, { zone: 'utc' }).setZone(timezone);
}

export const toUTCDate= (dt: DateTime):Date =>{
    return dt.toUTC().toJSDate();
}

/**
 * Build a Luxon DateTime from a date string + time string in the org's timezone.
 * Example: date="2025-06-01", time="09:00" → DateTime in org tz
 */ 

export const buildOrgDateTime = (dateStr:string,timeStr:string, timezone:string):DateTime =>{
    return DateTime.fromFormat(`${dateStr} ${timeStr}`, 'yyyy-MM-dd HH:mm', { zone: timezone });
}
//Check if two time ranges overlap (inclusive of buffer).

export const doRangesOverlap = (
  aStart: DateTime,
  aEnd: DateTime,
  bStart: DateTime,
  bEnd: DateTime
): boolean => {
  // A starts before B ends AND A ends after B starts
  return aStart < bEnd && aEnd > bStart;
};

// Add buffer minutes to both sides of a booking time range 

export const applyBuffer = (
  start: DateTime,
  end: DateTime,
  bufferMinutes: number
): { bufferedStart: DateTime; bufferedEnd: DateTime } => {
  return {
    bufferedStart: start.minus({ minutes: bufferMinutes }),
    bufferedEnd: end.plus({ minutes: bufferMinutes }),
  };
};
/**
 * Check if a given DateTime is a valid IANA timezone string.
 */
export const isValidTimezone = (tz: string): boolean => {
  try {
    const dt = DateTime.now().setZone(tz);
    return dt.isValid;
  } catch {
    return false;
  }
};
 

 // Get today's date string in org's timezone (YYYY-MM-DD).


export const getTodayInOrgTz = (timezone: string): string => {
  return DateTime.now().setZone(timezone).toISODate()!;
};