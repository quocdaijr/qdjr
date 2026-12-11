/** "08/2022 - Nay" → "08/2022 – Nay": a range takes an en dash, whatever the data typed. */
export const formatPeriod = (period: string) => period.replace(/\s*[-–—]\s*/, ' – ')
