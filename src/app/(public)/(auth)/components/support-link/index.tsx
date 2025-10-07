'use client';

import { useState, useEffect } from 'react';

export default function SupportLink() {
  const [url, setUrl] = useState("https://keross.com/support");

  useEffect(() => {
    const currentUrl = window.location.href;
    const encodedUrl = encodeURIComponent(currentUrl);
    const finalUrl = `https://keross.com/support//?your-url=${encodedUrl}`;
    setUrl(finalUrl);
  }, []);

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className='support-text underline'
    >
      Looking for Support?
    </a>
  );
}
