'use client';

import Link from 'next/link';

export function AppLink({
  href,
  onNavigate,
  className,
  children,
  onClick,
  ...rest
}) {
  return (
    <Link
      href={href}
      className={className}
      onClick={(e) => {
        if (onClick) onClick(e);
        if (onNavigate && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
          onNavigate(href);
        }
      }}
      {...rest}
    >
      {children}
    </Link>
  );
}
