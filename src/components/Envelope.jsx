import { forwardRef } from 'react';
import { Crest, SealFace } from './Art.jsx';

// Envelope geometry in a 100 x 66 box.
const SHARDS = [
  'polygon(50% 50%, 38% 0, 0 0, 0 38%)', 'polygon(50% 50%, 0 38%, 0 100%, 30% 100%)',
  'polygon(50% 50%, 30% 100%, 100% 100%, 100% 72%)', 'polygon(50% 50%, 100% 72%, 100% 18%)',
  'polygon(50% 50%, 100% 18%, 100% 0, 38% 0)',
];

const Envelope = forwardRef(function Envelope({ name, paper, onOpen, onFlip, flipped, ready, sheet }, ref) {
  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (event.key === 'Enter') onOpen();
      else onFlip();
    }
  };
  return (
    <div className="env-pos" ref={ref}>
      <div className={`env ${ready ? 'ready' : ''} ${flipped ? 'flipped' : ''}`} role="button" tabIndex={ready ? 0 : -1}
        aria-label={flipped ? 'Envelope showing the delivery address. Click to turn it back.' : `View the delivery address or break the seal and open the letter for ${name}`}
        onClick={onFlip} onKeyDown={handleKeyDown}>
        <div className="env-shadow" />
        <div className="env-body">
          <div className="env-back paper">
            <div className="back-address">
              <span>To the boy who lives at</span>
              <strong>A7/103 Subhash Nagar Housing Complex Rishra Hooghly</strong>
              <em>Pin - 712249</em>
            </div>
          </div>
          <div className="env-sheet paper" style={{ height: `${(88 * sheet.h) / 3 / sheet.w}em` }}>
            <img
              className="envelope-reference-sheet"
              src={`${import.meta.env.BASE_URL}assets/Gemini_Generated_Image_a272e48c9bab0618.png`}
              alt=""
              draggable="false"
            />
          </div>
          <div className="env-pocket">
            <svg viewBox="0 0 100 66" preserveAspectRatio="none">
              <defs>
                <pattern id="pp" patternUnits="userSpaceOnUse" width="100" height="100"><image href={paper} width="100" height="100" preserveAspectRatio="none" /></pattern>
                <filter id="lift" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="-0.35" stdDeviation="0.7" floodColor="#3a2008" floodOpacity="0.45" /></filter>
              </defs>
              <g fill="url(#pp)" stroke="#a78650" strokeWidth="0.18">
                <path d="M0 0L47 38L0 66Z" filter="url(#lift)" />
                <path d="M100 0L53 38L100 66Z" filter="url(#lift)" />
                <path d="M0 66L45 34Q50 31 55 34L100 66Z" filter="url(#lift)" />
              </g>
              <path d="M0 0L47 38L0 66Z" fill="#6b4416" opacity="0.1" />
              <path d="M100 0L53 38L100 66Z" fill="#6b4416" opacity="0.16" />
              <g fill="none" stroke="#9a772f" strokeWidth="0.25">
                <path d="M2.5 14V63.5H97.5V14" /><path d="M3.8 16V62.2H96.2V16" strokeWidth="0.12" />
                <path d="M3.8 56Q9 57 10 62.2M96.2 56Q91 57 90 62.2" />
              </g>
            </svg>
            <div className="address">
              <span>To</span>
              <strong style={{ fontSize: `${Math.min(5.4, 130 / Math.max(name.length, 1))}em` }}>{name}</strong>
              <em>By Owl Post, with all haste</em>
            </div>
          </div>
          <div className="env-flap">
            <div className="flap-face flap-front paper">
              <svg viewBox="0 0 100 44" preserveAspectRatio="none" fill="none" stroke="#9a772f">
                <path d="M3 1.6L47.6 39.6Q50 41.4 52.4 39.6L97 1.6Z" strokeWidth="0.25" />
                <path d="M6.5 3L47.8 38Q50 39.4 52.2 38L93.5 3Z" strokeWidth="0.12" />
              </svg>
              <Crest className="env-crest" />
            </div>
            <div className="flap-face flap-back" />
          </div>
          <div className="seal" onClick={(event) => { event.stopPropagation(); onOpen(); }} role="button" tabIndex={ready ? 0 : -1} aria-label="Break the seal">
            <div className="seal-glow" />
            {SHARDS.map((clip, i) => <div key={i} className="shard" style={{ clipPath: clip }}><SealFace /></div>)}
            <svg className="crack" viewBox="0 0 100 100" aria-hidden="true"><path pathLength="1" d="M38 2L46 27L41 38L50 50L34 70L30 96M50 50L70 56L96 70M50 50L72 38L97 20" /></svg>
          </div>
        </div>
      </div>
    </div>
  );
});
export default Envelope;
