import { useId } from 'react';

/**
 * Hero "HVL" Wordmark — solid crimson editorial serif "HVL" layered ON TOP
 * of the explosive jagged red-outlined shards & liquid splatter radiating underneath.
 */
const SHARD_PATHS = [
  // Main organic liquid-splatter web & razor spikes radiating behind H -> V -> L
  'M 102 36 L 268 188 C 296 174, 338 156, 366 122 L 424 44 L 382 146 C 414 166, 466 172, 514 150 L 638 56 L 542 174 C 584 188, 636 184, 686 154 L 848 64 L 716 182 C 748 206, 804 214, 868 194 L 1018 142 L 882 222 C 896 246, 948 272, 1044 318 L 892 268 C 854 274, 816 298, 792 332 L 946 446 L 758 318 C 722 308, 678 320, 646 352 L 694 438 L 616 336 C 574 320, 526 322, 486 350 L 428 444 L 460 328 C 430 304, 386 298, 344 316 L 214 416 L 316 294 C 294 268, 252 254, 198 262 L 66 286 L 218 232 C 234 212, 232 192, 102 36 Z',
  // Secondary razor diagonal slash behind H stem
  'M 148 164 L 278 216 L 412 248 L 270 226 L 148 164 Z',
  // Sharp needle spike shooting upper-left to lower-center behind V
  'M 488 78 L 552 224 L 626 392 L 538 234 L 488 78 Z',
  // Cross-slash behind V-L junction
  'M 648 256 L 784 226 L 964 198 L 788 238 L 648 256 Z',
  // Lower jagged spur off L foot
  'M 790 368 L 886 356 L 992 366 L 882 370 L 790 368 Z',
  // Upper fine splinter over H-V bridge
  'M 326 98 L 392 172 L 474 228 L 382 182 L 326 98 Z',
];

const INNER_EYELETS = [
  'M 328 214 C 344 202, 368 206, 366 226 C 364 242, 336 244, 326 232 C 320 224, 322 218, 328 214 Z',
  'M 546 210 C 562 198, 588 204, 584 224 C 580 240, 552 242, 544 228 C 540 220, 542 214, 546 210 Z',
  'M 758 246 C 774 236, 796 244, 790 262 C 784 276, 760 274, 754 260 C 752 254, 754 249, 758 246 Z',
  'M 456 266 C 468 258, 484 264, 480 278 C 476 290, 458 288, 454 276 Z',
];

export default function HeroHvlWordmark() {
  const uid = useId().replace(/:/g, '');
  const textShadowId = `hvl-text-shadow-${uid}`;

  return (
    <h1 id="hero-title" className="hero-hvl-entropy">
      <span className="visually-hidden">HVL</span>
      <svg
        className="hero-hvl-svg"
        viewBox="0 0 1120 480"
        role="img"
        aria-label="HVL"
        focusable="false"
      >
        <defs>
          <filter id={textShadowId} x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#000000" floodOpacity="0.82" />
          </filter>
        </defs>

        {/* Layer 1 (UNDERNEATH): Explosive crimson-outlined jagged shards & droplets */}
        <g fill="none" stroke="#e81022" strokeWidth="2.35" strokeLinejoin="round" strokeLinecap="round" opacity="0.92">
          {SHARD_PATHS.map((d, i) => (
            <path key={i} d={d} />
          ))}
          {INNER_EYELETS.map((d, i) => (
            <path key={i} d={d} strokeWidth="1.9" />
          ))}
        </g>

        <g fill="#e81022" opacity="0.92">
          <circle cx="386" cy="242" r="5.5" />
          <circle cx="624" cy="202" r="4.8" />
          <circle cx="712" cy="284" r="3.6" />
          <circle cx="242" cy="286" r="3.2" />
          <circle cx="842" cy="186" r="3.4" />
          <ellipse cx="144" cy="238" rx="7" ry="1.8" transform="rotate(-14 144 238)" />
          <ellipse cx="964" cy="264" rx="8" ry="1.8" transform="rotate(18 964 264)" />
        </g>

        {/* Layer 2 (ON TOP): Solid, crisp, commanding crimson editorial serif H V L */}
        <g filter={`url(#${textShadowId})`}>
          <text
            x="560"
            y="348"
            textAnchor="middle"
            fill="#e21022"
            fontFamily="'Libre Bodoni', 'Viaoda Libre', Georgia, serif"
            fontWeight="700"
            fontSize="332"
            letterSpacing="16"
          >
            HVL
          </text>
        </g>
      </svg>
    </h1>
  );
}
