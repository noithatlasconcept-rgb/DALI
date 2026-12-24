import React, { useState } from 'react';
import { CupSizeId } from './PaperCup3DCanvas';

interface ContactOrderScreenProps {
  daliLogoSrc: string;
  daliFacebookUrl: string;
  promoCode: string;
  defaultSize: CupSizeId;
  defaultQty: number;
  promoDealActive: boolean;
  onGoToQuote: () => void;
}

const HOTLINE_DISPLAY = '0916 03 7676';
const HOTLINE_TEL = '0916037676';

interface SubmittedOrder {
  code: string;
  customerName: string;
  phone: string;
  cupSpec: string;
  material: string;
  qty: string;
  address: string;
  note: string;
  promoApplied: boolean;
}

export default function ContactOrderScreen({
  daliLogoSrc,
  daliFacebookUrl,
  promoCode,
  defaultSize,
  defaultQty,
  promoDealActive,
  onGoToQuote,
}: ContactOrderScreenProps) {
  const [customerName, setCustomerName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [cupSize, setCupSize] = useState<string>(defaultSize);
  const [material, setMaterial] = useState<string>(
    'Ly 2 lớp cách nhiệt · In Offset 6 màu'
  );
  const [qty, setQty] = useState<string>(
    `${defaultQty.toLocaleString('vi-VN')} ly`
  );
  const [address, setAddress] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [applyPromo, setApplyPromo] = useState<boolean>(promoDealActive);
  const [copiedPhone, setCopiedPhone] = useState<boolean>(false);
  const [submittedOrder, setSubmittedOrder] = useState<SubmittedOrder | null>(
    null
  );

  const handleCopyPhone = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(HOTLINE_TEL).catch(() => {});
    }
    setCopiedPhone(true);
    window.setTimeout(() => setCopiedPhone(false), 2200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim()) return;

    const code = `DALI-${Math.floor(1000 + Math.random() * 8999)}`;
    setSubmittedOrder({
      code,
      customerName: customerName.trim(),
      phone: phone.trim(),
      cupSpec: cupSize,
      material,
      qty,
      address: address.trim() || 'Trao đổi chi tiết qua Zalo / điện thoại',
      note: note.trim(),
      promoApplied: applyPromo,
    });
  };

  const resetForm = () => {
    setSubmittedOrder(null);
    setNote('');
  };

  return (
    <section
      className="contact-screen"
      aria-label="Liên hệ xưởng Bao Bì DALI và gửi yêu cầu đặt hàng"
    >
      <div className="container">
        <div className="contact-screen-header">
          <span className="section-kicker">
            Liên Hệ Trực Tiếp Xưởng In · Bao Bì DALI Đà Nẵng
          </span>
          <h1 className="section-title">
            Liên hệ tư vấn &amp; gửi yêu cầu đặt hàng.
          </h1>
          <p className="contact-screen-sub">
            Gọi trực tiếp Hotline/Zalo hoặc để lại thông tin quy cách ly cần in.
            Đội thiết kế DALI hỗ trợ dựng mockup 3D duyệt màu miễn phí và gửi
            báo giá chi tiết áp dụng ưu đãi giảm 30% ({promoCode}).
          </p>
        </div>

        <div className="contact-layout">
          {/* Left Column: Direct Phone & Verified Workshop Details */}
          <div className="contact-info-card">
            <div className="contact-brand-row">
              <span className="contact-logo-lg">
                <img
                  src={daliLogoSrc}
                  alt="Logo Thương hiệu In Ly Nhựa - Bao Bì DALI"
                  className="brand-logo-img"
                />
              </span>
              <div>
                <h2 className="contact-card-brand">In Ly Nhựa - Bao Bì DALI</h2>
                <p className="contact-card-tagline">
                  Đựng vị ngon - Giữ chất riêng
                </p>
              </div>
            </div>

            <div className="contact-hotline-box">
              <span className="contact-hotline-label">
                Hotline / Zalo tư vấn &amp; đặt in nhanh
              </span>
              <a
                href={`tel:${HOTLINE_TEL}`}
                className="contact-hotline-number tabular-nums"
              >
                {HOTLINE_DISPLAY}
              </a>
              <div className="contact-hotline-actions">
                <a href={`tel:${HOTLINE_TEL}`} className="btn btn-primary btn-sm">
                  Gọi ngay
                </a>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={handleCopyPhone}
                >
                  {copiedPhone ? 'Đã sao chép SĐT' : 'Sao chép SĐT'}
                </button>
              </div>
            </div>

            <div className="contact-details-list">
              <div className="contact-detail-row">
                <span className="contact-detail-key">Địa chỉ xưởng</span>
                <span className="contact-detail-val">
                  125 Mai Đăng Chơn, phường Ngũ Hành Sơn, Tp. Đà Nẵng
                </span>
              </div>
              <div className="contact-detail-row">
                <span className="contact-detail-key">Giờ tiếp nhận đơn</span>
                <span className="contact-detail-val tabular-nums">
                  07:30 – 20:30 · Thứ 2 đến Chủ Nhật
                </span>
              </div>
              <div className="contact-detail-row">
                <span className="contact-detail-key">Đơn vị pháp lý</span>
                <span className="contact-detail-val">
                  Hộ kinh doanh In Ly Nhựa - Bao Bì DALI
                </span>
              </div>
              <div className="contact-detail-row">
                <span className="contact-detail-key">Fanpage chính thức</span>
                <a
                  href={daliFacebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-detail-link"
                >
                  facebook.com/lynhuabaobidali
                </a>
              </div>
            </div>

            <div className="contact-info-footer">
              <a
                href={daliFacebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost btn-full"
              >
                Nhắn tin qua Fanpage DALI
              </a>
            </div>
          </div>

          {/* Right Column: Order Request Form */}
          <div className="contact-form-card">
            {submittedOrder ? (
              <div className="contact-confirmed-box">
                <span className="drawer-confirmed-code tabular-nums">
                  Mã yêu cầu #{submittedOrder.code}
                </span>
                <h2 className="contact-confirmed-title">
                  Đã tiếp nhận yêu cầu đặt hàng
                </h2>
                <p className="contact-confirmed-desc">
                  Cảm ơn <strong>{submittedOrder.customerName}</strong>! Xưởng
                  Bao Bì DALI sẽ liên hệ qua số{' '}
                  <strong className="tabular-nums">
                    {submittedOrder.phone}
                  </strong>{' '}
                  trong thời gian sớm nhất để gửi bản mockup 3D duyệt mẫu và xác
                  nhận tiến độ in.
                </p>

                <div className="spec-list contact-confirmed-specs">
                  <div className="spec-row">
                    <span className="spec-key">Quy cách ly</span>
                    <span className="spec-val">
                      {submittedOrder.cupSpec} · {submittedOrder.material}
                    </span>
                  </div>
                  <div className="spec-row">
                    <span className="spec-key">Số lượng dự kiến</span>
                    <span className="spec-val tabular-nums">
                      {submittedOrder.qty}
                    </span>
                  </div>
                  <div className="spec-row">
                    <span className="spec-key">Ưu đãi Black Friday</span>
                    <span className="spec-val spec-val-accent">
                      {submittedOrder.promoApplied
                        ? `Áp dụng giảm 30% (${promoCode})`
                        : 'Giá tiêu chuẩn'}
                    </span>
                  </div>
                  <div className="spec-row">
                    <span className="spec-key">Giao hàng</span>
                    <span className="spec-val">{submittedOrder.address}</span>
                  </div>
                  {submittedOrder.note && (
                    <div className="spec-row">
                      <span className="spec-key">Ghi chú thiết kế</span>
                      <span className="spec-val">{submittedOrder.note}</span>
                    </div>
                  )}
                </div>

                <div className="contact-confirmed-actions">
                  <a
                    href={daliFacebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                  >
                    Gửi file logo qua Fanpage DALI
                  </a>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={resetForm}
                  >
                    Tạo yêu cầu khác
                  </button>
                </div>
              </div>
            ) : (
              <form className="contact-order-form" onSubmit={handleSubmit}>
                <div className="contact-form-head">
                  <div>
                    <h2 className="contact-form-title">Yêu cầu đặt hàng in ly</h2>
                    <p className="contact-form-sub">
                      Điền thông tin quán và quy cách mong muốn để nhận file
                      duyệt mẫu miễn phí.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={onGoToQuote}
                  >
                    Tính giá tự động
                  </button>
                </div>

                <div className="contact-form-grid">
                  <label className="contact-field">
                    <span className="contact-field-label">
                      Họ tên / Tên quán F&amp;B *
                    </span>
                    <input
                      type="text"
                      className="contact-input"
                      required
                      placeholder="VD: Tiệm Cà Phê Phố Cổ"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                    />
                  </label>

                  <label className="contact-field">
                    <span className="contact-field-label">
                      Số điện thoại / Zalo *
                    </span>
                    <input
                      type="tel"
                      className="contact-input tabular-nums"
                      required
                      placeholder="VD: 09xx xxx xxx"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </label>

                  <label className="contact-field">
                    <span className="contact-field-label">Dung tích ly giấy</span>
                    <select
                      className="contact-select"
                      value={cupSize}
                      onChange={(e) => setCupSize(e.target.value)}
                    >
                      <option value="9oz">9 oz (260 ml) · Cà phê nóng</option>
                      <option value="12oz">12 oz (360 ml) · Latte / Sữa đá</option>
                      <option value="14oz">
                        14 oz (400 ml) · Ly 2 lớp chuẩn F&amp;B
                      </option>
                      <option value="16oz">
                        16 oz (500 ml) · Trà sữa / Matcha
                      </option>
                      <option value="22oz">
                        22 oz (650 ml) · Trà trái cây / Size L
                      </option>
                    </select>
                  </label>

                  <label className="contact-field">
                    <span className="contact-field-label">Số lượng đặt in</span>
                    <select
                      className="contact-select tabular-nums"
                      value={qty}
                      onChange={(e) => setQty(e.target.value)}
                    >
                      <option value="1.000 ly">1.000 ly</option>
                      <option value="3.000 ly">3.000 ly</option>
                      <option value="5.000 ly">5.000 ly</option>
                      <option value="10.000 ly">10.000 ly</option>
                      <option value="20.000+ ly">20.000+ ly</option>
                    </select>
                  </label>
                </div>

                <label className="contact-field">
                  <span className="contact-field-label">
                    Chất liệu phôi giấy &amp; công nghệ in
                  </span>
                  <select
                    className="contact-select"
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                  >
                    <option value="Ly 2 lớp cách nhiệt · In Offset 6 màu">
                      Ly 2 lớp cách nhiệt · In Offset 6 màu
                    </option>
                    <option value="Cupstock 2PE đồ lạnh · In Offset 6 màu">
                      Cupstock 2PE đồ lạnh · In Offset 6 màu
                    </option>
                    <option value="Kraft nâu tự nhiên · In Offset 6 màu">
                      Kraft nâu tự nhiên · In Offset 6 màu
                    </option>
                    <option value="Offset 6 màu + Ép kim vàng / Cán mờ">
                      Offset 6 màu + Ép kim vàng / Cán mờ
                    </option>
                  </select>
                </label>

                <label className="contact-field">
                  <span className="contact-field-label">
                    Địa chỉ nhận hàng
                  </span>
                  <input
                    type="text"
                    className="contact-input"
                    placeholder="VD: Ngũ Hành Sơn, Tp. Đà Nẵng hoặc Tỉnh/TP khác"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </label>

                <label className="contact-field">
                  <span className="contact-field-label">
                    Ghi chú thiết kế / nắp đi kèm / thời gian cần hàng
                  </span>
                  <textarea
                    className="contact-textarea"
                    rows={3}
                    placeholder="VD: Đã có file logo AI, cần nắp nóng màu đen, giao trước cuối tuần..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </label>

                <label className="contact-promo-check">
                  <input
                    type="checkbox"
                    checked={applyPromo}
                    onChange={(e) => setApplyPromo(e.target.checked)}
                  />
                  <span>
                    Áp dụng ưu đãi <strong>Black Friday giảm 30%</strong> với mã{' '}
                    <strong className="tabular-nums">{promoCode}</strong>
                  </span>
                </label>

                <button type="submit" className="btn btn-primary btn-full">
                  Gửi yêu cầu đặt hàng ngay
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
