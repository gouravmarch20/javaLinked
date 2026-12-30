export const PAGE_SIZE = 7;

// Keep page calculations independent of the DOM so any list can reuse them.
export function getPage(items, requestedPage = 1) {
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const requested = Number.isFinite(Number(requestedPage)) ? Math.trunc(Number(requestedPage)) : 1;
  const page = Math.min(pageCount, Math.max(1, requested));
  const start = (page - 1) * PAGE_SIZE;
  return {
    page, pageCount, total,
    firstItem: total ? start + 1 : 0,
    lastItem: Math.min(start + PAGE_SIZE, total),
    items: items.slice(start, start + PAGE_SIZE)
  };
}

// Show all page numbers for short lists and keep controls compact for long lists.
export function pageNumbers(page, pageCount) {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const numbers = [...new Set([1, pageCount, page - 2, page - 1, page, page + 1, page + 2])]
    .filter(n => n >= 1 && n <= pageCount)
    .sort((a, b) => a - b);
  return numbers.flatMap((n, i) => i > 0 && n - numbers[i - 1] > 1 ? ['…', n] : [n]);
}

