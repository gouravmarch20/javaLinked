import { Check, UserPlus, UserMinus, X } from 'lucide-react';
import { useNetwork } from '../context/NetworkContext.jsx';
import { useAction } from '../hooks/useAction.js';
import { ErrorMessage } from './ui.jsx';

export default function ConnectionActions({ userId, mode = 'discover' }) {
  const { changeConnection } = useNetwork();
  const { busy, error, run } = useAction();

  function act(type) {
    if (type === 'remove' && !window.confirm('Remove this connection?')) return;
    run(() => changeConnection(type, userId));
  }

  return <div className="min-w-0">
    <div className="flex flex-wrap items-center gap-2">
      {mode === 'discover' && <button type="button" className="btn-secondary !border-brand-100 !text-brand-700" onClick={() => act('connect')} disabled={busy}><UserPlus size={15} /> Connect</button>}
      {mode === 'incoming' && <>
        <button type="button" className="btn-primary" onClick={() => act('accept')} disabled={busy}><Check size={15} /> Accept</button>
        <button type="button" className="btn-secondary" onClick={() => act('reject')} disabled={busy}>Decline</button>
      </>}
      {mode === 'outgoing' && <>
        <span className="badge">Pending</span>
        <button type="button" className="btn-secondary" onClick={() => act('cancel')} disabled={busy}><X size={15} /> Cancel</button>
      </>}
      {mode === 'connection' && <button type="button" className="btn-danger" onClick={() => act('remove')} disabled={busy}><UserMinus size={15} /> Remove</button>}
    </div>
    {error && <div className="mt-3"><ErrorMessage message={error} /></div>}
  </div>;
}
