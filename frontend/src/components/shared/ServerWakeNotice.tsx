import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

const baseURL = import.meta.env['VITE_API_URL'] ?? 'http://localhost:8000';

type Status = 'checking' | 'waking' | 'ready' | 'down';

/**
 * The demo API runs on free hosting that sleeps when idle; the first request
 * can take up to a minute. Ping the health route and explain the wait.
 */
export function ServerWakeNotice() {
  const [status, setStatus] = useState<Status>('checking');

  useEffect(() => {
    let active = true;
    const slow = window.setTimeout(() => active && setStatus((s) => (s === 'checking' ? 'waking' : s)), 2500);
    const ping = async (attempt: number): Promise<void> => {
      const ctrl = new AbortController();
      const timer = window.setTimeout(() => ctrl.abort(), 70_000);
      try {
        const res = await fetch(`${baseURL}/up`, { signal: ctrl.signal });
        if (!res.ok) throw new Error(String(res.status));
        if (active) setStatus('ready');
      } catch {
        if (!active) return;
        if (attempt < 2) await ping(attempt + 1);
        else setStatus('down');
      } finally {
        window.clearTimeout(timer);
      }
    };
    void ping(0);
    return () => {
      active = false;
      window.clearTimeout(slow);
    };
  }, []);

  if (status === 'waking') {
    return (
      <div role="status" className="mb-5 flex items-start gap-2.5 rounded-lg border border-brand/30 bg-brand/10 px-3.5 py-3 text-sm">
        <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-brand" aria-hidden />
        <span>Starting the demo server. It runs on free hosting that sleeps when idle, so the first load can take up to a minute.</span>
      </div>
    );
  }
  if (status === 'down') {
    return (
      <div role="alert" className="mb-5 rounded-lg border border-destructive/40 bg-destructive/10 px-3.5 py-3 text-sm">
        The demo server is not responding right now. Please try again in a minute.
      </div>
    );
  }
  return null;
}
