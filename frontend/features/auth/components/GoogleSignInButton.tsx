"use client";

import { useEffect, useRef, useState } from "react";
import { GoogleLogin } from "@react-oauth/google";

interface GoogleSignInButtonProps {
  onSuccess: (credential?: string) => void;
  onError: () => void;
}

/**
 * Google's own button only accepts a fixed pixel width, not a percentage —
 * so left as-is it never matches the surrounding form's width and leaves an
 * odd gap. This measures its container and keeps the button sized to match.
 */
export default function GoogleSignInButton({
  onSuccess,
  onError,
}: GoogleSignInButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number>();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.floor(entry.contentRect.width));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full">
      {width && (
        <GoogleLogin
          onSuccess={(res) => onSuccess(res.credential)}
          onError={onError}
          width={width}
          shape="pill"
          size="large"
          logo_alignment="center"
        />
      )}
    </div>
  );
}
