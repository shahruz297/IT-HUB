export function calculateWorkedHours(
  clockIn: Date,
  clockOut: Date,
  hadLunch: boolean
): number {
  const diffMs = clockOut.getTime() - clockIn.getTime();
  let hours = diffMs / (1000 * 60 * 60);
  if (hadLunch) {
    hours = Math.max(0, hours - 1);
  }
  return Math.round(hours * 100) / 100;
}

export function calculateHourlyEarnings(
  workedHours: number,
  hourlyRate: number
): number {
  return Math.round(workedHours * hourlyRate);
}

export function calculateTripEarnings(
  tripCount: number,
  pricePerTrip: number
): number {
  return tripCount * pricePerTrip;
}
