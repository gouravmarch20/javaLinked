import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getPage, pageNumbers } from './pagination.js';

export default function PaginatedList({ items, renderItem, itemKey = item => item.id, empty, label, className = '', resetKey }) {
  const [page, setPage] = useState(1);
  const list = useRef(null);
  const previousReset = useRef(resetKey);
  const result = getPage(items, previousReset.current !== resetKey ? 1 : page);

  useEffect(() => {
    if (previousReset.current !== resetKey) {
      previousReset.current = resetKey;
      setPage(1);
    } else if (page !== result.page) {
      setPage(result.page);
    }
  }, [page, result.page, resetKey]);

  function goTo(target) {
    if (target === result.page || target < 1 || target > result.pageCount) return;
    setPage(target);
    list.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  if (!result.total) return empty || null;
  const buttonClass = 'grid h-9 min-w-9 place-items-center rounded-lg border border-slate-200 px-2 text-sm font-semibold transition-colors hover:bg-brand-50 disabled:opacity-40';

  return <div ref={list} className="min-w-0 scroll-mt-24">
    <div className={className}>{result.items.map(item => <div key={itemKey(item)}>{renderItem(item)}</div>)}</div>
    {result.pageCount > 1 && <nav aria-label={label + ' pagination'} className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3">
      <span className="text-xs text-slate-500">{result.firstItem}–{result.lastItem} of {result.total}</span>
      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" className={buttonClass} aria-label="Previous page" disabled={result.page === 1} onClick={() => goTo(result.page - 1)}><ChevronLeft size={17} /></button>
        {pageNumbers(result.page, result.pageCount).map((number, i) => number === '…'
          ? <span key={'gap-' + i} className="px-1 text-sm text-slate-400">…</span>
          : <button type="button" key={number} aria-label={'Page ' + number} aria-current={number === result.page ? 'page' : undefined}
              className={buttonClass + (number === result.page ? ' !border-brand-600 !bg-brand-600 text-white' : ' bg-white text-ink')}
              onClick={() => goTo(number)}>{number}</button>)}
        <button type="button" className={buttonClass} aria-label="Next page" disabled={result.page === result.pageCount} onClick={() => goTo(result.page + 1)}><ChevronRight size={17} /></button>
      </div>
    </nav>}
  </div>;
}
