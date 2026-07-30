import React, { useState, useEffect, useRef } from 'react';

interface PDFDownloadLinkProps {
  generateFn: () => any; // Function returning the jsPDF document
  filename: string;
  className?: string;
  children: React.ReactNode;
  id?: string;
}

export const PDFDownloadLink: React.FC<PDFDownloadLinkProps> = ({
  generateFn,
  filename,
  className = '',
  children,
  id
}) => {
  const [href, setHref] = useState<string>('#');
  const [isGenerating, setIsGenerating] = useState(false);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    
    // Lazily pre-generate the PDF URL in the background after a small delay.
    // This removes heavy computation from the reactive thread during initial block rendering
    const timer = setTimeout(async () => {
      if (!isMounted.current) return;
      try {
        const potentialPromise = generateFn();
        const doc = (potentialPromise instanceof Promise || (potentialPromise && typeof potentialPromise.then === 'function'))
          ? await potentialPromise
          : potentialPromise;
        if (doc && isMounted.current) {
          const blob = doc.output('blob');
          const blobUrl = URL.createObjectURL(blob);
          setHref(blobUrl);
        }
      } catch (err) {
        console.warn("Background PDF pre-generation failed gracefully:", err);
      }
    }, 600); // 600ms delay for seamless first-load rendering

    return () => {
      isMounted.current = false;
      clearTimeout(timer);
    };
  }, []);

  // Ensure we revoke the created blob URL on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      if (href && href !== '#') {
        URL.revokeObjectURL(href);
      }
    };
  }, [href]);

  // Performs standard programmatic file triggering
  const triggerDownload = (blobUrl: string) => {
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      if (link.parentNode) {
        document.body.removeChild(link);
      }
      // Clean up object URL after download is triggered
      URL.revokeObjectURL(blobUrl);
    }, 5000);
  };

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // If we already compiled the PDF in the background, we let the native link click happen.
    if (href !== '#') {
      return;
    }

    // If it's not ready yet, stop default '#' routing and scroll-up, and build on-the-fly!
    e.preventDefault();
    if (isGenerating) return;

    setIsGenerating(true);
    
    // Defer the generation with an async immediately invoked sequence
    (async () => {
      try {
        const potentialPromise = generateFn();
        const doc = (potentialPromise instanceof Promise || (potentialPromise && typeof potentialPromise.then === 'function'))
          ? await potentialPromise
          : potentialPromise;
        if (doc) {
          const blob = doc.output('blob');
          const blobUrl = URL.createObjectURL(blob);
          if (isMounted.current) {
            setHref(blobUrl);
          }
          triggerDownload(blobUrl);
        }
      } catch (err) {
        console.error("Dynamic on-click PDF compiler failed:", err);
      } finally {
        if (isMounted.current) {
          setIsGenerating(false);
        }
      }
    })();
  };

  return (
    <a
      id={id}
      href={href}
      download={filename}
      onClick={handleClick}
      className={`${className} ${isGenerating ? 'opacity-65 cursor-wait select-none' : ''}`}
      rel="noreferrer"
    >
      {children}
    </a>
  );
};
