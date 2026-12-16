// BrandLogo.jsx - E.S. Foundation Classes
// variants: 'full' (emblem + E.S. + FOUNDATION CLASSES), 'navbar' (small emblem + name), 'icon' (emblem only)

const SERIF = 'Georgia, Cambria, "Times New Roman", serif';

const HexEmblem = ({ size = 120, className = '' }) => (
  <svg
    width={size}
    height={size * (818 / 734)}
    viewBox="0 0 734 818"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`select-none ${className}`}
    role="img"
    aria-label="E.S. Foundation Classes emblem"
  >
    {/* E: left spine + 3 chevron bars */}
    <polygon
      fill="white"
      points="367,13 710,208 710,295 367,98 97,253 97,310 367,155 710,350 710,435 367,240 97,395 97,450 367,295 710,490 710,573 367,380 24,573 24,208"
    />
    {/* S: single ribbon */}
    <polygon
      fill="white"
      points="367,430 440,472 185,622 235,650 490,505 688,617 367,805 293,762 547,615 497,585 241,732 42,617"
    />
  </svg>
);

export default function BrandLogo({ variant = 'full', className = '' }) {
  if (variant === 'icon') {
    return <HexEmblem size={40} className={className} />;
  }

  if (variant === 'navbar') {
    return (
      <div className={`flex items-center gap-3 select-none ${className}`}>
        <HexEmblem size={34} className="shrink-0" />
        <div>
          <span
            className="block text-base font-black tracking-tight text-white leading-none"
            style={{ fontFamily: SERIF }}
          >
            E.S. Foundation
          </span>
          <span
            className="block mt-1 text-[10px] font-bold tracking-[0.22em] uppercase text-white/70"
            style={{ fontFamily: SERIF }}
          >
            Classes
          </span>
        </div>
      </div>
    );
  }

  // full
  return (
    <div className={`flex flex-col items-center text-center select-none ${className}`}>
      <div className="mb-6 transition-transform duration-500 hover:scale-105">
        <HexEmblem size={150} />
      </div>

      <h1
        className="text-6xl sm:text-7xl font-black text-white leading-none tracking-tight"
        style={{ fontFamily: SERIF, fontWeight: 900 }}
      >
        E.S.
      </h1>

      <p
        className="mt-3 text-xl sm:text-2xl font-black uppercase text-white leading-tight tracking-wide"
        style={{ fontFamily: SERIF, fontWeight: 900 }}
      >
        Foundation
        <br />
        Classes
      </p>
    </div>
  );
}