import React from 'react';

const PixelCorner = ({ className = "" }) => (
  <span className={`absolute h-2 w-2 bg-[#72f1ff] ${className}`} />
);

export const PixelPanel = ({ children, className = "", ...props }) => (
  <div className={`relative border-4 border-[#11152e] bg-[#f5e8ff] shadow-[4px_4px_0_#11152e] ${className}`} {...props}>
    <PixelCorner className="-left-1 -top-1" />
    <PixelCorner className="-right-1 -top-1 bg-[#ff77c8]" />
    {children}
  </div>
);