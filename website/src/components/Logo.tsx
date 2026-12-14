/** Same artwork as src/app/icon.svg: stacked notes feeding a chat bubble. */
export default function Logo({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a78bfa" />
          <stop offset="1" stopColor="#6d28d9" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#logo-g)" />
      <rect x="18" y="10" width="24" height="30" rx="4" fill="#fff" opacity=".45" />
      <rect x="12" y="15" width="24" height="30" rx="4" fill="#fff" />
      <path d="M17 23h14M17 29h14M17 35h9" stroke="#8b5cf6" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M36 33h14a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5h-5l-6 5v-5h-3a5 5 0 0 1-5-5v-8a5 5 0 0 1 5-5z"
        fill="#1e1b4b"
        stroke="#fff"
        strokeWidth="2"
      />
      <path d="M43 36.5l1.6 3.4 3.4 1.6-3.4 1.6-1.6 3.4-1.6-3.4-3.4-1.6 3.4-1.6z" fill="#c4b5fd" />
    </svg>
  );
}
