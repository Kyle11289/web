import { asset } from './assets.js';

/**
 * Left & right flanking sculptural crescent brackets cropped losslessly from
 * the user's original `khung cuối.png` (exact original colors & native aspect ratio).
 */
export default function QuoteThornFrame({ variant = 'dark' }) {
  return (
    <>
      <img
        className={`quote-side-frame is-left is-${variant}`}
        src={asset('images/khung-cuoi-left.png')}
        width="271"
        height="278"
        alt=""
        aria-hidden="true"
        decoding="async"
      />
      <img
        className={`quote-side-frame is-right is-${variant}`}
        src={asset('images/khung-cuoi-right.png')}
        width="284"
        height="278"
        alt=""
        aria-hidden="true"
        decoding="async"
      />
    </>
  );
}
