// Line "opens in a new tab" arrow. Drawn as SVG because the ↗ character
// turns into a colour emoji on iPhones.
function ExternalIcon() {
  return (
    <svg className="ext-icon" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path d="M3.5 8.5 8.5 3.5M4.5 3.5h4v4" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default ExternalIcon;
