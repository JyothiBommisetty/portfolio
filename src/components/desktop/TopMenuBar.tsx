import { useEffect, useState } from 'react';
const menuItems = ['File', 'Edit', 'View', 'Window', 'Help'];

const localClock = new Intl.DateTimeFormat(undefined, {
  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
});

export function TopMenuBar() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const refresh = () => setNow(new Date());
    const timer = window.setInterval(refresh, 1000);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  return (
    <header className="h-7 shrink-0 glass-menubar border-b border-pink-200/70 px-3 flex items-center gap-3 text-xs font-medium text-pink-900 select-none">
      {menuItems.map(item => <span key={item}>{item}</span>)}
      <time className="ml-auto whitespace-nowrap tabular-nums" dateTime={now.toISOString()}>{localClock.format(now)}</time>
    </header>
  );
}