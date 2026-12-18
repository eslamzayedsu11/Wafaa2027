export function HeartDefs() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <symbol id="h" viewBox="0 0 32 32">
          <path d="M16 27.6S3 19 3 11A8 8 0 0 1 16 5.9 8 8 0 0 1 29 11c0 8-13 16.6-13 16.6z" />
        </symbol>
        <linearGradient id="bigHeartGrad" x1="18%" y1="8%" x2="82%" y2="95%">
          <stop offset="0%" stopColor="#ff7a9a" />
          <stop offset="34%" stopColor="#e3697f" />
          <stop offset="70%" stopColor="#b02848" />
          <stop offset="100%" stopColor="#8a1235" />
        </linearGradient>
      </defs>
    </svg>
  );
}
