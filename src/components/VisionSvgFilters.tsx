/**
 * Hidden inline SVG color matrix filter for scientifically grounded
 * Deuteranopia (red-green color blindness) simulation via CSS filter: url(...).
 * Values derived from Machado et al. (2009) severity 1.0 deuteranopia transform.
 */
export function VisionSvgFilters() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none fixed h-0 w-0 overflow-hidden"
    >
      <defs>
        <filter id="accesslens-deuteranopia" colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values="
              0.367322 0.860646 -0.227968 0 0
              0.280085 0.672501  0.047413 0 0
             -0.011820 0.042940  0.968881 0 0
              0        0         0        1 0
            "
          />
        </filter>
      </defs>
    </svg>
  );
}
