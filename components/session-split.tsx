/** FocusTrack's finding as a picture: each row is one session, filled squares are test records. */
export function SessionSplit() {
  const rows = 6, cols = 12;
  const random = [[1, 6, 10], [3, 4, 11], [0, 7, 9], [2, 5, 8], [1, 4, 10], [6, 9, 11]];
  const grid = (fair: boolean) => (
    <div aria-hidden className="grid gap-[5px]" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
      {Array.from({ length: rows * cols }, (_, i) => {
        const r = Math.floor(i / cols), c = i % cols;
        const test = fair ? r === 1 || r === 4 : random[r].includes(c);
        return <span key={i} className={`aspect-square ${test ? "bg-fill" : "border border-dim"}`} />;
      })}
    </div>
  );
  return (
    <div className="grid gap-8 sm:grid-cols-2">
      <figure>{grid(false)}<figcaption className="mt-3 text-sm">Random split. Every session leaks into the test.</figcaption></figure>
      <figure>{grid(true)}<figcaption className="mt-3 text-sm">Split by session. The test is truly unseen.</figcaption></figure>
      <p className="text-sm text-dim sm:col-span-2">Illustration. Each row is a session; filled squares are test records.</p>
    </div>
  );
}
