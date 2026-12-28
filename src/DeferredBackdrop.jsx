import React, { useEffect, useState } from 'react';
import { usePreviewUrl } from './PreviewImage';

// The exhibition remains usable while the optional WebGL effect downloads.
export default function DeferredBackdrop({ ready = true, src: landscapeSrc, mobileSrc, ...props }) {
  const [portrait, setPortrait] = useState(() => window.matchMedia('(max-aspect-ratio: 4/5)').matches);
  useEffect(() => {
    if (!mobileSrc) return;
    const query = window.matchMedia('(max-aspect-ratio: 4/5)');
    const update = () => setPortrait(query.matches);
    update(); query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, [mobileSrc]);
  const source = portrait && mobileSrc ? mobileSrc : landscapeSrc;
  const src = usePreviewUrl(source);
  const [Effect, setEffect] = useState(null);
  useEffect(() => {
    if (!ready || props.reduced || navigator.connection?.saveData) return;
    let alive = true;
    const timer = window.setTimeout(() => {
      import('./RefractiveBackdrop').then(module => {
        if (alive) setEffect(() => module.default);
      }).catch(() => { /* Keep the static background when offline or interrupted. */ });
    }, 1500);
    return () => { alive = false; window.clearTimeout(timer); };
  }, [ready, props.reduced]);
  if (!ready) return null;
  if (Effect && src && !props.reduced) return <Effect {...props} src={src} />;
  return <div className="immersiveBackdrop" aria-hidden="true">
    <picture>
      <img className="immersiveFallback" src={src} data-preview-src={source} alt="" fetchPriority="high" />
    </picture>
    <div className="immersiveShade" />
  </div>;
}
