import { forwardRef } from 'react';

export const LAYOUTS = {
  wide: { w: 640, h: 896, fs: 44 },
  narrow: { w: 420, h: 588, fs: 34 },
  short: { w: 610, h: 854, fs: 48 },
};

function Sheet() {
  return (
    <article className="sheet reference-sheet">
      <img
        src={`${import.meta.env.BASE_URL}assets/Gemini_Generated_Image_a272e48c9bab0618.png`}
        alt="Hogwarts acceptance letter"
        draggable="false"
      />
    </article>
  );
}

const Letter = forwardRef(function Letter({ layout }, ref) {
  const { w, h, fs } = LAYOUTS[layout];
  return (
    <div className="letter-layer" ref={ref}>
      <div className={`letter ${layout}`} style={{ width: w, height: h }}>
        <div className="folds" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`panel p${i}`} style={{ top: (i * h) / 3, height: h / 3 }}>
              <div className="face front"><div style={{ height: h, marginTop: (-i * h) / 3 }}><Sheet /></div></div>
              {i !== 1 && (
                <div className={`face back paper ${i === 0 ? 'outer' : ''}`}>
                  {i === 0 && <span className="fold-name" style={{ fontSize: fs }}>Yazdan Irfan</span>}
                </div>
              )}
              <div className="shade" />
            </div>
          ))}
        </div>
        <div className="flat"><Sheet /></div>
      </div>
    </div>
  );
});
export default Letter;
