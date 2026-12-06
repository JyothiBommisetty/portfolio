import { useEffect, useRef } from 'react';

export function LoadingScreen({onComplete}: {onComplete?: () => void}) {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const finish = (event: MessageEvent) => {
      if (event.source === frame.current?.contentWindow && event.origin === 'null' && event.data === 'astra-lake-loaded') onComplete?.();
    };
    window.addEventListener('message', finish);
    const fallback = window.setTimeout(() => onComplete?.(), 12000);
    return () => { window.removeEventListener('message', finish); clearTimeout(fallback); };
  }, [onComplete]);
  return <iframe ref={frame} sandbox="allow-scripts" title="Moonlit lake loading screen"
    src={import.meta.env.BASE_URL + 'moonlit-lake.html'} style={{position:'fixed',inset:0,width:'100%',height:'100%',border:0}} />;
}