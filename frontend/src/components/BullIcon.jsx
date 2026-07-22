import React from 'react';

export default function BullIcon({ className = "w-5 h-5" }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M 18 22 C 14 16 22 14 26 18 C 28 20 30 24 32 28 C 34 24 36 20 38 18 C 42 14 50 16 46 22 C 43 26 38 29 36 32 L 32 38 L 28 32 C 26 29 21 26 18 22 Z" fill="currentColor"/>
      <circle cx="26" cy="27" r="2.5" fill="#FF7043"/>
      <circle cx="38" cy="27" r="2.5" fill="#FF7043"/>
      <path d="M 16 46 L 28 36 L 36 42 L 48 24 L 48 32 M 48 24 L 40 24" stroke="#FF7043" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
