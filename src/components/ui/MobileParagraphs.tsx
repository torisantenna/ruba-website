/**
 * Long copy made of separate points: phones (<768px) show one sentence per paragraph with a 10px gap;
 * tablet/desktop render the original single text run unchanged. Wording is never altered.
 */
export function MobileParagraphs({ text }: { text: string }) {
  const parts = text.split(/(?<=[.。!?！？])\s*/).filter(Boolean);
  return (
    <>
      <span className="max-md:hidden">{text}</span>
      {parts.map((s, i) => (
        <span key={i} className={`block md:hidden ${i ? "mt-2.5" : ""}`}>
          {s}
        </span>
      ))}
    </>
  );
}
