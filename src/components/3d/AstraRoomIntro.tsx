export function AstraRoomIntro() {
  return (
    <div id="astra-intro" className="fixed inset-0 z-40 overflow-hidden bg-[#201b16]">
      <iframe
        title="Interactive garden study"
        src={import.meta.env.BASE_URL + 'astra/preview/index.html'}
        allow="autoplay"
        className="block h-full w-full border-0"
      />
    </div>
  );
}