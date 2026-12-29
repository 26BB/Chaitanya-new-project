'use client';

interface AtlanticHorizonArtProps {
  className?: string;
}

export default function AtlanticHorizonArt({
  className = '',
}: AtlanticHorizonArtProps) {
  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none ${className}`}
      aria-label="Atlantic Twilight Horizon seascape"
      role="img"
      style={{
        background:
          'linear-gradient(180deg, #222E38 0%, #3B4D59 22%, #6B7E85 39%, #A9B0AA 50%, #D6CBB8 57%, #4E6068 57.4%, #32424B 67%, #1E2A31 82%, #121A1F 100%)',
      }}
    >
      {/* Horizon twilight glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 46% 24% at 62% 57%, rgba(236, 216, 188, 0.56) 0%, rgba(190, 178, 162, 0.2) 45%, rgba(34, 46, 56, 0) 100%)',
        }}
      />

      {/* Soft dusk cloud wisps */}
      <div
        className="absolute rounded-full pointer-events-none blur-md"
        style={{
          left: '8%',
          top: '38%',
          width: '54%',
          height: '5%',
          background: 'rgba(232, 226, 214, 0.14)',
        }}
      />
      <div
        className="absolute rounded-full pointer-events-none blur-md"
        style={{
          left: '48%',
          top: '33%',
          width: '44%',
          height: '4%',
          background: 'rgba(220, 214, 204, 0.11)',
        }}
      />

      {/* Ocean shimmer reflection */}
      <div
        className="absolute inset-x-0 pointer-events-none"
        style={{
          top: '57%',
          height: '28%',
          background:
            'radial-gradient(ellipse 32% 48% at 62% 8%, rgba(226, 210, 186, 0.36) 0%, rgba(130, 145, 148, 0.11) 52%, rgba(18, 26, 31, 0) 100%)',
        }}
      />

      {/* Subtle layered horizontal swell lines */}
      <div
        className="absolute inset-x-0 pointer-events-none"
        style={{
          top: '62%',
          height: '1px',
          background:
            'linear-gradient(90deg, transparent 5%, rgba(222,226,228,0.16) 45%, rgba(238,224,202,0.28) 62%, transparent 94%)',
        }}
      />
      <div
        className="absolute inset-x-0 pointer-events-none"
        style={{
          top: '68%',
          height: '1px',
          background:
            'linear-gradient(90deg, transparent 14%, rgba(214,220,224,0.12) 52%, rgba(230,218,198,0.18) 66%, transparent 92%)',
        }}
      />
      <div
        className="absolute inset-x-0 pointer-events-none"
        style={{
          top: '76%',
          height: '1px',
          background:
            'linear-gradient(90deg, transparent 8%, rgba(208,216,220,0.09) 48%, transparent 88%)',
        }}
      />
      <div
        className="absolute inset-x-0 pointer-events-none"
        style={{
          top: '85%',
          height: '1px',
          background:
            'linear-gradient(90deg, transparent 20%, rgba(202,212,216,0.07) 58%, transparent 95%)',
        }}
      />

      {/* Soft mist seam across horizon */}
      <div
        className="absolute inset-x-0 pointer-events-none"
        style={{
          top: '55.5%',
          height: '3.5%',
          background:
            'linear-gradient(180deg, rgba(214,205,190,0) 0%, rgba(214,205,190,0.24) 50%, rgba(214,205,190,0) 100%)',
        }}
      />
    </div>
  );
}
