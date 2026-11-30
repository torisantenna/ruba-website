/**
 * A designed line break that applies from 768px up only. Below that the two halves of the
 * sentence flow together (a space is kept), so phones don't get a forced break followed by a
 * natural wrap — the "staircase" effect on narrow screens. Desktop rendering is unchanged.
 */
export function BrDesktop() {
  return (
    <>
      {" "}
      <br className="max-md:hidden" />
    </>
  );
}
