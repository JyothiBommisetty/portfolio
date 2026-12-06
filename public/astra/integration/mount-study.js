/** Call when the host's loading screen releases its full-viewport intro container. */
export function mountStudy(container) {
  const frame = document.createElement('iframe');
  frame.title = 'Interactive garden study';
  frame.src = new URL('../preview/index.html', import.meta.url).href;
  frame.allow = 'autoplay';
  Object.assign(frame.style, { display: 'block', width: '100%', height: '100%', border: '0' });
  container.append(frame);
  return { element: frame, destroy() { frame.remove(); } };
}
