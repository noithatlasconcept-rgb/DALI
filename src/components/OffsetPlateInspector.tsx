import { useState } from 'react';

interface PlateChannel {
  id: 'C' | 'M' | 'Y' | 'K' | 'P1' | 'P2';
  code: string;
  name: string;
  color: string;
  coverage: string;
}

const PLATES: PlateChannel[] = [
  { id: 'C', code: 'C', name: 'Cyan', color: '#00A3E0', coverage: '18%' },
  { id: 'M', code: 'M', name: 'Magenta', color: '#E6007E', coverage: '42%' },
  { id: 'Y', code: 'Y', name: 'Yellow', color: '#FACC15', coverage: '35%' },
  { id: 'K', code: 'K', name: 'Key Black', color: '#181716', coverage: '26%' },
  { id: 'P1', code: 'S1', name: 'Đỏ DALI 186C', color: '#D42228', coverage: '68%' },
  { id: 'P2', code: 'S2', name: 'Nhũ Vàng 871C', color: '#D9A441', coverage: '14%' },
];

export default function OffsetPlateInspector() {
  const [active, setActive] = useState<Record<PlateChannel['id'], boolean>>({
    C: true,
    M: true,
    Y: true,
    K: true,
    P1: true,
    P2: true,
  });

  const togglePlate = (id: PlateChannel['id']) => {
    setActive((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetAll = () => {
    setActive({ C: true, M: true, Y: true, K: true, P1: true, P2: true });
  };

  const enabledCount = Object.values(active).filter(Boolean).length;

  return (
    <div className="plate-inspector">
      <div className="plate-header">
        <div>
          <h3 className="bento-title">Tách 6 Bản Kẽm Offset Trực Quan</h3>
          <p className="bento-sub">
            Bật hoặc tắt từng trục mực CMYK + 2 màu Spot Pantone để kiểm tra độ
            chồng màu chuẩn xác.
          </p>
        </div>
        <button
          type="button"
          className="plate-reset-btn"
          onClick={resetAll}
          disabled={enabledCount === 6}
        >
          Hiện đủ 6 bản
        </button>
      </div>

      {/* Interactive 6-Layer Press Proof Sheet */}
      <div className="plate-stage" aria-label="Bản in thử nghiệm tách 6 màu offset">
        <svg
          className="plate-svg"
          viewBox="0 0 540 280"
          fill="none"
          role="img"
          aria-label="Mô phỏng chồng 6 bản kẽm in offset cho ly giấy DALI"
        >
          {/* Paper die-cut fan template outline (trải phẳng ly giấy) */}
          <path
            d="M 55 58 Q 270 10 485 58 L 430 238 Q 270 202 110 238 Z"
            fill="var(--bg)"
            stroke="var(--border-strong)"
            strokeWidth="1.2"
            strokeDasharray="5 4"
          />

          {/* Registration crop marks */}
          <g stroke="var(--text-secondary)" strokeWidth="1" opacity="0.55">
            <circle cx="32" cy="36" r="6" />
            <line x1="22" y1="36" x2="42" y2="36" />
            <line x1="32" y1="26" x2="32" y2="46" />
            <circle cx="508" cy="36" r="6" />
            <line x1="498" y1="36" x2="518" y2="36" />
            <line x1="508" y1="26" x2="508" y2="46" />
          </g>

          {/* Clip inside paper cup fan die-cut */}
          <defs>
            <clipPath id="cup-fan-clip">
              <path d="M 55 58 Q 270 10 485 58 L 430 238 Q 270 202 110 238 Z" />
            </clipPath>
          </defs>

          <g clipPath="url(#cup-fan-clip)">
            {/* Plate C: Cyan cool ambient shade */}
            {active.C && (
              <path
                d="M 40 165 Q 190 120 340 170 T 510 155 L 510 260 L 40 260 Z"
                fill="#00A3E0"
                opacity="0.28"
              />
            )}

            {/* Plate Y: Warm Yellow base glow */}
            {active.Y && (
              <path
                d="M 40 150 Q 210 195 365 135 T 510 170 L 510 260 L 40 260 Z"
                fill="#FACC15"
                opacity="0.46"
              />
            )}

            {/* Plate M: Magenta dynamic sweep */}
            {active.M && (
              <path
                d="M 40 175 Q 250 115 410 185 T 520 140 L 520 260 L 40 260 Z"
                fill="#E6007E"
                opacity="0.34"
              />
            )}

            {/* Plate S1: Pantone 186C DALI Crimson Primary Signature */}
            {active.P1 && (
              <g>
                <path
                  d="M 40 182 Q 260 140 500 184 L 460 250 L 80 250 Z"
                  fill="#D42228"
                  opacity="0.92"
                />
                <text
                  x="270"
                  y="118"
                  textAnchor="middle"
                  fill="#D42228"
                  fontSize="44"
                  fontWeight="800"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  letterSpacing="-1.5"
                >
                  DALI
                </text>
              </g>
            )}

            {/* Plate S2: Metallic Gold Foil Accent */}
            {active.P2 && (
              <g>
                <path
                  d="M 52 174 Q 265 130 492 176"
                  stroke="#D9A441"
                  strokeWidth="5"
                  fill="none"
                />
                <circle
                  cx="270"
                  cy="104"
                  r="48"
                  stroke="#D9A441"
                  strokeWidth="2.4"
                  fill="none"
                />
              </g>
            )}

            {/* Plate K: Key Black crisp typography & micro registration */}
            {active.K && (
              <g>
                <text
                  x="270"
                  y="144"
                  textAnchor="middle"
                  fill="#181716"
                  fontSize="13.5"
                  fontWeight="700"
                  fontStyle="italic"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  Đựng vị ngon - Giữ chất riêng
                </text>
                <text
                  x="270"
                  y="206"
                  textAnchor="middle"
                  fill="#FAF8F5"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  OFFSET 6-COLOR · 300 DPI · SOY INK
                </text>
              </g>
            )}
          </g>

          {/* Die-cut fold dimension callout */}
          <text
            x="270"
            y="264"
            textAnchor="middle"
            fill="var(--text-secondary)"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
          >
            Bản trải phôi ly giấy ({enabledCount}/6 trục mực đang bật)
          </text>
        </svg>
      </div>

      {/* 6 Interactive Plate Toggles */}
      <div className="plate-controls" role="group" aria-label="Chọn trục màu offset">
        {PLATES.map((plate) => {
          const isOn = active[plate.id];
          return (
            <button
              key={plate.id}
              type="button"
              className={`plate-btn${isOn ? ' is-active' : ''}`}
              aria-pressed={isOn}
              onClick={() => togglePlate(plate.id)}
            >
              <span
                className="plate-swatch"
                style={{
                  background: isOn ? plate.color : 'transparent',
                  borderColor: plate.color,
                }}
              />
              <span className="plate-name">{plate.name}</span>
              <span className="plate-cov">{plate.coverage}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
