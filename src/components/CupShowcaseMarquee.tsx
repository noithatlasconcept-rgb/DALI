import { useState } from 'react';
import { CupSizeId, LidTypeId } from './PaperCup3DCanvas';

export interface CupGallerySample {
  id: string;
  title: string;
  category: string;
  specs: string;
  inkRecipe: string;
  finishNote: string;
  src: string;
  objectPosition?: string;
  presetSize: CupSizeId;
  presetStock: '1pe' | '2pe' | 'kraft' | 'double-wall';
  presetInk: 'cmyk4' | 'offset6' | 'offset6-foil';
  presetLid: LidTypeId;
}

interface CupShowcaseMarqueeProps {
  rowOne: CupGallerySample[];
  rowTwo: CupGallerySample[];
  onApplyPreset: (sample: CupGallerySample) => void;
}

export default function CupShowcaseMarquee({
  rowOne,
  rowTwo,
  onApplyPreset,
}: CupShowcaseMarqueeProps) {
  const [selectedSample, setSelectedSample] = useState<CupGallerySample | null>(
    null
  );

  // Duplicate arrays for seamless infinite CSS loop
  const trackOne = [...rowOne, ...rowOne];
  const trackTwo = [...rowTwo, ...rowTwo];

  const handleSelectAndScroll = (sample: CupGallerySample) => {
    onApplyPreset(sample);
    setSelectedSample(null);
    const orderEl = document.getElementById('order');
    orderEl?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="gallery" className="marquee-section" aria-label="Bộ sưu tập mẫu ly giấy in offset 6 màu">
      <div className="container marquee-header">
        <div>
          <span className="section-kicker">
            Bộ Sưu Tập Năng Lực In Ấn · Offset 6 Màu DALI
          </span>
          <h2 className="section-title">
            Hàng trăm sắc thái thương hiệu trên từng thân ly.
          </h2>
        </div>
        <p className="marquee-lead">
          Di chuột để dừng xem cận cảnh hoặc bấm vào bất kỳ mẫu ly nào để xem
          thông số tách màu và áp dụng thẳng vào bảng báo giá.
        </p>
      </div>

      {/* Row 1: Continuous glide Left */}
      <div className="marquee-viewport">
        <div className="marquee-track marquee-track-left">
          {trackOne.map((item, index) => (
            <button
              key={`${item.id}-r1-${index}`}
              type="button"
              className="marquee-card"
              onClick={() => setSelectedSample(item)}
            >
              <div className="marquee-img-wrap">
                <img
                  src={item.src}
                  alt={item.title}
                  className="marquee-img"
                  style={
                    item.objectPosition
                      ? { objectPosition: item.objectPosition }
                      : undefined
                  }
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
              </div>
              <div className="marquee-card-body">
                <div className="marquee-card-meta">
                  <span>{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.specs}</span>
                </div>
                <h3 className="marquee-card-title">{item.title}</h3>
                <p className="marquee-card-ink">{item.inkRecipe}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Row 2: Continuous glide Right */}
      <div className="marquee-viewport marquee-viewport-second">
        <div className="marquee-track marquee-track-right">
          {trackTwo.map((item, index) => (
            <button
              key={`${item.id}-r2-${index}`}
              type="button"
              className="marquee-card"
              onClick={() => setSelectedSample(item)}
            >
              <div className="marquee-img-wrap">
                <img
                  src={item.src}
                  alt={item.title}
                  className="marquee-img"
                  style={
                    item.objectPosition
                      ? { objectPosition: item.objectPosition }
                      : undefined
                  }
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
              </div>
              <div className="marquee-card-body">
                <div className="marquee-card-meta">
                  <span>{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.specs}</span>
                </div>
                <h3 className="marquee-card-title">{item.title}</h3>
                <p className="marquee-card-ink">{item.inkRecipe}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Quick-Inspect Lightbox Modal */}
      {selectedSample && (
        <>
          <div
            className="modal-backdrop"
            onClick={() => setSelectedSample(null)}
          />
          <div
            className="sample-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sample-modal-title"
          >
            <div className="sample-modal-media">
              <img
                src={selectedSample.src}
                alt={selectedSample.title}
                className="sample-modal-img"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="sample-modal-content">
              <div className="sample-modal-top">
                <span className="section-kicker">
                  {selectedSample.category} · {selectedSample.specs}
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Đóng xem mẫu"
                  onClick={() => setSelectedSample(null)}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <line
                      x1="18"
                      y1="6"
                      x2="6"
                      y2="18"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <line
                      x1="6"
                      y1="6"
                      x2="18"
                      y2="18"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>

              <h3 id="sample-modal-title" className="sample-modal-title">
                {selectedSample.title}
              </h3>
              <p className="sample-modal-desc">{selectedSample.finishNote}</p>

              <div className="spec-list">
                <div className="spec-row">
                  <span className="spec-key">Hệ màu tách bản</span>
                  <span className="spec-val">{selectedSample.inkRecipe}</span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">Quy cách đề xuất</span>
                  <span className="spec-val">{selectedSample.specs}</span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">Độ phân giải in</span>
                  <span className="spec-val">Offset 300 DPI · Soy Ink</span>
                </div>
              </div>

              <div className="sample-modal-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-full"
                  onClick={() => handleSelectAndScroll(selectedSample)}
                >
                  Áp dụng cấu hình mẫu này để tính giá
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
