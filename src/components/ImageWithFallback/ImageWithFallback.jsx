import React, { useState } from 'react';

function buildFallbackSvg(label = 'Image') {
  const safeLabel = encodeURIComponent(label);
  return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect fill='%23f8fafc' width='400' height='300'/%3E%3Ctext fill='%2394a3b8' font-family='sans-serif' font-size='18' font-weight='600' x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle'%3E${safeLabel}%3C/text%3E%3C/svg%3E`;
}

export default function ImageWithFallback({
  src,
  alt,
  fallbackLabel = 'Product',
  className = '',
  ...props
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const fallbackSrc = buildFallbackSvg(fallbackLabel);
  const resolvedSrc = !src || failedSrc === src ? fallbackSrc : src;

  return (
    <img
      src={resolvedSrc}
      alt={alt || fallbackLabel}
      className={className}
      onError={() => {
        if (src && failedSrc !== src) {
          setFailedSrc(src);
        }
      }}
      {...props}
    />
  );
}
