export function formatHour(hour) {
  const h = typeof hour === 'string'
    ? Number(hour.slice(0, 2))
    : Number(hour);

  if (h === 12) {
    return '12 noon';
  }

  if (h === 0 || h === 24) {
    return 'midnight';
  }

  const displayHour = h % 12;
  const period = h < 12 ? 'am' : 'pm';

  return `${displayHour} ${period}`;
}

export function formatRupees(paise) {
  const rupees = Math.floor(paise / 100);
  const remainingPaise = paise % 100;

  const formattedRupees = rupees.toLocaleString('en-IN');

  if (remainingPaise === 0) {
    return `₹${formattedRupees}`;
  }

  return `₹${formattedRupees}.${String(remainingPaise).padStart(2, '0')}`;
}