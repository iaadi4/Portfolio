/** The green dot: something that is running now. The label is for screen readers and hover. */
export default function Dot({ label }: { label: string }) {
  return (
    <span className="live" title={label}>
      <span className="sr-only">{label}: </span>
    </span>
  );
}
