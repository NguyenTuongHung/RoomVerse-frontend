import { useEffect, useMemo, useState } from 'react';
import { FurnitureModel3D } from '../room-editor/FurnitureModel3D';
import { listProducts, type ApiProduct } from './catalogApi';
import {
  CUSTOMER_REVIEWS,
  formatVnd,
  HERO_IMAGE_URL,
  ROOM_COLLECTIONS,
  STOREFRONT_PRODUCTS,
  type MaterialType,
  type RoomType,
  type StorefrontProduct,
  type StyleType,
} from './storefrontData';

function mapApiProduct(p: ApiProduct): StorefrontProduct {
  const w = Number(p.widthCm ?? 50);
  const d = Number(p.depthCm ?? 50);
  const h = Number(p.heightCm ?? 75);
  const room: RoomType =
    p.categoryName.includes('Giường')
      ? 'Phòng ngủ'
      : p.categoryName.includes('Bàn ăn')
        ? 'Phòng ăn'
        : p.categoryName.includes('Kệ')
          ? 'Làm việc'
          : 'Phòng khách';

  return {
    id: p.id,
    name: p.name,
    category: p.categoryName,
    room,
    price: Number(p.price),
    dimensions: `${w} × ${d} × ${h} cm`,
    widthCm: w,
    depthCm: d,
    heightCm: h,
    material: (p.material as MaterialType) || 'Gỗ sồi',
    style: 'Tối giản',
    colorName: p.colorName || 'Gỗ Sồi',
    colorHex: p.colorHex || '#C29B72',
    hoverHex: p.colorHex || '#9E7650',
    imageUrl:
      p.imageUrl ||
      'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?auto=format&fit=crop&w=900&q=80',
    roomImageUrl:
      p.imageUrl ||
      'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?auto=format&fit=crop&w=900&q=80',
    colors: [{ name: p.colorName || 'Mặc định', hex: p.colorHex || '#C29B72' }],
    rating: 4.8,
    reviewCount: 12 + (p.id % 30),
    inStock: p.availableQuantity > 0,
    availableQuantity: p.availableQuantity,
    hasModel3d: p.hasModel3d,
    badge: p.hasModel3d ? 'Có mô hình 3D' : undefined,
    description: p.description || 'Nội thất gỗ tự nhiên phong cách tối giản.',
  };
}

export { formatVnd, STOREFRONT_PRODUCTS, type StorefrontProduct };

const MATERIALS: ('Tất cả' | MaterialType)[] = [
  'Tất cả',
  'Gỗ sồi',
  'Gỗ óc chó',
  'Vải Linen',
  'Vải Bouclé',
  'Đá Travertine',
];

const STYLES: ('Tất cả' | StyleType)[] = [
  'Tất cả',
  'Tối giản',
  'Bắc Âu',
  'Japandi',
  'Hiện đại',
];

type SortOption = 'popular' | 'price_asc' | 'price_desc';

interface HomePageProps {
  onOpenRoom3D: () => void;
  onAddToCart: (product: StorefrontProduct) => void;
  wishlistIds: number[];
  onToggleWishlist: (productId: number) => void;
  isAdmin?: boolean;
  onOpenAdmin?: () => void;
}

export function HomePage({
  onOpenRoom3D,
  onAddToCart,
  wishlistIds,
  onToggleWishlist,
  isAdmin = false,
  onOpenAdmin,
}: HomePageProps) {
  const [catalogProducts, setCatalogProducts] = useState<StorefrontProduct[]>(STOREFRONT_PRODUCTS);
  const [onlyModel3d, setOnlyModel3d] = useState(false);

  const [selectedRoom, setSelectedRoom] = useState<'Tất cả' | RoomType>('Tất cả');
  const [selectedMaterial, setSelectedMaterial] = useState<'Tất cả' | MaterialType>('Tất cả');
  const [selectedStyle, setSelectedStyle] = useState<'Tất cả' | StyleType>('Tất cả');
  const [maxPrice, setMaxPrice] = useState<number>(15_000_000);
  const [keyword, setKeyword] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    listProducts()
      .then((items) => {
        if (items.length > 0) {
          setCatalogProducts(items.map(mapApiProduct));
        }
      })
      .catch(() => {
        // keep fallback products
      });
  }, []);

  const [activeProduct, setActiveProduct] = useState<StorefrontProduct | null>(null);
  const [pdpTab, setPdpTab] = useState<'main' | 'model3d' | 'room' | 'dimensions'>('main');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [openAccordion, setOpenAccordion] = useState<string>('delivery');
  const [notifySent, setNotifySent] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    const list = catalogProducts.filter((p) => {
      const matchRoom = selectedRoom === 'Tất cả' || p.room === selectedRoom;
      const matchMat = selectedMaterial === 'Tất cả' || p.material === selectedMaterial;
      const matchStyle = selectedStyle === 'Tất cả' || p.style === selectedStyle;
      const matchPrice = p.price <= maxPrice;
      const match3d = !onlyModel3d || Boolean(p.hasModel3d);
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.room.toLowerCase().includes(q);
      return matchRoom && matchMat && matchStyle && matchPrice && match3d && matchQ;
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.price - a.price);
    return [...list].sort((a, b) => b.reviewCount - a.reviewCount);
  }, [catalogProducts, selectedRoom, selectedMaterial, selectedStyle, maxPrice, onlyModel3d, keyword, sortBy]);

  const totalModel3dCount = catalogProducts.filter((p) => p.hasModel3d).length;

  const activeFilterCount =
    (selectedRoom !== 'Tất cả' ? 1 : 0) +
    (selectedMaterial !== 'Tất cả' ? 1 : 0) +
    (selectedStyle !== 'Tất cả' ? 1 : 0) +
    (onlyModel3d ? 1 : 0) +
    (maxPrice < 15_000_000 ? 1 : 0);

  const resetFilters = () => {
    setSelectedRoom('Tất cả');
    setSelectedMaterial('Tất cả');
    setSelectedStyle('Tất cả');
    setOnlyModel3d(false);
    setMaxPrice(15_000_000);
    setKeyword('');
  };

  const openProductDetail = (product: StorefrontProduct) => {
    setActiveProduct(product);
    setPdpTab(product.hasModel3d ? 'model3d' : 'main');
    setSelectedColor(product.colors[0]?.name ?? product.colorName);
    setNotifySent(false);
  };

  const pairedProducts = activeProduct
    ? STOREFRONT_PRODUCTS.filter((p) => p.id !== activeProduct.id && p.room === activeProduct.room).slice(0, 3)
    : [];

  const renderFilterControls = () => (
    <div className="space-y-5">
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wide text-[#665B52]">
          Không gian
        </label>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {(['Tất cả', 'Phòng khách', 'Phòng ngủ', 'Phòng ăn', 'Làm việc'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setSelectedRoom(r)}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                selectedRoom === r
                  ? 'border-[#2E2620] bg-[#2E2620] text-white'
                  : 'border-[#E7E0D6] bg-white text-[#2E2620] hover:border-[#B5562F]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wide text-[#665B52]">
          Mức giá tối đa: <span className="text-[#B5562F]">{formatVnd(maxPrice)}</span>
        </label>
        <input
          type="range"
          min={1_500_000}
          max={15_000_000}
          step={500_000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="mt-2 w-full accent-[#B5562F]"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wide text-[#665B52]">
          Chất liệu
        </label>
        <select
          value={selectedMaterial}
          onChange={(e) => setSelectedMaterial(e.target.value as 'Tất cả' | MaterialType)}
          className="mt-2 min-h-[44px] w-full rounded-lg border border-[#D8CFC3] bg-white px-3 text-sm focus:border-[#B5562F] focus:outline-none"
        >
          {MATERIALS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wide text-[#665B52]">
          Phong cách
        </label>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {STYLES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSelectedStyle(s)}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                selectedStyle === s
                  ? 'border-[#6B7559] bg-[#6B7559] text-white'
                  : 'border-[#E7E0D6] bg-white text-[#2E2620] hover:border-[#6B7559]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3 py-2 text-xs font-semibold text-[#2E2620]">
        <input
          type="checkbox"
          checked={onlyModel3d}
          onChange={(e) => setOnlyModel3d(e.target.checked)}
          className="h-4 w-4 accent-[#6B7559]"
        />
        <span>Chỉ sản phẩm có mô hình 3D ({totalModel3dCount})</span>
      </label>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetFilters}
          className="w-full cursor-pointer rounded-lg border border-[#D8CFC3] px-3 py-2 text-xs font-semibold text-[#B5562F] hover:bg-[#FAF7F2]"
        >
          Xóa tất cả bộ lọc ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <div id="home" className="min-h-full bg-[#FAF7F2] text-[#2E2620]">
      {/* Hero Banner */}
      <section className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 md:grid-cols-2 md:py-16">
        <div>
          <span className="inline-block rounded-full border border-[#6B7559]/30 bg-[#6B7559]/10 px-3.5 py-1 text-xs font-semibold text-[#6B7559]">
            THANH NỘI THẤT · Thiết kế ấm áp cho nhà Việt
          </span>
          <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-[#2E2620] sm:text-4xl md:text-5xl">
            Sống ấm áp hơn trong từng góc nhỏ
          </h1>
          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-[#665B52]">
            Sofa, bàn ăn, giường ngủ và kệ gỗ tự nhiên chuẩn kích thước căn hộ Việt. Dễ hình dung ngay trong không gian 3D trước khi đặt mua.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#products"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#B5562F] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#984523]"
            >
              Mua ngay
            </a>
            <button
              type="button"
              onClick={onOpenRoom3D}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg border border-[#2E2620] bg-transparent px-6 text-sm font-semibold text-[#2E2620] transition hover:bg-[#2E2620] hover:text-white"
            >
              Thử phòng 3D
            </button>
          </div>
          <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-[#665B52]">
            <span>✓ Bảo hành 24 tháng</span>
            <span>✓ Lắp đặt miễn phí nội thành</span>
            <span>✓ Đổi trả 14 ngày</span>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-[#E7E0D6] bg-[#E2D5C5] shadow-sm">
          <video
            autoPlay
            loop
            muted
            playsInline
            poster={HERO_IMAGE_URL}
            className="h-72 w-full object-cover md:h-96"
          >
            <source src="/videos/hero-living-room.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-t from-[#2E2620]/70 via-transparent to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3 text-white">
            <div>
              <p className="text-xs font-medium text-[#E7E0D6]">Không gian mẫu · Japandi</p>
              <p className="text-base font-semibold">Sofa Linen &amp; Bàn Trà Đá Travertine</p>
            </div>
            <button
              type="button"
              onClick={() => openProductDetail(STOREFRONT_PRODUCTS[1])}
              className="min-h-[40px] cursor-pointer rounded-lg bg-white px-4 text-xs font-semibold text-[#2E2620] shadow-sm hover:bg-[#FAF7F2]"
            >
              Xem chi tiết →
            </button>
          </div>
        </div>
      </section>

      {/* Shop by Room */}
      <section id="spaces" className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B5562F]">
              Không gian sống
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-[#2E2620]">Mua theo phòng</h2>
          </div>
        </div>
        <div className="mt-5 flex gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-4 md:overflow-visible">
          {ROOM_COLLECTIONS.map((item) => (
            <button
              key={item.room}
              type="button"
              onClick={() => {
                setSelectedRoom(item.room);
                document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="group relative min-w-[220px] cursor-pointer overflow-hidden rounded-xl border border-[#E7E0D6] text-left transition hover:-translate-y-0.5 hover:shadow-md md:min-w-0"
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                loading="lazy"
                className="h-44 w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2E2620]/80 via-[#2E2620]/15 to-transparent" />
              <div className="absolute bottom-3.5 left-4 right-4 text-white">
                <h3 className="text-base font-semibold">{item.title}</h3>
                <p className="mt-0.5 text-[11px] text-white/85">{item.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Catalog & Filters */}
      <section id="products" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-[#2E2620]">Sản phẩm nổi bật</h2>
            <p className="mt-0.5 text-sm text-[#665B52]">
              Tìm thấy <strong>{filteredProducts.length}</strong> / {catalogProducts.length} sản phẩm
            </p>
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm sofa, bàn ăn, giường..."
              className="min-h-[44px] flex-1 rounded-lg border border-[#D8CFC3] bg-white px-4 text-sm text-[#2E2620] placeholder-[#8A7F75] focus:border-[#B5562F] focus:outline-none sm:w-64 sm:flex-none"
            />
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="min-h-[44px] cursor-pointer rounded-lg border border-[#D8CFC3] bg-white px-4 text-sm font-medium text-[#2E2620] lg:hidden"
            >
              Lọc {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
            </button>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="min-h-[44px] rounded-lg border border-[#D8CFC3] bg-white px-3 text-sm text-[#2E2620] focus:border-[#B5562F] focus:outline-none"
            >
              <option value="popular">Bán chạy nhất</option>
              <option value="price_asc">Giá tăng dần</option>
              <option value="price_desc">Giá giảm dần</option>
            </select>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
          {/* Desktop Filter Sidebar */}
          <aside className="hidden h-fit rounded-xl border border-[#E7E0D6] bg-white p-5 lg:block">
            <h3 className="mb-4 text-sm font-semibold text-[#2E2620]">Bộ lọc sản phẩm</h3>
            {renderFilterControls()}
          </aside>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-[#E7E0D6] bg-white px-6 py-16 text-center">
              <p className="text-base font-semibold text-[#2E2620]">
                Không tìm thấy sản phẩm phù hợp
              </p>
              <p className="mt-1 text-sm text-[#665B52]">
                Hãy thử nới khoảng giá hoặc xóa bớt bộ lọc đang chọn.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 min-h-[44px] cursor-pointer rounded-lg bg-[#B5562F] px-5 text-sm font-semibold text-white hover:bg-[#984523]"
              >
                Xóa bộ lọc
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-5">
              {filteredProducts.map((product) => {
                const liked = wishlistIds.includes(product.id);
                return (
                  <article
                    key={product.id}
                    className="group flex flex-col overflow-hidden rounded-xl border border-[#E7E0D6] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <button
                      type="button"
                      onClick={() => openProductDetail(product)}
                      className="relative flex aspect-[4/5] w-full cursor-pointer items-center justify-center overflow-hidden bg-[#F2ECE3]"
                    >
                      {!product.inStock ? (
                        <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-[#A63232] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                          Hết hàng
                        </span>
                      ) : product.badge ? (
                        <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-[#2E2620] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                          {product.badge}
                        </span>
                      ) : null}

                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        loading="lazy"
                        className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${!product.inStock ? 'opacity-65' : ''}`}
                      />
                      <span className="absolute bottom-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-medium text-[#2E2620] opacity-0 shadow-sm transition group-hover:opacity-100">
                        Xem ảnh phòng &amp; kích thước
                      </span>
                    </button>

                    <div className="flex flex-1 flex-col p-3.5 sm:p-4">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[11px] font-medium text-[#6B7559]">
                          {product.room} · {product.material}
                        </p>
                        {!isAdmin && (
                          <button
                            type="button"
                            onClick={() => onToggleWishlist(product.id)}
                            aria-label="Yêu thích"
                            className="min-h-0 cursor-pointer text-base leading-none text-[#B5562F]"
                          >
                            {liked ? '♥' : '♡'}
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => openProductDetail(product)}
                        className="mt-1 min-h-0 cursor-pointer text-left text-sm font-semibold text-[#2E2620] hover:text-[#B5562F] sm:text-base"
                      >
                        {product.name}
                      </button>

                      <div className="mt-1.5 flex items-center gap-1.5">
                        {product.colors.map((c) => (
                          <span
                            key={c.name}
                            title={c.name}
                            className="h-3.5 w-3.5 rounded-full border border-black/15"
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                        <span className="ml-1 text-[11px] text-[#665B52]">
                          ★ {product.rating} ({product.reviewCount})
                        </span>
                      </div>

                      <p className="mt-2.5 text-sm font-bold tabular-nums text-[#2E2620] sm:text-base">
                        {formatVnd(product.price)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#665B52]">
                        {product.dimensions}
                        {typeof product.availableQuantity === 'number' && (
                          <span
                            className={`ml-1.5 font-semibold ${
                              product.availableQuantity === 0
                                ? 'text-[#A63232]'
                                : product.availableQuantity <= 4
                                  ? 'text-amber-700'
                                  : 'text-[#6B7559]'
                            }`}
                          >
                            · {product.availableQuantity === 0 ? 'Hết hàng' : `Còn ${product.availableQuantity}`}
                          </span>
                        )}
                      </p>

                      <div className="mt-3 pt-1">
                        {isAdmin ? (
                          <button
                            type="button"
                            onClick={onOpenAdmin}
                            className="min-h-[44px] w-full cursor-pointer rounded-lg border border-[#2E2620] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#2E2620] transition hover:bg-[#2E2620] hover:text-white"
                          >
                            Sửa ở Admin
                          </button>
                        ) : product.inStock ? (
                          <button
                            type="button"
                            onClick={() => onAddToCart(product)}
                            className="min-h-[44px] w-full cursor-pointer rounded-lg bg-[#B5562F] px-3 text-xs font-semibold text-white transition hover:bg-[#984523]"
                          >
                            Thêm vào giỏ
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openProductDetail(product)}
                            className="min-h-[44px] w-full cursor-pointer rounded-lg border border-[#D8CFC3] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#665B52]"
                          >
                            Báo khi có hàng
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Editorial Collections */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-[#E7E0D6] bg-[#2E2620] p-8 text-[#FAF7F2]">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D8C3A5]">
              Bộ sưu tập 01
            </p>
            <h3 className="mt-2 text-2xl font-semibold">Gỗ Sồi Ấm · Japandi</h3>
            <p className="mt-2 max-w-md text-sm text-[#E7E0D6]/85">
              Đường nét tối giản, tỷ lệ gọn gàng dành riêng cho căn hộ chung cư Việt Nam 2–3 phòng ngủ.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedStyle('Japandi');
                document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="mt-5 min-h-[44px] cursor-pointer rounded-lg bg-[#B5562F] px-5 text-sm font-semibold text-white hover:bg-[#984523]"
            >
              Xem bộ sưu tập
            </button>
          </div>

          <div className="rounded-2xl border border-[#E7E0D6] bg-[#6B7559] p-8 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
              Trải nghiệm độc quyền
            </p>
            <h3 className="mt-2 text-2xl font-semibold">Ướm thử đồ trong Phòng 3D</h3>
            <p className="mt-2 max-w-md text-sm text-white/90">
              Kéo thả và xoay góc ghế ngay trên mặt sàn ảo 6m × 5m, lưu bản thiết kế vào tài khoản của bạn.
            </p>
            <button
              type="button"
              onClick={onOpenRoom3D}
              className="mt-5 min-h-[44px] cursor-pointer rounded-lg bg-white px-5 text-sm font-semibold text-[#2E2620] hover:bg-[#FAF7F2]"
            >
              Mở Phòng 3D →
            </button>
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h2 className="text-2xl font-semibold text-[#2E2620]">Khách hàng nói về Thanh Nội Thất</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {CUSTOMER_REVIEWS.map((rv) => (
            <div key={rv.name} className="rounded-xl border border-[#E7E0D6] bg-white p-5 shadow-sm">
              <div className="text-sm text-[#B5562F]">{'★'.repeat(rv.rating)}</div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#2E2620]">“{rv.comment}”</p>
              <p className="mt-4 text-xs font-semibold text-[#2E2620]">{rv.name}</p>
              <p className="text-[11px] text-[#6B7559]">Đã mua: {rv.product}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="mt-8 border-t border-[#E7E0D6] bg-[#2E2620] py-12 text-[#E7E0D6]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-3">
          <div>
            <p className="text-lg font-semibold tracking-wide text-white">THANH NỘI THẤT</p>
            <p className="mt-2 text-xs leading-relaxed text-[#E7E0D6]/80">
              Nội thất hiện đại, tối giản, ấm áp cho ngôi nhà Việt. Tích hợp phòng 3D trực quan.
            </p>
          </div>
          <div className="text-xs leading-relaxed">
            <p className="font-semibold text-white">Showroom & Chính sách</p>
            <p className="mt-2">Bảo hành 24 tháng · Đổi trả 14 ngày</p>
            <p>Miễn phí lắp đặt nội thành TP.HCM & Hà Nội</p>
          </div>
          <div className="text-xs leading-relaxed">
            <p className="font-semibold text-white">Liên hệ tư vấn</p>
            <p className="mt-2">Hotline: 1900 1234 (8:00 – 21:00)</p>
            <p>Email: hello@thanhnoithat.vn</p>
          </div>
        </div>
      </footer>

      {/* Floating Zalo / Messenger Button */}
      <div className="fixed bottom-5 right-5 z-30 flex flex-col items-end gap-2">
        {chatOpen && (
          <div className="w-60 rounded-xl border border-[#E7E0D6] bg-white p-3.5 shadow-xl">
            <p className="text-xs font-semibold text-[#2E2620]">Cần tư vấn kích thước?</p>
            <p className="mt-1 text-[11px] text-[#665B52]">Đội ngũ phản hồi trong 5 phút.</p>
            <div className="mt-3 flex flex-col gap-2">
              <a
                href="#contact"
                onClick={() => setChatOpen(false)}
                className="flex min-h-[40px] items-center justify-center rounded-lg bg-[#0068FF] text-xs font-semibold text-white"
              >
                Chat qua Zalo
              </a>
              <a
                href="#contact"
                onClick={() => setChatOpen(false)}
                className="flex min-h-[40px] items-center justify-center rounded-lg bg-[#2E2620] text-xs font-semibold text-white"
              >
                Chat qua Messenger
              </a>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => setChatOpen((prev) => !prev)}
          className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-[#6B7559] text-sm font-semibold text-white shadow-lg transition hover:bg-[#586148]"
          aria-label="Chat tư vấn"
        >
          {chatOpen ? '×' : 'Chat'}
        </button>
      </div>

      {/* Mobile Filter Bottom Sheet */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/40 lg:hidden">
          <div className="max-h-[85vh] w-full overflow-auto rounded-t-2xl bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#2E2620]">Bộ lọc sản phẩm</h3>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="cursor-pointer px-2 text-sm text-[#665B52]"
              >
                Đóng
              </button>
            </div>
            {renderFilterControls()}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-5 min-h-[44px] w-full cursor-pointer rounded-lg bg-[#B5562F] text-sm font-semibold text-white"
            >
              Áp dụng ({filteredProducts.length} sản phẩm)
            </button>
          </div>
        </div>
      )}

      {/* Product Detail Modal (PDP) */}
      {activeProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-0 sm:p-4">
          <div className="relative flex h-full w-full max-w-4xl flex-col overflow-hidden bg-white sm:h-auto sm:max-h-[90vh] sm:rounded-2xl">
            <button
              type="button"
              onClick={() => setActiveProduct(null)}
              className="absolute right-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 text-base text-[#2E2620] shadow"
              aria-label="Đóng"
            >
              ×
            </button>

            <div className="grid flex-1 overflow-auto md:grid-cols-2">
              {/* Gallery & Dimension Drawing */}
              <div className="bg-[#F2ECE3] p-6">
                <div className="flex h-64 flex-col items-center justify-center rounded-xl bg-white/70 sm:h-80">
                  {pdpTab === 'model3d' && activeProduct.hasModel3d ? (
                    <FurnitureModel3D productId={activeProduct.id} colorHex={activeProduct.colorHex} />
                  ) : pdpTab === 'dimensions' ? (
                    <div className="w-full max-w-xs border-2 border-dashed border-[#665B52] p-6 text-center">
                      <p className="text-xs font-semibold uppercase text-[#665B52]">Bản vẽ kích thước</p>
                      <p className="mt-3 font-mono text-sm font-bold text-[#2E2620]">
                        Rộng {activeProduct.widthCm} cm
                      </p>
                      <p className="font-mono text-sm font-bold text-[#2E2620]">
                        Sâu {activeProduct.depthCm} cm
                      </p>
                      <p className="font-mono text-sm font-bold text-[#2E2620]">
                        Cao {activeProduct.heightCm} cm
                      </p>
                    </div>
                  ) : (
                    <img
                      src={pdpTab === 'room' ? activeProduct.roomImageUrl : activeProduct.imageUrl}
                      alt={activeProduct.name}
                      className="h-full w-full rounded-xl object-cover"
                    />
                  )}
                </div>

                <div className="mt-4 flex gap-2">
                  {[
                    ...(activeProduct.hasModel3d ? [['model3d', 'Mô hình 3D']] : []),
                    ['main', 'Góc chính'],
                    ['room', 'Trong phòng'],
                    ['dimensions', 'Bản vẽ cm'],
                  ].map(([k, label]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setPdpTab(k as 'main' | 'model3d' | 'room' | 'dimensions')}
                      className={`min-h-[40px] flex-1 cursor-pointer rounded-lg border text-xs font-medium ${
                        pdpTab === k
                          ? 'border-[#2E2620] bg-[#2E2620] text-white'
                          : 'border-[#D8CFC3] bg-white text-[#2E2620]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Info */}
              <div className="flex flex-col p-6 pb-24 md:pb-6">
                <p className="text-xs font-semibold text-[#6B7559]">
                  {activeProduct.room} · {activeProduct.style} · {activeProduct.material}
                </p>
                <h2 className="mt-1 text-2xl font-semibold text-[#2E2620]">{activeProduct.name}</h2>
                <p className="mt-1 text-xs text-[#665B52]">
                  ★ {activeProduct.rating} ({activeProduct.reviewCount} đánh giá)
                </p>
                <p className="mt-3 text-2xl font-bold tabular-nums text-[#B5562F]">
                  {formatVnd(activeProduct.price)}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#665B52]">
                  {activeProduct.description}
                </p>

                {/* Color Picker */}
                <div className="mt-4">
                  <p className="text-xs font-semibold text-[#2E2620]">
                    Màu sắc: <span className="font-normal text-[#665B52]">{selectedColor}</span>
                  </p>
                  <div className="mt-2 flex gap-2">
                    {activeProduct.colors.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        className={`flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border px-3 text-xs ${
                          selectedColor === c.name
                            ? 'border-[#B5562F] bg-[#FAF7F2] font-semibold'
                            : 'border-[#E7E0D6]'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: c.hex }}
                        />
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Desktop CTA */}
                <div className="mt-5 hidden gap-2 md:flex">
                  {isAdmin ? (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveProduct(null);
                        onOpenAdmin?.();
                      }}
                      className="min-h-[48px] flex-1 cursor-pointer rounded-lg bg-[#2E2620] px-5 text-sm font-semibold text-white"
                    >
                      Quản lý trong Admin
                    </button>
                  ) : activeProduct.inStock ? (
                    <button
                      type="button"
                      onClick={() => {
                        onAddToCart(activeProduct);
                        setActiveProduct(null);
                      }}
                      className="min-h-[48px] flex-1 cursor-pointer rounded-lg bg-[#B5562F] px-5 text-sm font-semibold text-white hover:bg-[#984523]"
                    >
                      Thêm vào giỏ hàng
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setNotifySent(true)}
                      className="min-h-[48px] flex-1 cursor-pointer rounded-lg bg-[#2E2620] px-5 text-sm font-semibold text-white"
                    >
                      {notifySent ? 'Đã đăng ký nhận thông báo ✓' : 'Báo tôi khi có hàng'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveProduct(null);
                      onOpenRoom3D();
                    }}
                    className="min-h-[48px] cursor-pointer rounded-lg border border-[#2E2620] px-4 text-sm font-semibold text-[#2E2620]"
                  >
                    Xem 3D
                  </button>
                </div>

                {/* Accordion */}
                <div className="mt-5 divide-y divide-[#E7E0D6] border-y border-[#E7E0D6] text-xs">
                  {[
                    ['delivery', 'Giao hàng & Lắp đặt', 'Giao 3–5 ngày toàn quốc. Miễn phí lắp đặt nội thành TP.HCM & Hà Nội.'],
                    ['warranty', 'Bảo hành & Đổi trả', 'Bảo hành khung gỗ 24 tháng. Đổi trả linh hoạt trong 14 ngày nếu lỗi sản xuất.'],
                  ].map(([key, title, body]) => (
                    <div key={key}>
                      <button
                        type="button"
                        onClick={() => setOpenAccordion(openAccordion === key ? '' : key)}
                        className="flex min-h-[44px] w-full cursor-pointer items-center justify-between font-semibold text-[#2E2620]"
                      >
                        <span>{title}</span>
                        <span>{openAccordion === key ? '−' : '+'}</span>
                      </button>
                      {openAccordion === key && (
                        <p className="pb-3 leading-relaxed text-[#665B52]">{body}</p>
                      )}
                    </div>
                  ))}
                </div>

                {pairedProducts.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-semibold text-[#2E2620]">Phối cùng không gian</p>
                    <div className="mt-2 flex gap-2 overflow-x-auto">
                      {pairedProducts.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => openProductDetail(p)}
                          className="min-w-[140px] cursor-pointer rounded-lg border border-[#E7E0D6] p-2 text-left text-xs hover:border-[#B5562F]"
                        >
                          <p className="truncate font-medium">{p.name}</p>
                          <p className="text-[#B5562F]">{formatVnd(p.price)}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Sticky Bottom Bar on Mobile */}
            <div className="fixed inset-x-0 bottom-0 flex items-center justify-between gap-3 border-t border-[#E7E0D6] bg-white px-4 py-3 md:hidden">
              <div>
                <p className="text-[11px] text-[#665B52]">Giá bán</p>
                <p className="text-base font-bold text-[#B5562F]">{formatVnd(activeProduct.price)}</p>
              </div>
              {activeProduct.inStock ? (
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(activeProduct);
                    setActiveProduct(null);
                  }}
                  className="min-h-[48px] flex-1 cursor-pointer rounded-lg bg-[#B5562F] px-4 text-sm font-semibold text-white"
                >
                  Thêm vào giỏ
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setNotifySent(true)}
                  className="min-h-[48px] flex-1 cursor-pointer rounded-lg bg-[#2E2620] px-4 text-sm font-semibold text-white"
                >
                  {notifySent ? 'Đã đăng ký ✓' : 'Báo khi có hàng'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
