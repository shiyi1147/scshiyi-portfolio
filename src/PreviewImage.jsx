import React, { useLayoutEffect, useState } from 'react';

// The entry script owns a small, document-scoped set of preview requests.
// Never substitute thumbnails for the original gallery or download assets.
export function usePreviewUrl(src) {
  const pending = src && window.__portfolioLandingImages?.get(new URL(src, document.baseURI).href);
  const [preview, setPreview] = useState(null);
  useLayoutEffect(() => {
    if (!pending) return;
    let active = true;
    pending.then(url => { if (active) setPreview({ src, url: url || src }); });
    return () => { active = false; };
  }, [pending, src]);
  if (!pending) return src;
  return preview?.src === src ? preview.url : undefined;
}

export default function PreviewImage({ src, ...props }) {
  const url = usePreviewUrl(src);
  return <img {...props} src={url} data-preview-src={src}/>;
}
