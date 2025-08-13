
'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';

const Preloader = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const handleLoad = () => {
      setIsLoading(false);
    };

    // Check if the document is already loaded
    if (document.readyState === 'complete') {
      handleLoad();
    } else {
      window.addEventListener('load', handleLoad);
    }

    return () => {
      window.removeEventListener('load', handleLoad);
    };
  }, []);

  if (!isLoading) return null;

  return (
    <div className="preloader-container">
      <Image
        src="/preloader.gif"
        alt="Loading..."
        width={200} // Adjust as needed for proper sizing
        height={200} // Adjust as needed for proper sizing
        unoptimized={true} // For GIFs, often better to not optimize
      />
    </div>
  );
};

export default Preloader;
