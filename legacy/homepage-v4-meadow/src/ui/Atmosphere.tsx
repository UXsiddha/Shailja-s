/* The page's sky, continued below the hero.
 * One fixed layer behind every section: a base sheet (just under the sunset sky) and three more sheets
 * — peach, golden hour, dusky rose — each a pre-painted gradient. Sections opt in with data-atmos="b|c|d";
 * ScrollFX crossfades the matching sheet's opacity as that section arrives, so the colour shifts are
 * scrubbed to scroll and only ever composite (no gradient is repainted while scrolling).
 * A soft gold "sun" glow drifts down the page a little slower than the content. */
export default function Atmosphere() {
  return (
    <div className="atmos" aria-hidden="true">
      <i className="atmos__s atmos__s--a" />
      <i className="atmos__s atmos__s--b" data-atmos-sheet="b" />
      <i className="atmos__s atmos__s--c" data-atmos-sheet="c" />
      <i className="atmos__s atmos__s--d" data-atmos-sheet="d" />
      <i className="atmos__sun" data-atmos-sun />
    </div>
  );
}
