import { Fragment } from "react";

/**
 * On phones (<768px) keeps hyphenated words such as "Pop-up" on one line, so a narrow column never breaks them
 * after the hyphen ("Pop- / up"). Everything else wraps normally.
 */
export function KeepHyphenated({ text }: { text: string }) {
  const parts = text.split(/(\S+-\S+)/g);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <span key={i} className="max-md:whitespace-nowrap">
            {p}
          </span>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}
