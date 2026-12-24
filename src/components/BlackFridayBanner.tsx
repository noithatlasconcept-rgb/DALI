import { useEffect, useState } from 'react';

interface BlackFridayBannerProps {
  promoCode: string;
  cupPhotoSrc: string;
  onClaimDeal: () => void;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getYearEndTimeLeft(): TimeLeft {
  const now = new Date();
  const yearEnd = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
  let diff = yearEnd.getTime() - now.getTime();
  if (diff <= 0) {
    diff = 7 * 24 * 60 * 60 * 1000;
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export default function BlackFridayBanner({
  promoCode,
  cupPhotoSrc,
  onClaimDeal,
}: BlackFridayBannerProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => getYearEndTimeLeft());
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft(getYearEndTimeLeft());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleCopyCode = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(promoCode).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section
      id="black-friday"
      className="bf-section"
      aria-label="Chương trình khuyến mãi Black Friday cuối năm giảm 30%"
    >
      <div className="container">
        <div className="bf-banner" data-glass-dark-surface="true">
          <div className="bf-glow" aria-hidden="true" />

          <div className="bf-content">
            <div className="bf-kicker">
              <span>Black Friday &amp; Sale Cuối Năm</span>
              <span aria-hidden="true">·</span>
              <span>Bao Bì DALI</span>
            </div>

            <div className="bf-headline-group">
              <div className="bf-discount-display tabular-nums">-30%</div>
              <h2 className="bf-title">
                Deal lớn nhất cuối năm cho đơn in ly giấy Offset 6 màu.
              </h2>
            </div>

            <p className="bf-desc">
              Đặt sớm giữ lịch máy in mùa lễ hội Noel &amp; Tết: giảm trực tiếp
              30% đơn giá in cho mọi quy cách ly 2 lớp 14oz, ly lạnh 2PE
              16oz–22oz và ly Kraft từ 1.000 ly. Miễn phí dựng mockup 3D duyệt
              màu và ưu tiên tiến độ giao hàng.
            </p>

            <div
              className="bf-countdown"
              aria-label="Thời gian còn lại của ưu đãi Black Friday cuối năm"
            >
              <div className="bf-time-cell">
                <span className="bf-time-num tabular-nums">
                  {pad2(timeLeft.days)}
                </span>
                <span className="bf-time-unit">Ngày</span>
              </div>
              <span className="bf-time-sep" aria-hidden="true">
                :
              </span>
              <div className="bf-time-cell">
                <span className="bf-time-num tabular-nums">
                  {pad2(timeLeft.hours)}
                </span>
                <span className="bf-time-unit">Giờ</span>
              </div>
              <span className="bf-time-sep" aria-hidden="true">
                :
              </span>
              <div className="bf-time-cell">
                <span className="bf-time-num tabular-nums">
                  {pad2(timeLeft.minutes)}
                </span>
                <span className="bf-time-unit">Phút</span>
              </div>
              <span className="bf-time-sep" aria-hidden="true">
                :
              </span>
              <div className="bf-time-cell">
                <span className="bf-time-num tabular-nums">
                  {pad2(timeLeft.seconds)}
                </span>
                <span className="bf-time-unit">Giây</span>
              </div>
            </div>

            <div className="bf-actions">
              <button
                type="button"
                className="btn bf-cta-primary"
                onClick={onClaimDeal}
              >
                Chốt deal giảm 30% ngay
              </button>

              <button
                type="button"
                className="bf-code-btn"
                onClick={handleCopyCode}
              >
                <span>Mã ưu đãi:</span>
                <strong className="bf-code-val">{promoCode}</strong>
                <span className="bf-code-state">
                  {copied ? 'Đã sao chép' : 'Sao chép'}
                </span>
              </button>
            </div>
          </div>

          <div className="bf-visual">
            <img
              src={cupPhotoSrc}
              alt="Ly giấy 2 lớp 14oz phiên bản Black Friday đen mờ ép kim vàng in Offset 6 màu DALI"
              className="bf-photo"
              referrerPolicy="no-referrer"
            />
            <div
              className="bf-visual-caption liquid-glass"
              data-glass-tone="dark"
            >
              <span>Phiên bản Black Friday · Đen Mờ &amp; Nhũ Vàng 871C</span>
              <span className="tabular-nums">-30% OFF</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
