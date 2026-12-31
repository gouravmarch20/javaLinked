const indiaTime = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  dateStyle: 'medium',
  timeStyle: 'short',
  hour12: false,
});

export function dateLabel(value) {
  if (!value) return '';
  // Docker services return UTC timestamps without an offset.
  const timestamp = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(value) ? value : value + 'Z';
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? '' : indiaTime.format(date) + ' IST';
}
