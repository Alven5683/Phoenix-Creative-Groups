"use client";
import React from "react";

interface SafeHtmlContentProps {
  html: string;
  className?: string;
  style?: React.CSSProperties;
}

const SafeHtmlContent: React.FC<SafeHtmlContentProps> = ({ html, className, style }) => {
  const [sanitized, setSanitized] = React.useState("");

  React.useEffect(() => {
    let isMounted = true;
    import("dompurify").then((DOMPurify) => {
      if (isMounted) {
        setSanitized(DOMPurify.default.sanitize(html));
      }
    });
    return () => {
      isMounted = false;
    };
  }, [html]);

  // A link straight to a heading arrives before the text does, so go there once the text is in.
  React.useEffect(() => {
    if (!sanitized || !window.location.hash) return;
    try {
      document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView();
    } catch {
      // The address has a stray % in it, so there is no heading to go to.
    }
  }, [sanitized]);

  return (
    <div
      className={className}
      style={style}
      dangerouslySetInnerHTML={{ __html: sanitized }}
    />
  );
};

export default SafeHtmlContent;
