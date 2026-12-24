import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initHeroCanvas } from './webgl/heroCanvas';
import { initSpecsCanvas } from './webgl/specsCanvas';
import { CupSizeId, LidTypeId } from './components/PaperCup3DCanvas';
import OffsetPlateInspector from './components/OffsetPlateInspector';
import CupShowcaseMarquee, {
  CupGallerySample,
} from './components/CupShowcaseMarquee';
import BlackFridayBanner from './components/BlackFridayBanner';
import BottomNavBar, { NavTabId } from './components/BottomNavBar';
import InboxScreen, { InboxMessage } from './components/InboxScreen';
import {
  useAdaptiveGlassTone,
  useGlassSpecularPointer,
} from './hooks/useAdaptiveGlass';

import heroCupCrimsonImg from './assets/images/dali_hero_cup_crimson_1797999970749.jpg';
import cupMatchaImg from './assets/images/dali_cup_matcha_botanical_1797999971753.jpg';
import cupSpecialtyImg from './assets/images/dali_cup_specialty_coffee_1797999972198.jpg';
import cupFruitTeaImg from './assets/images/dali_cup_fruittea_vibrant_1797999974329.jpg';
import cupKraftImg from './assets/images/dali_cup_kraft_artisan_1797999972900.jpg';
import cupFestiveImg from './assets/images/dali_cup_festive_collection_1797999975603.jpg';

gsap.registerPlugin(ScrollTrigger);

const DALI_LOGO_SRC = '/assets/aistudio/image_690a7690.png';
const DALI_FACEBOOK_URL = 'https://www.facebook.com/lynhuabaobidali/';
const PROMO_DISCOUNT_RATE = 0.3;
const PROMO_CODE = 'BF30DALI';

type HeroShowcaseId =
  | 'crimson-14oz'
  | 'specialty-black'
  | 'matcha-16oz'
  | 'kraft-artisan'
  | 'fruittea-22oz';
type PaperStockId = '1pe' | '2pe' | 'kraft' | 'double-wall';
type InkSystemId = 'cmyk4' | 'offset6' | 'offset6-foil';

interface QuoteItem {
  id: string;
  size: CupSizeId;
  stock: PaperStockId;
  ink: InkSystemId;
  lid: LidTypeId;
  qty: number;
  originalUnitPrice: number;
  unitPrice: number;
  subtotal: number;
  promoApplied: boolean;
  brandTitle: string;
}

const HERO_SHOWCASE_ITEMS: {
  id: HeroShowcaseId;
  label: string;
  dot: string;
  specTag: string;
  src: string;
  alt: string;
  defaultSize: CupSizeId;
  defaultStock: PaperStockId;
  defaultLid: LidTypeId;
}[] = [
  {
    id: 'crimson-14oz',
    label: '14oz 2 Lớp Đỏ DALI',
    dot: '#D42228',
    specTag: '14 oz · 2 Lớp Cách Nhiệt',
    src: heroCupCrimsonImg,
    alt: 'Ly giấy 2 lớp 14oz in offset 6 màu sóng đỏ vàng DALI nắp đen',
    defaultSize: '14oz',
    defaultStock: 'double-wall',
    defaultLid: 'hot',
  },
  {
    id: 'specialty-black',
    label: '14oz Đen Nhũ Vàng',
    dot: '#1B1A19',
    specTag: '14 oz · 6 Màu + Ép Kim',
    src: cupSpecialtyImg,
    alt: 'Ly giấy 2 lớp 14oz nền đen mờ in offset 6 màu cam cháy và nhũ vàng kim',
    defaultSize: '14oz',
    defaultStock: 'double-wall',
    defaultLid: 'hot',
  },
  {
    id: 'matcha-16oz',
    label: '16oz Matcha Lá Trà',
    dot: '#2F7D4E',
    specTag: '16 oz · Cupstock 2PE',
    src: cupMatchaImg,
    alt: 'Ly giấy 16oz in offset họa tiết lá trà matcha màu nước kèm nắp cầu và nắp nóng',
    defaultSize: '16oz',
    defaultStock: '2pe',
    defaultLid: 'dome',
  },
  {
    id: 'kraft-artisan',
    label: 'Kraft Nâu 9–16oz',
    dot: '#B88958',
    specTag: '9–16 oz · Kraft 2 Lớp',
    src: cupKraftImg,
    alt: 'Bộ 3 ly giấy Kraft nâu cách nhiệt 9oz 14oz 16oz in họa tiết hình học cà phê',
    defaultSize: '14oz',
    defaultStock: 'kraft',
    defaultLid: 'hot',
  },
  {
    id: 'fruittea-22oz',
    label: '22oz Trà Trái Cây',
    dot: '#F97316',
    specTag: '22 oz · 2PE Chống Thấm',
    src: cupFruitTeaImg,
    alt: 'Ly giấy lạnh 22oz tráng 2PE in offset 6 màu trái cây nhiệt đới tràn viền',
    defaultSize: '22oz',
    defaultStock: '2pe',
    defaultLid: 'flat',
  },
];

const GALLERY_ROW_ONE: CupGallerySample[] = [
  {
    id: 'g-crimson-14',
    title: 'Ly 2 Lớp 14oz Sóng Đỏ Signature',
    category: 'Cà Phê Mang Đi',
    specs: '14 oz (360–400 ml) · 2 Lớp',
    inkRecipe: 'CMYK + Đỏ 186C + Vàng 130C',
    finishNote:
      'Cấu trúc 2 lớp giấy cách nhiệt cầm chắc tay không cần lót ly, in offset 6 màu tràn viền sắc nét toàn thân.',
    src: heroCupCrimsonImg,
    presetSize: '14oz',
    presetStock: 'double-wall',
    presetInk: 'offset6',
    presetLid: 'hot',
  },
  {
    id: 'g-matcha-16',
    title: 'Bộ Ly Matcha Botanical Màu Nước',
    category: 'Trà & Matcha',
    specs: '16 oz (500 ml) · 2PE Lạnh',
    inkRecipe: 'CMYK + Xanh Matcha 348C + Cán Mờ',
    finishNote:
      'Tái hiện tinh tế từng nét loang màu nước và gân lá trà trên giấy Cupstock trắng sáng 300 gsm tráng 2 lớp PE.',
    src: cupMatchaImg,
    presetSize: '16oz',
    presetStock: '2pe',
    presetInk: 'offset6',
    presetLid: 'dome',
  },
  {
    id: 'g-specialty-black',
    title: 'Specialty Coffee Đen Mờ & Nhũ Vàng',
    category: 'Cà Phê Rang Xay',
    specs: '14 oz (360–400 ml) · 2 Lớp',
    inkRecipe: 'Đen 2 Lớp + Cam Cháy + Ép Kim 871C',
    finishNote:
      'Nền đen sâu mịn không bong mực, kết hợp 2 màu Spot Cam cháy và Nhũ vàng ánh kim nổi bật cho chuỗi cà phê cao cấp.',
    src: cupSpecialtyImg,
    presetSize: '14oz',
    presetStock: 'double-wall',
    presetInk: 'offset6-foil',
    presetLid: 'hot',
  },
  {
    id: 'g-fruittea-22',
    title: 'Trà Trái Cây Nhiệt Đới Full Viền',
    category: 'Trà Sữa & Đá Xay',
    specs: '22 oz (650 ml) · 2PE Siêu Lạnh',
    inkRecipe: 'CMYK + Cam San Hô + Xanh Cobalt',
    finishNote:
      'Phôi giấy 2PE chịu đọng sương đá lạnh suốt 6 giờ không mềm thành ly, màu trái cây rực rỡ bắt mắt từ xa.',
    src: cupFruitTeaImg,
    presetSize: '22oz',
    presetStock: '2pe',
    presetInk: 'offset6',
    presetLid: 'flat',
  },
  {
    id: 'g-kraft-trio',
    title: 'Bộ 3 Size Kraft Nâu Hình Học',
    category: 'Tiệm Bánh & Cà Phê',
    specs: '9 / 14 / 16 oz · Kraft 280 gsm',
    inkRecipe: 'Đỏ Đô + Đen Espresso + Trắng Lót',
    finishNote:
      'In lót trắng kết hợp 2 màu Spot giúp họa tiết hình học bật sáng rõ ràng trên nền giấy Kraft nâu mộc tự nhiên.',
    src: cupKraftImg,
    presetSize: '14oz',
    presetStock: 'kraft',
    presetInk: 'offset6',
    presetLid: 'hot',
  },
];

const GALLERY_ROW_TWO: CupGallerySample[] = [
  {
    id: 'g-festive-lineup',
    title: 'Bộ Sưu Tập 5 Mẫu In Offset Đa Sắc',
    category: 'Chiến Dịch Theo Mùa',
    specs: '14 & 16 oz · Offset 6 Màu',
    inkRecipe: 'CMYK + 2 Spot Pantone Tùy Chọn',
    finishNote:
      'Thể hiện trọn vẹn năng lực chồng 6 bản kẽm từ dải màu pastel cam đào, sao vàng trên nền xanh navy đến họa tiết lá xanh.',
    src: cupFestiveImg,
    presetSize: '14oz',
    presetStock: 'double-wall',
    presetInk: 'offset6',
    presetLid: 'hot',
  },
  {
    id: 'g-navy-gold-crop',
    title: 'Ly Mùa Lễ Hội Xanh Navy & Sao Vàng',
    category: 'Phiên Bản Giới Hạn',
    specs: '12 oz (360 ml) · 2 Lớp',
    inkRecipe: 'Navy 281C + Nhũ Vàng Kim 871C',
    finishNote:
      'Độ phủ nền xanh đậm đều màu 100% kết hợp chi tiết sao mảnh 0.3 mm sắc nét không lem nhờ tram offset 300 DPI.',
    src: cupFestiveImg,
    objectPosition: '32% 55%',
    presetSize: '12oz',
    presetStock: 'double-wall',
    presetInk: 'offset6-foil',
    presetLid: 'hot',
  },
  {
    id: 'g-cold-peach-crop',
    title: 'Ly Trà Đào 16oz Nắp Bằng Trong Suốt',
    category: 'Đồ Uống Mùa Hè',
    specs: '16 oz (500 ml) · 2PE',
    inkRecipe: 'CMYK + Pantone Đào 1635C',
    finishNote:
      'Giữ độ tươi sáng của tông cam đào và vàng xoài nhờ mực thực phẩm đậu nành tiêu chuẩn xuất khẩu.',
    src: cupFruitTeaImg,
    objectPosition: '20% 45%',
    presetSize: '16oz',
    presetStock: '2pe',
    presetInk: 'offset6',
    presetLid: 'flat',
  },
  {
    id: 'g-matcha-hot-crop',
    title: 'Ly Nóng 14oz Nắp Trắng Tối Giản',
    category: 'Trà Sữa & Latte',
    specs: '14 oz (360–400 ml) · 2 Lớp',
    inkRecipe: 'CMYK + Xanh Lá Trà 356C',
    finishNote:
      'Phong cách Nhật Bản thanh lịch với bề mặt giấy mịn lì, nắp trắng đồng bộ tôn vinh sắc xanh tự nhiên của thương hiệu.',
    src: cupMatchaImg,
    objectPosition: '76% 45%',
    presetSize: '14oz',
    presetStock: 'double-wall',
    presetInk: 'offset6',
    presetLid: 'hot',
  },
  {
    id: 'g-kraft-9oz-crop',
    title: 'Ly Espresso 9oz Kraft Gọn Tay',
    category: 'Espresso & Cà Phê Phin',
    specs: '9 oz (260 ml) · Kraft 2 Lớp',
    inkRecipe: 'Đỏ Đậm + Nâu Cà Phê + Kem Sữa',
    finishNote:
      'Kích thước nhỏ gọn chuyên dụng cho cà phê sữa nóng, bạc xỉu, giữ nhiệt ổn định trong suốt hành trình mang đi.',
    src: cupKraftImg,
    objectPosition: '22% 60%',
    presetSize: '9oz',
    presetStock: 'kraft',
    presetInk: 'offset6',
    presetLid: 'hot',
  },
];

const CUP_SIZES: {
  id: CupSizeId;
  oz: string;
  ml: string;
  dims: string;
  drinks: string;
  basePrice: number;
  barH: number;
  scale: number;
}[] = [
  {
    id: '9oz',
    oz: '9 oz',
    ml: '260 ml',
    dims: 'Ø80 × 92 mm',
    drinks: 'Cà phê nóng, Espresso, Bạc xỉu',
    basePrice: 840,
    barH: 40,
    scale: 0.96,
  },
  {
    id: '12oz',
    oz: '12 oz',
    ml: '360 ml',
    dims: 'Ø80/90 × 110 mm',
    drinks: 'Cà phê sữa đá, Latte nóng',
    basePrice: 980,
    barH: 48,
    scale: 0.99,
  },
  {
    id: '14oz',
    oz: '14 oz',
    ml: '400 ml',
    dims: 'Ø90 × 115 mm',
    drinks: 'Ly 2 lớp tiêu chuẩn cà phê & trà',
    basePrice: 1090,
    barH: 55,
    scale: 1.02,
  },
  {
    id: '16oz',
    oz: '16 oz',
    ml: '500 ml',
    dims: 'Ø90 × 132 mm',
    drinks: 'Trà sữa size M, Matcha, Trà trái cây',
    basePrice: 1180,
    barH: 63,
    scale: 1.04,
  },
  {
    id: '22oz',
    oz: '22 oz',
    ml: '650 ml',
    dims: 'Ø90 × 158 mm',
    drinks: 'Trà sữa size L full topping, Đá xay',
    basePrice: 1420,
    barH: 72,
    scale: 1.07,
  },
];

const PAPER_STOCKS: {
  id: PaperStockId;
  label: string;
  addPrice: number;
  desc: string;
}[] = [
  {
    id: 'double-wall',
    label: '2 Lớp Cách Nhiệt',
    addPrice: 340,
    desc: '2 lớp Cupstock 300+250 gsm, cầm nóng êm tay không cần sleeve',
  },
  {
    id: '2pe',
    label: 'Cupstock 2PE (Đồ lạnh)',
    addPrice: 140,
    desc: '300 gsm tráng 2 lớp PE chống thấm sương đá lâu',
  },
  {
    id: '1pe',
    label: 'Cupstock 1PE (Tiêu chuẩn)',
    addPrice: 0,
    desc: '280 gsm tráng 1 lớp PE trong an toàn thực phẩm',
  },
  {
    id: 'kraft',
    label: 'Kraft Nâu Tự Nhiên',
    addPrice: 160,
    desc: '280 gsm giấy Kraft nguyên sinh mộc mạc thân thiện',
  },
];

const INK_SYSTEMS: {
  id: InkSystemId;
  label: string;
  addPrice: number;
}[] = [
  { id: 'cmyk4', label: '4 Màu CMYK', addPrice: 0 },
  { id: 'offset6', label: '6 Màu (CMYK + 2 Pantone)', addPrice: 110 },
  { id: 'offset6-foil', label: '6 Màu + Ép Kim / Cán Mờ', addPrice: 240 },
];

const LID_OPTIONS: {
  id: LidTypeId;
  label: string;
  addPrice: number;
}[] = [
  { id: 'none', label: 'Không nắp', addPrice: 0 },
  { id: 'hot', label: 'Nắp uống nóng (Đen/Trắng)', addPrice: 220 },
  { id: 'flat', label: 'Nắp bằng PET', addPrice: 190 },
  { id: 'dome', label: 'Nắp cầu PET', addPrice: 240 },
];

const QTY_TIERS: { qty: number; discount: number; leadTime: string }[] = [
  { qty: 1000, discount: 0, leadTime: '5 – 6 ngày làm việc' },
  { qty: 3000, discount: 0.08, leadTime: '5 – 7 ngày làm việc' },
  { qty: 5000, discount: 0.14, leadTime: '6 – 7 ngày làm việc' },
  { qty: 10000, discount: 0.2, leadTime: '7 – 9 ngày làm việc' },
  { qty: 20000, discount: 0.26, leadTime: '8 – 10 ngày làm việc' },
];

function formatVND(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')} đ`;
}

const VALID_TABS: NavTabId[] = ['home', 'studio', 'quote', 'inbox'];

function getTabFromHash(): NavTabId {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace(/^#/, '') as NavTabId;
  return VALID_TABS.includes(raw) ? raw : 'home';
}

const INITIAL_INBOX_MESSAGES: InboxMessage[] = [
  {
    id: 'msg-bf30',
    sender: 'Xưởng In DALI · Khuyến mãi',
    role: 'Bộ phận Kinh doanh Quảng Ngãi',
    subject: 'Deal Black Friday giảm 30% mã BF30DALI đã sẵn sàng áp dụng',
    preview:
      'Ưu đãi giảm trực tiếp 30% cho toàn bộ đơn in ly giấy 2 lớp 14oz, 2PE 16oz–22oz và ly Kraft từ 1.000 ly...',
    time: '09:42',
    category: 'promo',
    unread: true,
    actionLabel: 'Áp dụng -30% & Tính giá',
    actionTarget: 'quote',
    thread: [
      {
        id: 't-bf-1',
        from: 'dali',
        author: 'Bao Bì DALI',
        time: 'Hôm nay · 09:42',
        body: 'Chào bạn! Chương trình Black Friday & Sale Cuối Năm của xưởng Bao Bì DALI đã mở giữ chỗ máy in Offset 6 màu. Bạn được giảm thẳng 30% đơn giá in với mã BF30DALI và miễn phí dựng mockup 3D duyệt màu trước khi xuất kẽm.',
      },
    ],
  },
  {
    id: 'msg-mockup-14oz',
    sender: 'Thiết kế 3D DALI',
    role: 'Phòng Chế bản & Tách màu',
    subject: 'File duyệt mẫu 3D ly 14oz 2 lớp Sóng Đỏ (6 bản kẽm CMYK + 2 Spot)',
    preview:
      'Đã căn chỉnh lề tràn viền 360° và tách riêng 2 bản Pantone Đỏ 186C + Vàng 130C đạt 300 DPI...',
    time: 'Hôm qua',
    category: 'design',
    unread: true,
    actionLabel: 'Kiểm tra tách 6 bản kẽm',
    actionTarget: 'studio',
    thread: [
      {
        id: 't-des-1',
        from: 'dali',
        author: 'Kỹ thuật Chế bản DALI',
        time: 'Hôm qua · 16:15',
        body: 'Bộ phận thiết kế đã hoàn tất file bình bài ly giấy 2 lớp cách nhiệt 14oz (400 ml, Ø90 × 115 mm). Toàn bộ đường nét mảnh và logo đã được đẩy lên chuẩn 300 DPI không răng cưa. Bạn có thể mở mục Kỹ thuật để bật/tắt kiểm tra từng bản kẽm.',
      },
    ],
  },
  {
    id: 'msg-schedule',
    sender: 'Điều phối Máy In Offset',
    role: 'Xưởng 26A Phạm Văn Đồng, Châu Ổ',
    subject: 'Lịch giữ trục in cuối năm: hoàn thiện 5 – 7 ngày làm việc',
    preview:
      'Xưởng ưu tiên lịch giao sớm khu vực Bình Sơn, Quảng Ngãi và gửi chành xe toàn quốc cho đơn chốt trước 31/12...',
    time: '21/12',
    category: 'quote',
    unread: true,
    actionLabel: 'Lập đơn báo giá ngay',
    actionTarget: 'quote',
    thread: [
      {
        id: 't-sch-1',
        from: 'dali',
        author: 'Điều phối Xưởng DALI',
        time: '21/12 · 14:20',
        body: 'Giai đoạn cao điểm Noel & Tết Dương lịch xưởng chạy 2 ca máy Offset 6 màu liên tục. Đơn hàng từ 1.000 đến 5.000 ly hoàn thiện trong 5–7 ngày làm việc kể từ lúc duyệt mẫu thiết kế.',
      },
    ],
  },
  {
    id: 'msg-guide',
    sender: 'CSKH Bao Bì DALI',
    role: 'Tư vấn khách hàng F&B',
    subject: 'Hướng dẫn gửi file logo AI / PDF / PNG chuẩn in Offset',
    preview:
      'Quý quán chỉ cần gửi file logo gốc hoặc tải trực tiếp trong khung xem trước để đội thiết kế hỗ trợ miễn phí...',
    time: '18/12',
    category: 'design',
    unread: false,
    thread: [
      {
        id: 't-gui-1',
        from: 'dali',
        author: 'CSKH Bao Bì DALI',
        time: '18/12 · 10:05',
        body: 'Nếu quán chưa có file thiết kế dàn trải thân ly hình quạt, bạn chỉ cần gửi file logo AI, PDF hoặc PNG nền trong qua đây hoặc Fanpage DALI. Đội thiết kế tại Châu Ổ sẽ lên mẫu dàn trang miễn phí cho đơn đặt in.',
      },
    ],
  },
];

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activeTab, setActiveTab] = useState<NavTabId>(() => getTabFromHash());
  const [inboxMessages, setInboxMessages] = useState<InboxMessage[]>(
    INITIAL_INBOX_MESSAGES
  );

  // Hero showcase & custom brand preview state
  const [heroShowcaseId, setHeroShowcaseId] =
    useState<HeroShowcaseId>('crimson-14oz');
  const [brandTitle, setBrandTitle] = useState<string>('DALI');
  const [brandTagline, setBrandTagline] = useState<string>(
    'Đựng vị ngon - Giữ chất riêng'
  );
  const [customLogoSrc, setCustomLogoSrc] = useState<string>(DALI_LOGO_SRC);
  const [isCustomLogo, setIsCustomLogo] = useState<boolean>(false);

  // Promotional 30% Deal state
  const [promoBannerVisible, setPromoBannerVisible] = useState<boolean>(true);
  const [promoDealActive, setPromoDealActive] = useState<boolean>(true);

  // Order Configurator state (defaults to 14oz 2-layer offset benchmark!)
  const [cupSize, setCupSize] = useState<CupSizeId>('14oz');
  const [paperStock, setPaperStock] = useState<PaperStockId>('double-wall');
  const [inkSystem, setInkSystem] = useState<InkSystemId>('offset6');
  const [lidType, setLidType] = useState<LidTypeId>('hot');
  const [qtyTier, setQtyTier] = useState<number>(3000);
  const [orderPreviewPhoto, setOrderPreviewPhoto] =
    useState<string>(heroCupCrimsonImg);

  // Comparison slider state
  const [splitPct, setSplitPct] = useState<number>(52);
  const [splitAnimate, setSplitAnimate] = useState<boolean>(false);

  // Quote Bag & Drawer state
  const [quoteBag, setQuoteBag] = useState<QuoteItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [shopName, setShopName] = useState<string>('');
  const [phoneZalo, setPhoneZalo] = useState<string>('');
  const [deliveryNote, setDeliveryNote] = useState<string>('');
  const [confirmedQuote, setConfirmedQuote] = useState<{
    code: string;
    total: number;
    saved: number;
    totalCups: number;
    shop: string;
  } | null>(null);

  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const specsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const tiltWrapRef = useRef<HTMLDivElement | null>(null);
  const headerGlassRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<InstanceType<typeof Lenis> | null>(null);
  const isDraggingCompRef = useRef<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const headerGlassTone = useAdaptiveGlassTone(
    headerGlassRef,
    theme,
    activeTab
  );
  useGlassSpecularPointer(headerGlassRef);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onHashChange = () => {
      setActiveTab(getTabFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let lenis: InstanceType<typeof Lenis> | null = null;
    let lenisTicker: ((time: number) => void) | null = null;
    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.0,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      lenisTicker = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(lenisTicker);
      gsap.ticker.lagSmoothing(0);
    }

    return () => {
      if (lenisTicker) gsap.ticker.remove(lenisTicker);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Re-initialize Hero WebGL backdrop & 3D card tilt only while on Home tab
  useEffect(() => {
    if (activeTab !== 'home') return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const cleanupHeroGl = initHeroCanvas(heroCanvasRef.current);

    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;
    let tiltTicker: (() => void) | null = null;
    const heroStage = heroStageRef.current;

    const onHeroMove = (e: PointerEvent) => {
      if (!heroStage) return;
      const rect = heroStage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 6;
      targetRotX = -ny * 5;
    };
    const onHeroLeave = () => {
      targetRotX = 0;
      targetRotY = 0;
    };

    if (heroStage && tiltWrapRef.current && !prefersReduced) {
      heroStage.addEventListener('pointermove', onHeroMove);
      heroStage.addEventListener('pointerleave', onHeroLeave);
      tiltTicker = () => {
        curRotX += (targetRotX - curRotX) * 0.1;
        curRotY += (targetRotY - curRotY) * 0.1;
        if (tiltWrapRef.current) {
          tiltWrapRef.current.style.transform = `rotateX(${curRotX.toFixed(2)}deg) rotateY(${curRotY.toFixed(2)}deg)`;
        }
      };
      gsap.ticker.add(tiltTicker);
    }

    return () => {
      cleanupHeroGl();
      if (tiltTicker) gsap.ticker.remove(tiltTicker);
      heroStage?.removeEventListener('pointermove', onHeroMove);
      heroStage?.removeEventListener('pointerleave', onHeroLeave);
    };
  }, [activeTab]);

  // Re-initialize Specs WebGL backdrop only while on Studio tab
  useEffect(() => {
    if (activeTab !== 'studio') return;
    const cleanupSpecsGl = initSpecsCanvas(specsCanvasRef.current);
    return () => {
      cleanupSpecsGl();
    };
  }, [activeTab]);

  // Resize Lenis height whenever active screen swaps
  useEffect(() => {
    lenisRef.current?.resize();
  }, [activeTab]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const activeHeroItem =
    HERO_SHOWCASE_ITEMS.find((item) => item.id === heroShowcaseId) ??
    HERO_SHOWCASE_ITEMS[0];

  const selectedSizeObj =
    CUP_SIZES.find((s) => s.id === cupSize) ?? CUP_SIZES[2];
  const selectedStockObj =
    PAPER_STOCKS.find((s) => s.id === paperStock) ?? PAPER_STOCKS[0];
  const selectedInkObj =
    INK_SYSTEMS.find((s) => s.id === inkSystem) ?? INK_SYSTEMS[1];
  const selectedLidObj =
    LID_OPTIONS.find((s) => s.id === lidType) ?? LID_OPTIONS[1];
  const selectedTierObj =
    QTY_TIERS.find((t) => t.qty === qtyTier) ?? QTY_TIERS[1];

  const rawUnitPrice =
    selectedSizeObj.basePrice +
    selectedStockObj.addPrice +
    selectedInkObj.addPrice +
    selectedLidObj.addPrice;
  const tierUnitPrice =
    Math.round((rawUnitPrice * (1 - selectedTierObj.discount)) / 10) * 10;
  const finalUnitPrice = promoDealActive
    ? Math.round((tierUnitPrice * (1 - PROMO_DISCOUNT_RATE)) / 10) * 10
    : tierUnitPrice;
  const originalSubtotal = tierUnitPrice * qtyTier;
  const currentSubtotal = finalUnitPrice * qtyTier;
  const currentSavings = originalSubtotal - currentSubtotal;

  // Instant screen switch without any push animation
  const switchTab = (tab: NavTabId) => {
    setActiveTab(tab);
    if (window.location.hash !== `#${tab}`) {
      window.history.replaceState(null, '', `#${tab}`);
    }
    lenisRef.current?.scrollTo(0, { immediate: true });
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  };

  const activateDealAndScroll = () => {
    setPromoDealActive(true);
    switchTab('quote');
  };

  const handleHeroPick = (item: (typeof HERO_SHOWCASE_ITEMS)[number]) => {
    setHeroShowcaseId(item.id);
    setOrderPreviewPhoto(item.src);
    setCupSize(item.defaultSize);
    setPaperStock(item.defaultStock);
    setLidType(item.defaultLid);
  };

  const handleApplyGalleryPreset = (sample: CupGallerySample) => {
    setCupSize(sample.presetSize);
    setPaperStock(sample.presetStock);
    setInkSystem(sample.presetInk);
    setLidType(sample.presetLid);
    setOrderPreviewPhoto(sample.src);
    switchTab('quote');
  };

  const handleMarkMessageRead = (id: string) => {
    setInboxMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, unread: false } : m))
    );
  };

  const handleToggleMessageUnread = (id: string) => {
    setInboxMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, unread: !m.unread } : m))
    );
  };

  const handleMarkAllRead = () => {
    setInboxMessages((prev) => prev.map((m) => ({ ...m, unread: false })));
  };

  const handleSendInboxReply = (messageId: string, body: string) => {
    const now = new Date();
    const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    setInboxMessages((prev) =>
      prev.map((m) =>
        m.id === messageId
          ? {
              ...m,
              unread: false,
              time: timeLabel,
              preview: `Bạn: ${body}`,
              thread: [
                ...m.thread,
                {
                  id: `reply-${Date.now()}`,
                  from: 'me',
                  author: shopName.trim() || brandTitle.trim() || 'Bạn',
                  time: `Vừa xong · ${timeLabel}`,
                  body,
                },
              ],
            }
          : m
      )
    );
  };

  const handleStockChange = (stockId: PaperStockId) => {
    setPaperStock(stockId);
    if (stockId === 'kraft') setOrderPreviewPhoto(cupKraftImg);
    else if (stockId === '2pe') setOrderPreviewPhoto(cupFruitTeaImg);
    else if (stockId === 'double-wall') setOrderPreviewPhoto(heroCupCrimsonImg);
    else setOrderPreviewPhoto(cupMatchaImg);
  };

  const handleInkChange = (inkId: InkSystemId) => {
    setInkSystem(inkId);
    if (inkId === 'offset6-foil') setOrderPreviewPhoto(cupSpecialtyImg);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomLogoSrc(reader.result);
        setIsCustomLogo(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const resetLogoToDali = () => {
    setCustomLogoSrc(DALI_LOGO_SRC);
    setIsCustomLogo(false);
    setBrandTitle('DALI');
    setBrandTagline('Đựng vị ngon - Giữ chất riêng');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const updateSplit = (pct: number, animate: boolean) => {
    setSplitAnimate(animate);
    setSplitPct(Math.max(0, Math.min(100, pct)));
  };

  const handleCompPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingCompRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingCompRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerUp = () => {
    isDraggingCompRef.current = false;
  };

  const addToQuoteBag = () => {
    setConfirmedQuote(null);
    const newItem: QuoteItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      size: cupSize,
      stock: paperStock,
      ink: inkSystem,
      lid: lidType,
      qty: qtyTier,
      originalUnitPrice: tierUnitPrice,
      unitPrice: finalUnitPrice,
      subtotal: currentSubtotal,
      promoApplied: promoDealActive,
      brandTitle: brandTitle.trim() || 'DALI',
    };
    setQuoteBag((prev) => [...prev, newItem]);
    setDrawerOpen(true);
  };

  const removeQuoteItem = (id: string) => {
    setQuoteBag((prev) => prev.filter((item) => item.id !== id));
  };

  const submitQuoteOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (quoteBag.length === 0) return;
    const total = quoteBag.reduce((acc, item) => acc + item.subtotal, 0);
    const saved = quoteBag.reduce(
      (acc, item) => acc + (item.originalUnitPrice - item.unitPrice) * item.qty,
      0
    );
    const totalCups = quoteBag.reduce((acc, item) => acc + item.qty, 0);
    const code = `DALI-${Math.floor(1000 + Math.random() * 8999)}`;
    setConfirmedQuote({
      code,
      total,
      saved,
      totalCups,
      shop: shopName.trim() || 'Quý khách hàng',
    });
    const now = new Date();
    const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    setInboxMessages((prev) => [
      {
        id: `msg-quote-${Date.now()}`,
        sender: 'Xác nhận Báo Giá DALI',
        role: `Mã yêu cầu #${code}`,
        subject: `Đã tiếp nhận đơn ${totalCups.toLocaleString('vi-VN')} ly (${formatVND(total)})`,
        preview: `Cảm ơn ${shopName.trim() || 'Quý khách hàng'}! Đội thiết kế DALI đang dựng mockup 3D duyệt mẫu...`,
        time: timeLabel,
        category: 'quote',
        unread: true,
        actionLabel: 'Xem lại cấu hình báo giá',
        actionTarget: 'quote',
        thread: [
          {
            id: `t-q-${Date.now()}`,
            from: 'dali',
            author: 'Xưởng Bao Bì DALI',
            time: `Vừa xong · ${timeLabel}`,
            body: `Đã ghi nhận yêu cầu #${code} cho ${shopName.trim() || 'Quý khách hàng'} với tổng ${totalCups.toLocaleString('vi-VN')} ly, tạm tính ${formatVND(total)}${saved > 0 ? ` (tiết kiệm ${formatVND(saved)} với mã ${PROMO_CODE})` : ''}. Bạn có thể nhắn yêu cầu chỉnh sửa logo ngay tại đây.`,
          },
        ],
      },
      ...prev,
    ]);
    setQuoteBag([]);
  };

  const bagTotalPrice = quoteBag.reduce((sum, item) => sum + item.subtotal, 0);
  const bagTotalSavings = quoteBag.reduce(
    (sum, item) => sum + (item.originalUnitPrice - item.unitPrice) * item.qty,
    0
  );
  const bagTotalCups = quoteBag.reduce((sum, item) => sum + item.qty, 0);
  const inboxUnreadCount = inboxMessages.filter((m) => m.unread).length;

  return (
    <>
      <div className="grain-overlay" aria-hidden="true" />

      {/* Slim Dismissible Black Friday 30% Promotional Top Bar */}
      {promoBannerVisible && (
        <div
          className="promo-bar"
          role="region"
          aria-label="Khuyến mãi Black Friday cuối năm giảm 30%"
        >
          <div className="promo-bar-inner">
            <span className="promo-bar-text">
              <span className="promo-bar-highlight">BLACK FRIDAY CUỐI NĂM</span>{' '}
              · Giảm thẳng 30% in ly giấy Offset 6 màu DALI · Mã{' '}
              <span className="promo-bar-code">{PROMO_CODE}</span>
            </span>
            <button
              type="button"
              className="promo-bar-cta"
              onClick={activateDealAndScroll}
            >
              Chốt deal -30%
            </button>
            <button
              type="button"
              className="promo-bar-close"
              aria-label="Đóng thanh khuyến mãi"
              onClick={() => setPromoBannerVisible(false)}
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Strict 3-Zone Floating Liquid Glass Top Toolbar */}
      <header
        className={`site-header${promoBannerVisible ? ' has-promo' : ''}`}
        id="site-header"
      >
        <div
          ref={headerGlassRef}
          className="header-glass-bar liquid-glass"
          data-glass-tone={headerGlassTone}
        >
          <a
            href="#home"
            className="brand-lockup"
            aria-label="DALI Trang chủ"
            onClick={(e) => {
              e.preventDefault();
              switchTab('home');
            }}
          >
            <span className="brand-logo-circle">
              <img
                src={DALI_LOGO_SRC}
                alt="Logo Thương hiệu DALI"
                className="brand-logo-img"
              />
            </span>
            <span>DALI</span>
          </a>

          <nav className="header-nav" aria-label="Điều hướng đầu trang">
            <a
              href="#home"
              className={`nav-link${activeTab === 'home' ? ' is-active' : ''}`}
              aria-current={activeTab === 'home' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                switchTab('home');
              }}
            >
              Trang chủ
            </a>
            <a
              href="#studio"
              className={`nav-link${activeTab === 'studio' ? ' is-active' : ''}`}
              aria-current={activeTab === 'studio' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                switchTab('studio');
              }}
            >
              Kỹ thuật
            </a>
            <a
              href="#quote"
              className={`nav-link${activeTab === 'quote' ? ' is-active' : ''}`}
              aria-current={activeTab === 'quote' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                switchTab('quote');
              }}
            >
              Báo giá
            </a>
            <a
              href="#inbox"
              className={`nav-link${activeTab === 'inbox' ? ' is-active' : ''}`}
              aria-current={activeTab === 'inbox' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                switchTab('inbox');
              }}
            >
              Inbox{inboxUnreadCount > 0 ? ` (${inboxUnreadCount})` : ''}
            </a>
          </nav>

          <div className="header-action">
            <button
              type="button"
              className="bag-cta-btn"
              id="bag-trigger"
              aria-label={`Mở đơn báo giá có ${quoteBag.length} mục`}
              onClick={() => setDrawerOpen(true)}
            >
              <span>Đơn báo giá</span>
              <span aria-hidden="true">·</span>
              <span className="bag-cta-count">{quoteBag.length}</span>
            </button>
          </div>
        </div>
      </header>

      <main
        className={`app-screen${promoBannerVisible ? ' has-promo' : ''}`}
        data-active-tab={activeTab}
      >
        {activeTab === 'home' && (
          <>
        {/* SECTION 1: Hero + Photorealistic Commercial Studio Showcase */}
        <section id="hero" className="hero">
          <canvas
            ref={heroCanvasRef}
            id="hero-gl-canvas"
            className="hero-canvas"
            aria-hidden="true"
          />

          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="hero-meta">
                <span>In Ly Giấy Offset 6 Màu</span>
                <span aria-hidden="true">·</span>
                <span>Đựng vị ngon - Giữ chất riêng</span>
                <span aria-hidden="true">·</span>
                <span>Châu Ổ, Bình Sơn, Quảng Ngãi</span>
              </div>

              <h1 className="hero-title">
                In ly giấy offset 6 màu chuẩn sắc thương hiệu.
              </h1>

              <p className="hero-sub">
                Xưởng Bao Bì DALI chuyên sản xuất ly giấy 2 lớp cách nhiệt
                14oz, ly lạnh 2PE 16oz–22oz và ly Kraft bằng công nghệ In Offset
                6 màu CMYK + 2 Pantone sắc nét 300 DPI, phủ tràn viền 360° với
                mực đậu nành an toàn thực phẩm.
              </p>

              <div className="hero-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={activateDealAndScroll}
                >
                  Nhận deal giảm 30%
                </button>
                <a href="#gallery" className="btn btn-ghost">
                  Xem bộ sưu tập mẫu
                </a>
              </div>

              <div className="hero-specs-strip">
                <div className="hero-spec-item">
                  <span className="hero-spec-val">-30%</span>
                  <span className="hero-spec-key">Deal mã {PROMO_CODE}</span>
                </div>
                <div className="hero-spec-item">
                  <span className="hero-spec-val">6 Màu</span>
                  <span className="hero-spec-key">CMYK + 2 Spot Pantone</span>
                </div>
                <div className="hero-spec-item">
                  <span className="hero-spec-val">14 oz 2 Lớp</span>
                  <span className="hero-spec-key">Cách nhiệt chuẩn F&amp;B</span>
                </div>
              </div>
            </div>

            {/* Right Photorealistic Studio Cup Card with 3D Tilt & Brand Preview */}
            <div className="hero-studio-card" ref={heroStageRef} id="cup-studio">
              <div className="studio-topbar">
                <span>Ảnh chụp studio thành phẩm in Offset 6 màu</span>
                <span className="studio-drag-hint">
                  {activeHeroItem.specTag}
                </span>
              </div>

              <div className="hero-photo-tilt" ref={tiltWrapRef}>
                <img
                  src={activeHeroItem.src}
                  alt={activeHeroItem.alt}
                  className="hero-cup-photo"
                  referrerPolicy="no-referrer"
                />
                <div className="hero-photo-scrim" aria-hidden="true" />

                <div
                  className="hero-brand-overlay liquid-glass"
                  data-glass-tone="light"
                >
                  <span className="hero-overlay-logo">
                    <img
                      src={customLogoSrc}
                      alt={`Logo ${brandTitle}`}
                      referrerPolicy="no-referrer"
                    />
                  </span>
                  <div className="hero-overlay-text">
                    <span className="hero-overlay-title">
                      {brandTitle || 'DALI'}
                    </span>
                    <span className="hero-overlay-sub">
                      {brandTagline || 'Đựng vị ngon - Giữ chất riêng'}
                    </span>
                  </div>
                  <span className="hero-overlay-spec">300 DPI</span>
                </div>
              </div>

              <div className="studio-controls-stack">
                <div
                  className="hero-swatches"
                  role="radiogroup"
                  aria-label="Chọn mẫu ly giấy chụp thực tế"
                >
                  {HERO_SHOWCASE_ITEMS.map((item) => {
                    const isActive = heroShowcaseId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="radio"
                        aria-checked={isActive}
                        className={`swatch-btn${isActive ? ' is-active' : ''}`}
                        onClick={() => handleHeroPick(item)}
                      >
                        <span
                          className="swatch-dot"
                          style={{ background: item.dot }}
                        />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="studio-custom-row">
                  <input
                    type="text"
                    className="studio-input"
                    value={brandTitle}
                    onChange={(e) => setBrandTitle(e.target.value)}
                    placeholder="Tên quán / Thương hiệu"
                    aria-label="Tên thương hiệu gắn trên mẫu"
                    maxLength={24}
                  />
                  <input
                    type="text"
                    className="studio-input"
                    value={brandTagline}
                    onChange={(e) => setBrandTagline(e.target.value)}
                    placeholder="Slogan thương hiệu"
                    aria-label="Slogan thương hiệu"
                    maxLength={38}
                  />
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleLogoUpload}
                  />
                  {isCustomLogo ? (
                    <button
                      type="button"
                      className="upload-logo-btn"
                      onClick={resetLogoToDali}
                    >
                      Logo DALI
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="upload-logo-btn"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Tải logo quán
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 1.5: Bold Black Friday & Year-End 30% Promotional Banner */}
        <BlackFridayBanner
          promoCode={PROMO_CODE}
          cupPhotoSrc={cupSpecialtyImg}
          onClaimDeal={activateDealAndScroll}
        />

        {/* SECTION 2: Continuous Alternating-Direction Cup Showcase Marquee */}
        <CupShowcaseMarquee
          rowOne={GALLERY_ROW_ONE}
          rowTwo={GALLERY_ROW_TWO}
          onApplyPreset={handleApplyGalleryPreset}
        />
          </>
        )}

        {activeTab === 'studio' && (
          <div className="tab-screen-offset">
        {/* SECTION 3: Photorealistic Offset 6-Color vs Silk-Screen Comparison */}
        <section id="compare" className="compare-section">
          <div className="container compare-grid">
            <div
              className="comparison-wrap"
              id="comparison-wrap"
              onPointerDown={handleCompPointerDown}
              onPointerMove={handleCompPointerMove}
              onPointerUp={handleCompPointerUp}
              onPointerCancel={handleCompPointerUp}
            >
              <div className="comparison-layer">
                <img
                  src={cupFestiveImg}
                  alt="Mô phỏng giới hạn in lụa đơn sắc truyền thống"
                  className="comparison-photo comparison-photo-silkscreen"
                  referrerPolicy="no-referrer"
                />
                <div className="comparison-silk-grid" aria-hidden="true" />
                <span
                  className="comparison-tag comparison-tag-right liquid-glass"
                  data-glass-tone="light"
                >
                  In Lụa 1–2 Màu · Đơn sắc giới hạn
                </span>
              </div>

              <div
                className="comparison-layer comparison-left"
                style={{
                  clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
                  transition: splitAnimate
                    ? 'clip-path 320ms var(--ease-out)'
                    : 'none',
                }}
              >
                <img
                  src={cupFestiveImg}
                  alt="Bộ 5 mẫu ly giấy in Offset 6 màu DALI rực rỡ sắc nét"
                  className="comparison-photo"
                  referrerPolicy="no-referrer"
                />
                <span
                  className="comparison-tag comparison-tag-left liquid-glass"
                  data-glass-tone="dark"
                >
                  Offset 6 Màu DALI · 300 DPI tràn viền
                </span>
              </div>

              <div
                className={`comparison-handle${
                  splitPct <= 2 || splitPct >= 98 ? ' is-edge' : ''
                }`}
                role="slider"
                tabIndex={0}
                aria-label="So sánh chất lượng in Offset 6 màu và In lụa"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(splitPct)}
                style={{
                  left: `clamp(22px, ${splitPct}%, calc(100% - 22px))`,
                  transition: splitAnimate
                    ? 'left 320ms var(--ease-out)'
                    : 'none',
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') updateSplit(splitPct - 8, true);
                  if (e.key === 'ArrowRight') updateSplit(splitPct + 8, true);
                }}
              >
                <div className="handle-line" />
                <div
                  className="handle-knob liquid-glass"
                  data-glass-tone="dark"
                  aria-hidden="true"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M8 7L3 12L8 17"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M16 7L21 12L16 17"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="compare-copy">
              <span className="section-kicker">
                So Sánh Trực Tiếp Chất Lượng In
              </span>
              <h2 className="section-title">
                Màu chuyển mượt, họa tiết tinh xảo phủ kín 360°.
              </h2>
              <p className="section-sub">
                Kéo thanh trượt để cảm nhận sự khác biệt giữa công nghệ In
                Offset 6 màu DALI (CMYK + 2 màu Pantone/Nhũ kim) so với in lụa
                đơn sắc truyền thống: độ bão hòa sâu, chuyển sắc không bệt và
                không giới hạn vùng in.
              </p>

              <div
                className="segmented-control"
                role="tablist"
                aria-label="Chọn chế độ xem so sánh in"
              >
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct >= 98 ? ' is-active' : ''}`}
                  aria-selected={splitPct >= 98}
                  onClick={() => updateSplit(100, true)}
                >
                  Offset 6 Màu DALI
                </button>
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct <= 2 ? ' is-active' : ''}`}
                  aria-selected={splitPct <= 2}
                  onClick={() => updateSplit(0, true)}
                >
                  In Lụa 1–2 Màu
                </button>
              </div>

              <div className="compare-metrics">
                <div className="metric-item">
                  <span className="metric-value">100%</span>
                  <span className="metric-label">Phủ kín thân ly 360°</span>
                </div>
                <div className="metric-item">
                  <span className="metric-value">Soy Ink</span>
                  <span className="metric-label">Mực đậu nành không mùi</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: 6-Color Offset Engineering Bento */}
        <section id="engineering" className="bento-section">
          <div className="container">
            <div className="section-header-stack">
              <span className="section-kicker">
                Công Nghệ In Offset 6 Màu &amp; Quy Cách Phôi Giấy
              </span>
              <h2 className="section-title">
                Chuẩn xác từng trục mực, bền chắc từng mép ly.
              </h2>
            </div>

            <div className="bento-grid">
              <article className="bento-tile bento-tall">
                <OffsetPlateInspector />
              </article>

              <article className="bento-tile bento-top">
                <div>
                  <h3 className="bento-title">Bảng Size Ly Giấy Chuẩn F&amp;B</h3>
                  <p className="bento-sub">
                    Đầy đủ 5 dung tích phổ biến gồm ly 2 lớp 14oz tiêu chuẩn —
                    bấm chọn để đồng bộ bảng giá.
                  </p>
                </div>

                <div
                  className="size-guide-grid"
                  role="group"
                  aria-label="Bảng dung tích ly giấy"
                >
                  {CUP_SIZES.map((sz) => {
                    const isActive = cupSize === sz.id;
                    return (
                      <button
                        key={sz.id}
                        type="button"
                        className={`size-guide-btn${
                          isActive ? ' is-active' : ''
                        }`}
                        onClick={() => setCupSize(sz.id)}
                      >
                        <svg
                          width="32"
                          height={sz.barH}
                          viewBox="0 0 40 60"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M5 6 H35 L30 56 H10 Z"
                            fill={
                              isActive
                                ? 'var(--accent)'
                                : 'var(--surface-elevated)'
                            }
                            fillOpacity={isActive ? '0.16' : '1'}
                            stroke={
                              isActive
                                ? 'var(--accent)'
                                : 'var(--text-secondary)'
                            }
                            strokeWidth="2"
                            strokeLinejoin="round"
                          />
                          <line
                            x1="3"
                            y1="6"
                            x2="37"
                            y2="6"
                            stroke={
                              isActive
                                ? 'var(--accent)'
                                : 'var(--text-secondary)'
                            }
                            strokeWidth="3"
                            strokeLinecap="round"
                          />
                        </svg>
                        <span className="size-guide-oz">{sz.oz}</span>
                        <span className="size-guide-ml">{sz.ml}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="size-guide-detail">
                  <span className="tabular-nums">{selectedSizeObj.dims}</span>
                  <span>{selectedSizeObj.drinks}</span>
                </div>
              </article>

              <article className="bento-tile bento-bottom">
                <canvas
                  ref={specsCanvasRef}
                  id="specs-gl-canvas"
                  className="specs-canvas"
                  aria-hidden="true"
                />
                <div className="bento-footer-specs">
                  <div>
                    <h3 className="bento-title">280 – 300 gsm</h3>
                    <p className="bento-sub">
                      Ly 2 lớp cách nhiệt &amp; 2PE chống mềm ly khi đựng đá lâu
                    </p>
                  </div>
                  <span className="spec-inline-meta">2 Lớp · 2PE</span>
                </div>
              </article>
            </div>
          </div>
        </section>
          </div>
        )}

        {activeTab === 'quote' && (
          <div className="tab-screen-offset">
        {/* SECTION 5: Automatic 6-Color Offset Quote Configurator */}
        <section id="order" className="order-section">
          <div className="container order-grid">
            <div className="order-preview" id="order-preview">
              <div className="order-preview-photo-wrap">
                <img
                  src={orderPreviewPhoto}
                  alt={`Mẫu ly giấy ${selectedSizeObj.oz} ${selectedStockObj.label}`}
                  className="order-preview-photo"
                  style={{ transform: `scale(${selectedSizeObj.scale})` }}
                  referrerPolicy="no-referrer"
                />
              </div>

              <div
                className="order-preview-head liquid-glass"
                data-glass-tone={theme}
              >
                <span>Mẫu thực tế theo cấu hình chọn</span>
                <span className="tabular-nums">{selectedSizeObj.dims}</span>
              </div>

              <div
                className="order-preview-caption liquid-glass"
                data-glass-tone={theme}
              >
                <span>
                  {selectedSizeObj.oz} ({selectedSizeObj.ml}) ·{' '}
                  {selectedStockObj.label}
                </span>
                <span>{selectedLidObj.label}</span>
              </div>
            </div>

            <div className="order-panel">
              <span className="section-kicker">
                Cấu Hình Đặt In &amp; Tính Giá Tự Động
              </span>
              <h2 className="section-title">Ly Giấy Offset 6 Màu DALI</h2>
              <div className="order-price-row">
                {promoDealActive && (
                  <span className="order-price-original">
                    {formatVND(tierUnitPrice)}
                  </span>
                )}
                <p className="order-price" id="order-price">
                  {formatVND(finalUnitPrice)} / ly
                </p>
                <span className="order-availability">
                  {promoDealActive
                    ? `Đã áp dụng Deal -30% (${PROMO_CODE}) · ${selectedTierObj.leadTime}`
                    : selectedTierObj.discount > 0
                      ? `Giảm ${Math.round(selectedTierObj.discount * 100)}% theo số lượng · ${selectedTierObj.leadTime}`
                      : `Giá tiêu chuẩn · ${selectedTierObj.leadTime}`}
                </span>
              </div>

              <div
                className={`deal-toggle-bar${promoDealActive ? ' is-active' : ''}`}
              >
                <div className="deal-toggle-info">
                  <span className="deal-toggle-title">
                    Deal Khuyến Mãi 30% · Mã {PROMO_CODE}
                  </span>
                  <span className="deal-toggle-sub">
                    {promoDealActive
                      ? `Bạn đang tiết kiệm ngay ${formatVND(currentSavings)} cho đơn ${qtyTier.toLocaleString('vi-VN')} ly`
                      : 'Bấm để áp dụng giảm trực tiếp 30% vào đơn báo giá'}
                  </span>
                </div>
                <button
                  type="button"
                  className={`deal-toggle-btn${promoDealActive ? ' is-active' : ''}`}
                  aria-pressed={promoDealActive}
                  onClick={() => setPromoDealActive((v) => !v)}
                >
                  {promoDealActive ? 'Đã áp dụng -30%' : 'Áp dụng -30%'}
                </button>
              </div>

              <div className="config-group">
                <span className="config-label">1. Dung tích ly</span>
                <div className="option-row">
                  {CUP_SIZES.map((sz) => (
                    <button
                      key={sz.id}
                      type="button"
                      className={`config-option${
                        cupSize === sz.id ? ' is-active' : ''
                      }`}
                      onClick={() => setCupSize(sz.id)}
                    >
                      {sz.oz} ({sz.ml})
                    </button>
                  ))}
                </div>
              </div>

              <div className="config-group">
                <span className="config-label">2. Chất liệu phôi giấy</span>
                <div className="option-row">
                  {PAPER_STOCKS.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      className={`config-option${
                        paperStock === st.id ? ' is-active' : ''
                      }`}
                      onClick={() => handleStockChange(st.id)}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="config-group">
                <span className="config-label">3. Hệ màu in Offset</span>
                <div className="option-row">
                  {INK_SYSTEMS.map((ink) => (
                    <button
                      key={ink.id}
                      type="button"
                      className={`config-option${
                        inkSystem === ink.id ? ' is-active' : ''
                      }`}
                      onClick={() => handleInkChange(ink.id)}
                    >
                      {ink.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="config-group">
                <span className="config-label">4. Nắp đi kèm</span>
                <div className="option-row">
                  {LID_OPTIONS.map((lid) => (
                    <button
                      key={lid.id}
                      type="button"
                      className={`config-option${
                        lidType === lid.id ? ' is-active' : ''
                      }`}
                      onClick={() => setLidType(lid.id)}
                    >
                      {lid.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="config-group">
                <span className="config-label">5. Số lượng đặt in</span>
                <div className="option-row">
                  {QTY_TIERS.map((tier) => (
                    <button
                      key={tier.qty}
                      type="button"
                      className={`config-option tabular-nums${
                        qtyTier === tier.qty ? ' is-active' : ''
                      }`}
                      onClick={() => setQtyTier(tier.qty)}
                    >
                      {tier.qty.toLocaleString('vi-VN')} ly
                    </button>
                  ))}
                </div>
              </div>

              <div className="spec-list">
                <div className="spec-row">
                  <span className="spec-key">Quy cách giấy</span>
                  <span className="spec-val">{selectedStockObj.desc}</span>
                </div>
                {promoDealActive && (
                  <div className="spec-row">
                    <span className="spec-key">
                      Ưu đãi Deal 30% ({PROMO_CODE})
                    </span>
                    <span className="spec-val spec-val-accent">
                      -{formatVND(currentSavings)}
                    </span>
                  </div>
                )}
                <div className="spec-row">
                  <span className="spec-key">
                    Tổng tạm tính ({qtyTier.toLocaleString('vi-VN')} ly)
                  </span>
                  <span className="spec-val spec-val-accent">
                    {formatVND(currentSubtotal)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-full"
                id="add-to-bag-btn"
                onClick={addToQuoteBag}
              >
                <span className="tabular-nums">
                  Thêm vào đơn báo giá — {formatVND(currentSubtotal)}
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 6: Verified DALI Business Contact Strip */}
        <section className="contact-strip" aria-label="Thông tin liên hệ DALI">
          <div className="container contact-grid">
            <div className="contact-brand-row">
              <span className="contact-logo-lg">
                <img
                  src={DALI_LOGO_SRC}
                  alt="Thương hiệu In Ly Nhựa - Bao Bì DALI"
                  className="brand-logo-img"
                />
              </span>
              <div>
                <h2 className="contact-heading">In Ly Nhựa - Bao Bì DALI</h2>
                <p className="contact-sub">
                  Đựng vị ngon - Giữ chất riêng · Ly giấy 2 lớp, ly nhựa PP/PET
                  &amp; bao bì F&amp;B in thương hiệu
                </p>
              </div>
            </div>

            <div className="contact-address">
              <strong>Địa chỉ xưởng &amp; giao dịch</strong>
              Số 26A Phạm Văn Đồng, Thị trấn Châu Ổ, Huyện Bình Sơn, Tỉnh Quảng
              Ngãi
            </div>

            <div>
              <a
                href={DALI_FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                Nhắn tin Fanpage DALI
              </a>
            </div>
          </div>
        </section>
          </div>
        )}

        {activeTab === 'inbox' && (
          <div className="tab-screen-offset">
            <InboxScreen
              messages={inboxMessages}
              promoCode={PROMO_CODE}
              daliFacebookUrl={DALI_FACEBOOK_URL}
              onSelectMessage={handleMarkMessageRead}
              onToggleUnread={handleToggleMessageUnread}
              onMarkAllRead={handleMarkAllRead}
              onSendReply={handleSendInboxReply}
              onTriggerAction={(target) => {
                if (target === 'quote') {
                  setPromoDealActive(true);
                }
                switchTab(target);
              }}
            />
          </div>
        )}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-left">
            <span className="footer-brand">DALI</span>
            <span aria-hidden="true">·</span>
            <span>Đựng vị ngon - Giữ chất riêng</span>
            <span aria-hidden="true">·</span>
            <a
              href={DALI_FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              facebook.com/lynhuabaobidali
            </a>
          </div>

          <div className="footer-right">
            <span>© 2026 Bao Bì DALI Quảng Ngãi</span>
            <button
              type="button"
              className="theme-switch-btn"
              id="theme-toggle"
              aria-label={`Chuyển sang giao diện ${theme === 'light' ? 'tối' : 'sáng'}`}
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              {theme === 'light' ? 'Chế độ tối' : 'Chế độ sáng'}
            </button>
          </div>
        </div>
      </footer>

      {/* Slide-Over Quote Drawer */}
      <div
        className="drawer-backdrop"
        hidden={!drawerOpen}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        hidden={!drawerOpen}
      >
        <div className="drawer-header">
          <h2 id="drawer-title" className="drawer-title">
            Đơn Báo Giá In DALI
          </h2>
          <button
            type="button"
            className="icon-btn"
            aria-label="Đóng đơn báo giá"
            onClick={() => setDrawerOpen(false)}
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

        <div className="drawer-body">
          {confirmedQuote ? (
            <div className="drawer-confirmed">
              <span className="drawer-confirmed-code">
                Mã yêu cầu #{confirmedQuote.code}
              </span>
              <h3 className="drawer-confirmed-title">
                Đã ghi nhận yêu cầu báo giá
              </h3>
              <p>
                Cảm ơn <strong>{confirmedQuote.shop}</strong>! Tổng{' '}
                <strong className="tabular-nums">
                  {confirmedQuote.totalCups.toLocaleString('vi-VN')} ly
                </strong>{' '}
                (tạm tính{' '}
                <strong className="tabular-nums">
                  {formatVND(confirmedQuote.total)}
                </strong>
                {confirmedQuote.saved > 0
                  ? `, đã tiết kiệm ${formatVND(confirmedQuote.saved)} với mã ${PROMO_CODE}`
                  : ''}
                ). Nhắn mã đơn qua Fanpage DALI để nhận file duyệt mẫu 3D ngay.
              </p>
              <a
                href={DALI_FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                Gửi mã đơn qua Fanpage DALI
              </a>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setConfirmedQuote(null);
                  setDrawerOpen(false);
                }}
              >
                Tiếp tục xem mẫu
              </button>
            </div>
          ) : quoteBag.length === 0 ? (
            <div className="drawer-empty">
              <p>Chưa có mẫu ly nào trong đơn báo giá.</p>
              <a
                href="#quote"
                className="btn btn-primary btn-sm"
                onClick={(e) => {
                  e.preventDefault();
                  setDrawerOpen(false);
                  switchTab('quote');
                }}
              >
                Chọn quy cách ly giấy
              </a>
            </div>
          ) : (
            <>
              {quoteBag.map((item) => {
                const sz = CUP_SIZES.find((s) => s.id === item.size);
                const st = PAPER_STOCKS.find((s) => s.id === item.stock);
                const ink = INK_SYSTEMS.find((s) => s.id === item.ink);
                const lid = LID_OPTIONS.find((s) => s.id === item.lid);
                return (
                  <div key={item.id} className="bag-item">
                    <div>
                      <div className="bag-item-name">
                        Ly giấy {sz?.oz} ({sz?.ml}) — {item.brandTitle}
                      </div>
                      <div className="bag-item-meta">
                        {st?.label} · {ink?.label} · {lid?.label}
                        <br />
                        Số lượng:{' '}
                        <strong className="tabular-nums">
                          {item.qty.toLocaleString('vi-VN')} ly
                        </strong>{' '}
                        ({formatVND(item.unitPrice)}/ly
                        {item.promoApplied ? ` · Mã ${PROMO_CODE} -30%` : ''})
                      </div>
                      <div className="bag-item-price tabular-nums">
                        {formatVND(item.subtotal)}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="bag-remove-btn"
                      onClick={() => removeQuoteItem(item.id)}
                    >
                      Xóa
                    </button>
                  </div>
                );
              })}

              <form
                id="quote-submit-form"
                className="drawer-form"
                onSubmit={submitQuoteOrder}
              >
                <span className="drawer-form-title">
                  Thông tin nhận file mockup &amp; báo giá chi tiết
                </span>
                <input
                  type="text"
                  className="drawer-input"
                  placeholder="Tên quán / Thương hiệu của bạn *"
                  required
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                />
                <input
                  type="tel"
                  className="drawer-input"
                  placeholder="Số điện thoại / Zalo nhận báo giá *"
                  required
                  value={phoneZalo}
                  onChange={(e) => setPhoneZalo(e.target.value)}
                />
                <input
                  type="text"
                  className="drawer-input"
                  placeholder="Địa chỉ giao hàng (Quảng Ngãi / Toàn quốc)"
                  value={deliveryNote}
                  onChange={(e) => setDeliveryNote(e.target.value)}
                />
              </form>
            </>
          )}
        </div>

        <div className="drawer-footer" hidden={quoteBag.length === 0}>
          {bagTotalSavings > 0 && (
            <div className="drawer-savings-row">
              <span>Tiết kiệm Deal 30% ({PROMO_CODE})</span>
              <span className="tabular-nums">
                -{formatVND(bagTotalSavings)}
              </span>
            </div>
          )}
          <div className="drawer-total-row">
            <span>Tạm tính ({bagTotalCups.toLocaleString('vi-VN')} ly)</span>
            <span className="drawer-total tabular-nums">
              {formatVND(bagTotalPrice)}
            </span>
          </div>
          <p className="drawer-shipping-note">
            Miễn phí tư vấn tách màu 6 trục &amp; giao hàng khu vực Bình Sơn,
            Quảng Ngãi.
          </p>
          <button
            type="submit"
            form="quote-submit-form"
            className="btn btn-primary btn-full"
          >
            Xác nhận gửi yêu cầu báo giá
          </button>
        </div>
      </aside>

      {/* Fixed Floating Liquid Glass Bottom Tab Bar */}
      <BottomNavBar
        activeTab={activeTab}
        theme={theme}
        inboxUnreadCount={inboxUnreadCount}
        onSelectTab={switchTab}
      />
    </>
  );
}
