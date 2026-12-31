import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { listUsers } from '../auth/authApi';
import { UserManagementPanel } from '../auth/AuthPages';
import type { UserProfile } from '../auth/types';
import { FurnitureModel3D } from '../room-editor/FurnitureModel3D';
import {
  createProduct,
  listCategories,
  listProducts,
  updateInventory,
  updateProduct,
  type ApiCategory,
  type ApiProduct,
} from '../storefront/catalogApi';
import { formatVnd, STOREFRONT_PRODUCTS } from '../storefront/HomePage';

type AdminSection =
  | 'overview'
  | 'revenue'
  | 'orders'
  | 'users'
  | 'products'
  | 'models3d'
  | 'blueprints'
  | 'settings';

type RevenuePeriod = '7d' | '30d' | '6m';
type ProductStockTab = 'all' | 'has3d' | 'low' | 'out';
type ProductSort = 'id_asc' | 'price_asc' | 'price_desc' | 'stock_asc';
type OrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPING' | 'COMPLETED' | 'CANCELLED';

interface MockOrder {
  code: string;
  customer: string;
  phone: string;
  address: string;
  payment: 'COD' | 'VIETQR' | 'WALLET' | 'CARD';
  items: { name: string; qty: number; price: number }[];
  total: number;
  status: OrderStatus;
  date: string;
  note?: string;
}

const REVENUE_BY_PERIOD: Record<RevenuePeriod, { label: string; total: number; bars: { label: string; value: number }[] }> = {
  '7d': {
    label: '7 ngày qua',
    total: 42_300_000,
    bars: [
      { label: 'T2', value: 4_800_000 },
      { label: 'T3', value: 6_200_000 },
      { label: 'T4', value: 5_100_000 },
      { label: 'T5', value: 7_900_000 },
      { label: 'T6', value: 6_400_000 },
      { label: 'T7', value: 7_100_000 },
      { label: 'CN', value: 4_800_000 },
    ],
  },
  '30d': {
    label: '30 ngày qua',
    total: 184_500_000,
    bars: [
      { label: 'Tuần 1', value: 38_000_000 },
      { label: 'Tuần 2', value: 44_500_000 },
      { label: 'Tuần 3', value: 49_200_000 },
      { label: 'Tuần 4', value: 52_800_000 },
    ],
  },
  '6m': {
    label: '6 tháng gần nhất',
    total: 772_500_000,
    bars: [
      { label: 'T7', value: 84_000_000 },
      { label: 'T8', value: 112_000_000 },
      { label: 'T9', value: 98_000_000 },
      { label: 'T10', value: 136_000_000 },
      { label: 'T11', value: 158_000_000 },
      { label: 'T12', value: 184_500_000 },
    ],
  },
};

const CATEGORY_SHARE = [
  { name: 'Ghế & Sofa', pct: 42, amount: 77_490_000, growth: '+18.4%' },
  { name: 'Bàn ăn & Bàn trà', pct: 28, amount: 51_660_000, growth: '+11.2%' },
  { name: 'Giường & Tủ', pct: 19, amount: 35_055_000, growth: '+6.7%' },
  { name: 'Kệ & Đèn', pct: 11, amount: 20_295_000, growth: '-1.5%' },
];

const PAYMENT_SHARE = [
  { method: 'VietQR (Chuyển khoản)', pct: 44, color: 'bg-[#6B7559]' },
  { method: 'COD (Khi nhận hàng)', pct: 31, color: 'bg-[#B5562F]' },
  { method: 'Ví điện tử (MoMo/ZaloPay)', pct: 16, color: 'bg-[#2E2620]' },
  { method: 'Thẻ tín dụng / Ghi nợ', pct: 9, color: 'bg-[#C29B72]' },
];

const ORDER_FLOW: OrderStatus[] = ['PENDING', 'CONFIRMED', 'SHIPPING', 'COMPLETED'];

const INITIAL_ORDERS: MockOrder[] = [
  {
    code: 'TNT-2026-0101',
    customer: 'Nguyễn Minh An',
    phone: '0901 234 567',
    address: '12 Nguyễn Huệ, Quận 1, TP.HCM',
    payment: 'VIETQR',
    items: [
      { name: 'Sofa Vải Linen 3 Chỗ', qty: 1, price: 12_900_000 },
      { name: 'Ghế Gỗ Bắc Âu Oak', qty: 1, price: 1_250_000 },
    ],
    total: 14_150_000,
    status: 'COMPLETED',
    date: '29/12/2026',
    note: 'Giao giờ hành chính, gọi trước 30 phút.',
  },
  {
    code: 'TNT-2026-0102',
    customer: 'Trần Thu Hà',
    phone: '0912 888 999',
    address: '45 Cầu Giấy, Hà Nội',
    payment: 'COD',
    items: [{ name: 'Bàn Ăn Gỗ Óc Chó 6 Người', qty: 1, price: 9_800_000 }],
    total: 9_800_000,
    status: 'SHIPPING',
    date: '28/12/2026',
    note: 'Cần hỗ trợ lắp đặt tận phòng ăn.',
  },
  {
    code: 'TNT-2026-0103',
    customer: 'Lê Hoàng Nam',
    phone: '0933 444 555',
    address: '88 Bạch Đằng, Đà Nẵng',
    payment: 'WALLET',
    items: [
      { name: 'Bàn Làm Việc Minimal 1m4', qty: 1, price: 3_850_000 },
      { name: 'Đèn Bàn Học & Làm Việc', qty: 3, price: 980_000 },
    ],
    total: 6_790_000,
    status: 'CONFIRMED',
    date: '28/12/2026',
    note: '',
  },
  {
    code: 'TNT-2026-0104',
    customer: 'Phạm Gia Bảo',
    phone: '0988 111 222',
    address: '21 Võ Văn Tần, Quận 3, TP.HCM',
    payment: 'CARD',
    items: [{ name: 'Bàn Trà Mặt Đá Travertine', qty: 1, price: 4_200_000 }],
    total: 4_200_000,
    status: 'PENDING',
    date: '27/12/2026',
    note: 'Khách yêu cầu giao cuối tuần.',
  },
  {
    code: 'TNT-2026-0105',
    customer: 'Đỗ Thanh Mai',
    phone: '0977 555 666',
    address: '19 Trần Phú, Hải Phòng',
    payment: 'COD',
    items: [{ name: 'Tủ TV Nan Gỗ Scandinavian', qty: 1, price: 5_400_000 }],
    total: 5_400_000,
    status: 'CANCELLED',
    date: '26/12/2026',
    note: 'Khách đổi mẫu khác.',
  },
];

const ORDER_STATUS_STYLE: Record<OrderStatus, string> = {
  PENDING: 'bg-amber-100 text-amber-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  SHIPPING: 'bg-indigo-100 text-indigo-800',
  COMPLETED: 'bg-[#6B7559]/15 text-[#6B7559]',
  CANCELLED: 'bg-[#A63232]/10 text-[#A63232]',
};

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  SHIPPING: 'Đang giao',
  COMPLETED: 'Hoàn tất',
  CANCELLED: 'Đã hủy',
};

const MENU_ITEMS: { key: AdminSection; label: string }[] = [
  { key: 'overview', label: 'Tổng quan' },
  { key: 'revenue', label: 'Doanh thu' },
  { key: 'orders', label: 'Đơn hàng' },
  { key: 'users', label: 'Tài khoản' },
  { key: 'products', label: 'Sản phẩm & Kho' },
  { key: 'models3d', label: 'Mô hình 3D' },
  { key: 'blueprints', label: 'Bản thiết kế 3D' },
  { key: 'settings', label: 'Cài đặt' },
];

const SETTINGS_KEY = 'thanh_noi_that_settings';

interface StoreSettings {
  storeName: string;
  hotline: string;
  address: string;
  defaultShippingFee: number;
  lowStockThreshold: number;
  enableCod: boolean;
  enableVietQr: boolean;
  enableWallet: boolean;
  enableCard: boolean;
}

const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'THANH NỘI THẤT',
  hotline: '1900 1234',
  address: '120 Nguyễn Đình Chiểu, Quận 3, TP.HCM',
  defaultShippingFee: 150_000,
  lowStockThreshold: 4,
  enableCod: true,
  enableVietQr: true,
  enableWallet: true,
  enableCard: true,
};

interface AdminDashboardPageProps {
  currentUser: UserProfile;
  onGoHome: () => void;
  onOpenRoom3D: () => void;
  onLogout: () => void;
}

export function AdminDashboardPage({
  currentUser,
  onGoHome,
  onOpenRoom3D,
  onLogout,
}: AdminDashboardPageProps) {
  const [section, setSection] = useState<AdminSection>('overview');
  const [period, setPeriod] = useState<RevenuePeriod>('6m');
  const [hoveredBar, setHoveredBar] = useState<string | null>(null);
  const [userCount, setUserCount] = useState<number>(0);

  // Orders (Feature D)
  const [orders, setOrders] = useState<MockOrder[]>(INITIAL_ORDERS);
  const [orderFilter, setOrderFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [orderSearch, setOrderSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<MockOrder | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  // Products & Inventory (Features A, B, C)
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [apiProducts, setApiProducts] = useState<ApiProduct[]>([]);
  const [productTab, setProductTab] = useState<ProductStockTab>('all');
  const [productSearch, setProductSearch] = useState('');
  const [productCatFilter, setProductCatFilter] = useState<string>('ALL');
  const [productSort, setProductSort] = useState<ProductSort>('id_asc');
  const [stockDrafts, setStockDrafts] = useState<Record<number, string>>({});
  const [stockStatus, setStockStatus] = useState<string | null>(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ApiProduct | null>(null);
  const [preview3dProduct, setPreview3dProduct] = useState<ApiProduct | null>(null);
  const [model3dFilter, setModel3dFilter] = useState<'has' | 'missing'>('has');

  // Product form state (Feature A)
  const [formName, setFormName] = useState('');
  const [formCatId, setFormCatId] = useState(1);
  const [formPrice, setFormPrice] = useState('1500000');
  const [formW, setFormW] = useState('60');
  const [formD, setFormD] = useState('60');
  const [formH, setFormH] = useState('75');
  const [formMaterial, setFormMaterial] = useState('Gỗ sồi');
  const [formImage, setFormImage] = useState('');
  const [formStock, setFormStock] = useState('10');
  const [formSaving, setFormSaving] = useState(false);

  // Store Settings (Feature E)
  const [settings, setSettings] = useState<StoreSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);

  const reloadProducts = () => {
    listProducts()
      .then((items) => {
        setApiProducts(items);
        const drafts: Record<number, string> = {};
        items.forEach((p) => {
          if (p.defaultVariantId != null) {
            drafts[p.defaultVariantId] = String(p.quantityOnHand);
          }
        });
        setStockDrafts(drafts);
      })
      .catch(() => setApiProducts([]));
  };

  useEffect(() => {
    listUsers()
      .then((data) => setUserCount(data.length))
      .catch(() => setUserCount(0));
    listCategories()
      .then((cats) => setCategories(cats))
      .catch(() => setCategories([]));
    reloadProducts();
  }, []);

  const openOrderDrawer = (order: MockOrder) => {
    setSelectedOrder(order);
    setNoteDraft(order.note ?? '');
  };

  const handleSaveOrderNote = () => {
    if (!selectedOrder) return;
    setOrders((prev) => prev.map((o) => (o.code === selectedOrder.code ? { ...o, note: noteDraft } : o)));
    setSelectedOrder({ ...selectedOrder, note: noteDraft });
  };

  const handleChangeOrderStatus = (code: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.code === code ? { ...o, status } : o)));
    if (selectedOrder?.code === code) {
      setSelectedOrder({ ...selectedOrder, status });
    }
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormCatId(categories[0]?.id ?? 1);
    setFormPrice('1500000');
    setFormW('60');
    setFormD('60');
    setFormH('75');
    setFormMaterial('Gỗ sồi');
    setFormImage('');
    setFormStock('10');
    setProductModalOpen(true);
  };

  const openEditModal = (p: ApiProduct) => {
    setEditingProduct(p);
    setFormName(p.name);
    setFormCatId(p.categoryId);
    setFormPrice(String(p.price));
    setFormW(String(p.widthCm ?? 60));
    setFormD(String(p.depthCm ?? 60));
    setFormH(String(p.heightCm ?? 75));
    setFormMaterial(p.material ?? 'Gỗ sồi');
    setFormImage(p.imageUrl ?? '');
    setFormStock(String(p.quantityOnHand));
    setProductModalOpen(true);
  };

  const handleSubmitProduct = async (e: FormEvent) => {
    e.preventDefault();
    setFormSaving(true);
    setStockStatus(null);
    try {
      const base = {
        categoryId: Number(formCatId),
        name: formName.trim(),
        price: Number(formPrice),
        widthCm: Number(formW),
        depthCm: Number(formD),
        heightCm: Number(formH),
        material: formMaterial,
        imageUrl: formImage.trim() || undefined,
      };
      if (editingProduct) {
        await updateProduct(editingProduct.id, base);
        setStockStatus(`Đã cập nhật sản phẩm "${base.name}".`);
      } else {
        await createProduct({ ...base, initialStock: Number(formStock) });
        setStockStatus(`Đã thêm mới sản phẩm "${base.name}" vào MySQL.`);
      }
      setProductModalOpen(false);
      reloadProducts();
    } catch (err) {
      setStockStatus(err instanceof Error ? `Lỗi: ${err.message}` : 'Không lưu được sản phẩm.');
    } finally {
      setFormSaving(false);
    }
  };

  const handleSaveStock = async (product: ApiProduct) => {
    if (product.defaultVariantId == null) return;
    const raw = stockDrafts[product.defaultVariantId] ?? '';
    const nextQty = Number.parseInt(raw, 10);
    if (Number.isNaN(nextQty) || nextQty < 0) {
      setStockStatus('Lỗi: Số lượng tồn kho phải >= 0.');
      return;
    }
    setStockStatus('Đang lưu tồn kho...');
    try {
      const updated = await updateInventory(product.defaultVariantId, nextQty);
      setApiProducts((prev) =>
        prev.map((p) =>
          p.id === product.id
            ? {
                ...p,
                quantityOnHand: updated.quantityOnHand,
                quantityReserved: updated.quantityReserved,
                availableQuantity: updated.availableQuantity,
              }
            : p,
        ),
      );
      setStockStatus(`Đã lưu tồn kho "${product.name}" = ${updated.quantityOnHand}.`);
    } catch (err) {
      setStockStatus(err instanceof Error ? `Lỗi: ${err.message}` : 'Không lưu được tồn kho.');
    }
  };

  const handleExportCsv = () => {
    const header = 'ID,SKU,Ten san pham,Danh muc,Gia VND,Ton tong,Dang giu,Kha dung,Co 3D\n';
    const rows = apiProducts
      .map(
        (p) =>
          `${p.id},"${p.sku ?? ''}","${p.name.replace(/"/g, '""')}","${p.categoryName}",${p.price},${p.quantityOnHand},${p.quantityReserved},${p.availableQuantity},${p.hasModel3d ? 'Co' : 'Khong'}`,
      )
      .join('\n');
    const blob = new Blob([`\uFEFF${header}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'thanh-noi-that-ton-kho.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    setSettingsMsg('Đã lưu cài đặt cửa hàng.');
  };

  const handleResetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
    setSettingsMsg('Đã khôi phục cài đặt mặc định.');
  };

  // Derived metrics
  const revData = REVENUE_BY_PERIOD[period];
  const maxBarValue = Math.max(...revData.bars.map((b) => b.value));
  const model3dProducts = apiProducts.filter((p) => p.hasModel3d);
  const missing3dProducts = apiProducts.filter((p) => !p.hasModel3d);
  const coveragePct = apiProducts.length > 0 ? Math.round((model3dProducts.length / apiProducts.length) * 100) : 0;

  const lowProducts = apiProducts.filter((p) => p.availableQuantity > 0 && p.availableQuantity <= settings.lowStockThreshold);
  const outProducts = apiProducts.filter((p) => p.availableQuantity === 0);
  const needRestockProducts = [...outProducts, ...lowProducts];
  const totalInventoryUnits = apiProducts.reduce((s, p) => s + p.availableQuantity, 0);
  const totalInventoryValue = apiProducts.reduce((s, p) => s + Number(p.price) * p.availableQuantity, 0);

  const visibleProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    const filtered = apiProducts.filter((p) => {
      if (productTab === 'has3d' && !p.hasModel3d) return false;
      if (productTab === 'low' && !(p.availableQuantity > 0 && p.availableQuantity <= settings.lowStockThreshold)) return false;
      if (productTab === 'out' && p.availableQuantity !== 0) return false;
      if (productCatFilter !== 'ALL' && String(p.categoryId) !== productCatFilter) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !(p.sku ?? '').toLowerCase().includes(q) &&
        !(p.material ?? '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (productSort === 'price_asc') return [...filtered].sort((a, b) => Number(a.price) - Number(b.price));
    if (productSort === 'price_desc') return [...filtered].sort((a, b) => Number(b.price) - Number(a.price));
    if (productSort === 'stock_asc') return [...filtered].sort((a, b) => a.availableQuantity - b.availableQuantity);
    return filtered;
  }, [apiProducts, productTab, productCatFilter, productSearch, productSort, settings.lowStockThreshold]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderFilter !== 'ALL' && o.status !== orderFilter) return false;
      if (
        q &&
        !o.code.toLowerCase().includes(q) &&
        !o.customer.toLowerCase().includes(q) &&
        !o.phone.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, orderFilter, orderSearch]);

  const completedOrders = orders.filter((o) => o.status === 'COMPLETED');
  const activeOrders = orders.filter((o) => o.status !== 'CANCELLED');
  const avgOrderValue = activeOrders.length > 0 ? Math.round(activeOrders.reduce((s, o) => s + o.total, 0) / activeOrders.length) : 0;
  const completionRate = orders.length > 0 ? Math.round((completedOrders.length / orders.length) * 100) : 0;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#FAF7F2] text-[#2E2620]">
      {/* Sidebar */}
      <aside className="flex w-60 shrink-0 flex-col bg-[#2E2620] text-[#E7E0D6]">
        <div className="flex items-center gap-2.5 border-b border-white/10 px-5 py-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B5562F] text-white">
            <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 4l9 6.5V19a1 1 0 01-1 1h-5.5v-5.5h-5V20H4a1 1 0 01-1-1v-8.5z" />
            </svg>
          </div>
          <div>
            <p className="text-xs font-bold tracking-wide text-white">{settings.storeName}</p>
            <p className="text-[11px] text-[#E7E0D6]/70">Trang Quản trị</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {MENU_ITEMS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setSection(item.key)}
              className={`flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-lg px-3.5 text-left text-sm font-medium transition ${
                section === item.key
                  ? 'bg-[#B5562F] text-white'
                  : 'text-[#E7E0D6]/85 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span>{item.label}</span>
              {item.key === 'models3d' && model3dProducts.length > 0 && (
                <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px]">
                  {model3dProducts.length}
                </span>
              )}
              {item.key === 'products' && needRestockProducts.length > 0 && (
                <span className="rounded-full bg-[#A63232]/80 px-2 py-0.5 text-[10px] text-white">
                  {needRestockProducts.length}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4 text-xs">
          <p className="truncate font-semibold text-white">{currentUser.fullName}</p>
          <p className="truncate text-[#E7E0D6]/70">{currentUser.email}</p>
          <button
            type="button"
            onClick={onLogout}
            className="mt-3 min-h-[38px] w-full cursor-pointer rounded-lg border border-white/20 px-3 text-xs font-medium text-white hover:bg-white/10"
          >
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex items-center justify-between border-b border-[#E7E0D6] bg-white px-6 py-3 shadow-sm">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold text-[#2E2620]">
              {MENU_ITEMS.find((m) => m.key === section)?.label}
            </h1>
            <span className="rounded-full bg-[#6B7559]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#6B7559]">
              ADMIN
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onGoHome}
              className="min-h-[40px] cursor-pointer rounded-lg border border-[#D8CFC3] bg-[#FAF7F2] px-3.5 text-xs font-semibold text-[#2E2620] transition hover:border-[#B5562F] hover:text-[#B5562F]"
            >
              ← Trang chủ
            </button>
            <button
              type="button"
              onClick={onOpenRoom3D}
              className="min-h-[40px] cursor-pointer rounded-lg bg-[#B5562F] px-3.5 text-xs font-semibold text-white transition hover:bg-[#984523]"
            >
              Mở Phòng 3D
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">
          {/* OVERVIEW */}
          {section === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-[#665B52]">Kỳ thống kê: <strong>{revData.label}</strong></p>
                <div className="flex gap-1.5 rounded-lg border border-[#E7E0D6] bg-white p-1">
                  {([['7d', '7 ngày'], ['30d', '30 ngày'], ['6m', '6 tháng']] as const).map(([k, lbl]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setPeriod(k)}
                      className={`min-h-[32px] cursor-pointer rounded-md px-3 text-xs font-semibold transition ${
                        period === k ? 'bg-[#2E2620] text-white' : 'text-[#665B52] hover:bg-[#FAF7F2]'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  [`Doanh thu (${revData.label})`, formatVnd(revData.total), 'Dữ liệu mẫu đơn hàng'],
                  ['Sản phẩm đang bán', `${apiProducts.length || STOREFRONT_PRODUCTS.length}`, `${model3dProducts.length} SP có mô hình 3D (${coveragePct}%)`],
                  ['Tổng tài khoản', `${userCount}`, 'Đồng bộ trực tiếp MySQL'],
                  ['Cảnh báo tồn kho', `${needRestockProducts.length}`, `${outProducts.length} hết hàng · ${lowProducts.length} sắp hết`],
                ].map(([label, value, sub]) => (
                  <div key={label} className="rounded-xl border border-[#E7E0D6] bg-white p-5 shadow-sm">
                    <p className="text-xs font-medium text-[#665B52]">{label}</p>
                    <p className="mt-2 text-2xl font-bold tabular-nums text-[#2E2620]">{value}</p>
                    <p className="mt-1 text-xs font-medium text-[#6B7559]">{sub}</p>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-3">
                <div className="rounded-xl border border-[#E7E0D6] bg-white p-6 shadow-sm lg:col-span-2">
                  <h2 className="text-base font-semibold text-[#2E2620]">
                    Biểu đồ doanh thu — {revData.label} (mẫu)
                  </h2>
                  <div className="mt-6 flex h-52 items-end gap-4">
                    {revData.bars.map((item) => {
                      const heightPct = Math.round((item.value / maxBarValue) * 100);
                      const isHovered = hoveredBar === item.label;
                      return (
                        <div
                          key={item.label}
                          onMouseEnter={() => setHoveredBar(item.label)}
                          onMouseLeave={() => setHoveredBar(null)}
                          className="relative flex flex-1 flex-col items-center gap-2"
                        >
                          {isHovered && (
                            <div className="absolute -top-8 z-10 whitespace-nowrap rounded bg-[#2E2620] px-2 py-1 text-[10px] font-semibold text-white shadow">
                              {formatVnd(item.value)}
                            </div>
                          )}
                          <span className="text-[11px] font-medium text-[#665B52]">
                            {(item.value / 1_000_000).toFixed(1)}tr
                          </span>
                          <div
                            className={`w-full rounded-t-md transition ${
                              isHovered ? 'bg-[#984523]' : 'bg-[#B5562F]'
                            }`}
                            style={{ height: `${heightPct}%` }}
                          />
                          <span className="text-xs font-semibold text-[#2E2620]">{item.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl border border-[#E7E0D6] bg-white p-6 shadow-sm">
                  <h2 className="text-base font-semibold text-[#2E2620]">Tỷ trọng danh mục</h2>
                  <div className="mt-5 space-y-4">
                    {CATEGORY_SHARE.map((cat) => (
                      <div key={cat.name}>
                        <div className="flex justify-between text-xs font-medium text-[#2E2620]">
                          <span>{cat.name}</span>
                          <span>{cat.pct}%</span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#FAF7F2]">
                          <div className="h-full rounded-full bg-[#6B7559]" style={{ width: `${cat.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick 2-column summary tables */}
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-[#E7E0D6] bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#2E2620]">5 đơn hàng gần đây</h3>
                    <button
                      type="button"
                      onClick={() => setSection('orders')}
                      className="min-h-0 cursor-pointer text-xs font-semibold text-[#B5562F] hover:underline"
                    >
                      Xem tất cả →
                    </button>
                  </div>
                  <div className="mt-3 divide-y divide-[#F2ECE3] text-xs">
                    {orders.slice(0, 5).map((o) => (
                      <button
                        key={o.code}
                        type="button"
                        onClick={() => openOrderDrawer(o)}
                        className="flex min-h-[42px] w-full cursor-pointer items-center justify-between py-2 text-left hover:bg-[#FAF7F2]"
                      >
                        <div>
                          <span className="font-mono font-semibold">{o.code}</span>
                          <span className="ml-2 text-[#665B52]">{o.customer}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold tabular-nums">{formatVnd(o.total)}</span>
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${ORDER_STATUS_STYLE[o.status]}`}>
                            {ORDER_STATUS_LABELS[o.status]}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-[#E7E0D6] bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#2E2620]">
                      Sản phẩm cần nhập thêm ({needRestockProducts.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setProductTab('low');
                        setSection('products');
                      }}
                      className="min-h-0 cursor-pointer text-xs font-semibold text-[#B5562F] hover:underline"
                    >
                      Nhập kho →
                    </button>
                  </div>
                  <div className="mt-3 divide-y divide-[#F2ECE3] text-xs">
                    {needRestockProducts.length === 0 ? (
                      <p className="py-6 text-center text-[#665B52]">Tất cả sản phẩm đều đủ tồn kho.</p>
                    ) : (
                      needRestockProducts.slice(0, 5).map((p) => (
                        <div key={p.id} className="flex min-h-[42px] items-center justify-between py-2">
                          <div>
                            <p className="font-semibold text-[#2E2620]">{p.name}</p>
                            <p className="text-[11px] text-[#665B52]">{p.sku}</p>
                          </div>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              p.availableQuantity === 0
                                ? 'bg-[#A63232]/10 text-[#A63232]'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {p.availableQuantity === 0 ? 'Hết hàng' : `Còn ${p.availableQuantity}`}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* REVENUE */}
          {section === 'revenue' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-[#E7E0D6] bg-white p-5 shadow-sm">
                  <p className="text-xs font-medium text-[#665B52]">Doanh thu thuần (mẫu)</p>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-[#2E2620]">
                    {formatVnd(activeOrders.reduce((s, o) => s + o.total, 0))}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#6B7559]">Không tính đơn đã hủy</p>
                </div>
                <div className="rounded-xl border border-[#E7E0D6] bg-white p-5 shadow-sm">
                  <p className="text-xs font-medium text-[#665B52]">Giá trị đơn trung bình (AOV)</p>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-[#B5562F]">
                    {formatVnd(avgOrderValue)}
                  </p>
                  <p className="mt-1 text-xs text-[#665B52]">Trên {activeOrders.length} đơn hợp lệ</p>
                </div>
                <div className="rounded-xl border border-[#E7E0D6] bg-white p-5 shadow-sm">
                  <p className="text-xs font-medium text-[#665B52]">Tỷ lệ hoàn tất đơn</p>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-[#6B7559]">{completionRate}%</p>
                  <p className="mt-1 text-xs text-[#665B52]">{completedOrders.length}/{orders.length} đơn đã giao xong</p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-3">
                <div className="rounded-xl border border-[#E7E0D6] bg-white p-6 shadow-sm lg:col-span-2">
                  <h2 className="text-base font-semibold text-[#2E2620]">Doanh thu theo danh mục (mẫu)</h2>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#E7E0D6] text-xs uppercase text-[#665B52]">
                          <th className="py-2 pr-4">Danh mục</th>
                          <th className="py-2 pr-4">Tỷ trọng</th>
                          <th className="py-2 pr-4">So với kỳ trước</th>
                          <th className="py-2">Doanh thu ước tính</th>
                        </tr>
                      </thead>
                      <tbody>
                        {CATEGORY_SHARE.map((cat) => (
                          <tr key={cat.name} className="border-b border-[#F2ECE3]">
                            <td className="py-3 pr-4 font-medium">{cat.name}</td>
                            <td className="py-3 pr-4">{cat.pct}%</td>
                            <td className="py-3 pr-4">
                              <span
                                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                                  cat.growth.startsWith('+')
                                    ? 'bg-[#6B7559]/15 text-[#6B7559]'
                                    : 'bg-[#A63232]/10 text-[#A63232]'
                                }`}
                              >
                                {cat.growth}
                              </span>
                            </td>
                            <td className="py-3 font-semibold tabular-nums text-[#B5562F]">
                              {formatVnd(cat.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="rounded-xl border border-[#E7E0D6] bg-white p-6 shadow-sm">
                  <h2 className="text-base font-semibold text-[#2E2620]">Phương thức thanh toán</h2>
                  <div className="mt-5 space-y-4">
                    {PAYMENT_SHARE.map((pm) => (
                      <div key={pm.method}>
                        <div className="flex justify-between text-xs font-medium">
                          <span>{pm.method}</span>
                          <span className="font-semibold">{pm.pct}%</span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#FAF7F2]">
                          <div className={`h-full rounded-full ${pm.color}`} style={{ width: `${pm.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ORDERS */}
          {section === 'orders' && (
            <div className="space-y-4">
              {/* Status summary pills */}
              <div className="flex flex-wrap gap-2">
                {(['ALL', 'PENDING', 'CONFIRMED', 'SHIPPING', 'COMPLETED', 'CANCELLED'] as const).map((st) => {
                  const count = st === 'ALL' ? orders.length : orders.filter((o) => o.status === st).length;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setOrderFilter(st)}
                      className={`min-h-[38px] cursor-pointer rounded-full border px-3.5 text-xs font-semibold transition ${
                        orderFilter === st
                          ? 'border-[#2E2620] bg-[#2E2620] text-white'
                          : 'border-[#E7E0D6] bg-white text-[#2E2620] hover:border-[#B5562F]'
                      }`}
                    >
                      {st === 'ALL' ? 'Tất cả' : ORDER_STATUS_LABELS[st]} ({count})
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-[#E7E0D6] bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-[#2E2620]">Danh sách đơn hàng (mẫu)</h2>
                    <p className="text-xs text-[#665B52]">Bấm Chi tiết để xem timeline xử lý &amp; ghi chú nội bộ.</p>
                  </div>
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Tìm mã đơn, tên khách, SĐT..."
                    className="min-h-[40px] w-full max-w-xs rounded-lg border border-[#D8CFC3] px-3 text-xs focus:border-[#B5562F] focus:outline-none"
                  />
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E7E0D6] text-xs uppercase text-[#665B52]">
                        <th className="py-2 pr-4">Mã đơn</th>
                        <th className="py-2 pr-4">Khách hàng</th>
                        <th className="py-2 pr-4">Thanh toán</th>
                        <th className="py-2 pr-4">Tổng tiền</th>
                        <th className="py-2 pr-4">Trạng thái</th>
                        <th className="py-2">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((order) => (
                        <tr key={order.code} className="border-b border-[#F2ECE3] hover:bg-[#FAF7F2]">
                          <td className="py-2.5 pr-4 font-mono text-xs font-semibold">{order.code}</td>
                          <td className="py-2.5 pr-4">
                            <p className="font-medium">{order.customer}</p>
                            <p className="text-[11px] text-[#665B52]">{order.phone}</p>
                          </td>
                          <td className="py-2.5 pr-4 text-xs text-[#665B52]">{order.payment}</td>
                          <td className="py-2.5 pr-4 font-semibold tabular-nums">{formatVnd(order.total)}</td>
                          <td className="py-2.5 pr-4">
                            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${ORDER_STATUS_STYLE[order.status]}`}>
                              {ORDER_STATUS_LABELS[order.status]}
                            </span>
                          </td>
                          <td className="py-2.5">
                            <button
                              type="button"
                              onClick={() => openOrderDrawer(order)}
                              className="min-h-0 cursor-pointer rounded-md border border-[#D8CFC3] px-2.5 py-1 text-xs font-medium hover:border-[#B5562F] hover:text-[#B5562F]"
                            >
                              Chi tiết
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* USERS */}
          {section === 'users' && <UserManagementPanel currentUser={currentUser} />}

          {/* PRODUCTS & INVENTORY */}
          {section === 'products' && (
            <div className="space-y-4">
              {/* Inventory KPIs */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-[#E7E0D6] bg-white p-4 shadow-sm">
                  <p className="text-xs text-[#665B52]">Tổng tồn khả dụng</p>
                  <p className="mt-1 text-xl font-bold tabular-nums">{totalInventoryUnits} sản phẩm</p>
                </div>
                <div className="rounded-xl border border-[#E7E0D6] bg-white p-4 shadow-sm">
                  <p className="text-xs text-[#665B52]">Giá trị tồn kho ước tính</p>
                  <p className="mt-1 text-xl font-bold tabular-nums text-[#B5562F]">{formatVnd(totalInventoryValue)}</p>
                </div>
                <div className="rounded-xl border border-[#E7E0D6] bg-white p-4 shadow-sm">
                  <p className="text-xs text-[#665B52]">Tỷ lệ phủ mô hình 3D</p>
                  <p className="mt-1 text-xl font-bold tabular-nums text-[#6B7559]">
                    {model3dProducts.length}/{apiProducts.length} ({coveragePct}%)
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#E7E0D6] bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-[#2E2620]">Sản phẩm &amp; Tồn kho</h2>
                    <p className="mt-0.5 text-xs text-[#665B52]">
                      Đồng bộ MySQL · Hiển thị `Tồn / Giữ / Khả dụng`.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="min-h-[40px] cursor-pointer rounded-lg border border-[#D8CFC3] px-3.5 text-xs font-semibold text-[#2E2620] hover:border-[#2E2620]"
                    >
                      ↓ Xuất CSV
                    </button>
                    <button
                      type="button"
                      onClick={openCreateModal}
                      className="min-h-[40px] cursor-pointer rounded-lg bg-[#B5562F] px-3.5 text-xs font-semibold text-white hover:bg-[#984523]"
                    >
                      + Thêm sản phẩm
                    </button>
                  </div>
                </div>

                {/* Filters row */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {([
                      ['all', `Tất cả (${apiProducts.length})`],
                      ['has3d', `Có 3D (${model3dProducts.length})`],
                      ['low', `Sắp hết (${lowProducts.length})`],
                      ['out', `Hết hàng (${outProducts.length})`],
                    ] as const).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setProductTab(key)}
                        className={`min-h-[34px] cursor-pointer rounded-full border px-3 text-xs font-semibold transition ${
                          productTab === key
                            ? 'border-[#2E2620] bg-[#2E2620] text-white'
                            : 'border-[#E7E0D6] bg-[#FAF7F2] text-[#2E2620] hover:border-[#B5562F]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <input
                      type="search"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Tìm tên, SKU, chất liệu..."
                      className="min-h-[36px] rounded-lg border border-[#D8CFC3] px-3 text-xs focus:border-[#B5562F] focus:outline-none"
                    />
                    <select
                      value={productCatFilter}
                      onChange={(e) => setProductCatFilter(e.target.value)}
                      className="min-h-[36px] rounded-lg border border-[#D8CFC3] px-2.5 text-xs"
                    >
                      <option value="ALL">Mọi danh mục</option>
                      {categories.map((c) => (
                        <option key={c.id} value={String(c.id)}>{c.name}</option>
                      ))}
                    </select>
                    <select
                      value={productSort}
                      onChange={(e) => setProductSort(e.target.value as ProductSort)}
                      className="min-h-[36px] rounded-lg border border-[#D8CFC3] px-2.5 text-xs"
                    >
                      <option value="id_asc">Mặc định</option>
                      <option value="stock_asc">Tồn kho ít nhất</option>
                      <option value="price_asc">Giá tăng dần</option>
                      <option value="price_desc">Giá giảm dần</option>
                    </select>
                  </div>
                </div>

                {stockStatus && (
                  <div
                    className={`mt-4 rounded-lg px-3 py-2 text-xs font-medium ${
                      stockStatus.startsWith('Lỗi:')
                        ? 'bg-[#A63232]/10 text-[#A63232]'
                        : 'bg-[#6B7559]/15 text-[#2E2620]'
                    }`}
                  >
                    {stockStatus}
                  </div>
                )}

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E7E0D6] text-xs uppercase text-[#665B52]">
                        <th className="py-2 pr-4">Sản phẩm / SKU</th>
                        <th className="py-2 pr-4">Danh mục</th>
                        <th className="py-2 pr-4">Kích thước</th>
                        <th className="py-2 pr-4">3D</th>
                        <th className="py-2 pr-4">Giá bán</th>
                        <th className="py-2 pr-4">Tồn / Giữ / Khả dụng</th>
                        <th className="py-2">Sửa</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleProducts.map((p) => {
                        const low = p.availableQuantity <= settings.lowStockThreshold;
                        return (
                          <tr key={p.id} className="border-b border-[#F2ECE3]">
                            <td className="py-2.5 pr-4">
                              <div className="flex items-center gap-2.5">
                                {p.imageUrl && (
                                  <img src={p.imageUrl} alt={p.name} loading="lazy" className="h-9 w-9 rounded-md object-cover" />
                                )}
                                <div>
                                  <p className="font-medium">{p.name}</p>
                                  <p className="font-mono text-[10px] text-[#665B52]">{p.sku}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-2.5 pr-4 text-xs text-[#665B52]">{p.categoryName}</td>
                            <td className="py-2.5 pr-4 text-xs text-[#665B52]">
                              {p.widthCm ?? '-'} × {p.depthCm ?? '-'} × {p.heightCm ?? '-'} cm
                            </td>
                            <td className="py-2.5 pr-4">
                              {p.hasModel3d ? (
                                <button
                                  type="button"
                                  onClick={() => setPreview3dProduct(p)}
                                  className="min-h-0 cursor-pointer rounded-full bg-[#6B7559]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#6B7559] hover:bg-[#6B7559] hover:text-white"
                                >
                                  Xem 3D
                                </button>
                              ) : (
                                <span className="text-xs text-[#9C9084]">—</span>
                              )}
                            </td>
                            <td className="py-2.5 pr-4 font-semibold tabular-nums">{formatVnd(Number(p.price))}</td>
                            <td className="py-2.5 pr-4">
                              {p.defaultVariantId != null && (
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="number"
                                    min={0}
                                    value={stockDrafts[p.defaultVariantId] ?? ''}
                                    onChange={(e) =>
                                      setStockDrafts((prev) => ({
                                        ...prev,
                                        [p.defaultVariantId!]: e.target.value,
                                      }))
                                    }
                                    className={`w-14 rounded border px-1.5 py-1 text-xs ${
                                      low ? 'border-[#A63232]/50 bg-red-50/40' : 'border-[#D8CFC3]'
                                    }`}
                                  />
                                  <span className="text-[11px] text-[#665B52]">
                                    / {p.quantityReserved} / <strong className={low ? 'text-[#A63232]' : 'text-[#6B7559]'}>{p.availableQuantity}</strong>
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleSaveStock(p)}
                                    className="min-h-0 cursor-pointer rounded bg-[#6B7559] px-2 py-1 text-xs font-semibold text-white hover:bg-[#586148]"
                                  >
                                    Lưu
                                  </button>
                                </div>
                              )}
                            </td>
                            <td className="py-2.5">
                              <button
                                type="button"
                                onClick={() => openEditModal(p)}
                                className="min-h-0 cursor-pointer rounded border border-[#D8CFC3] px-2.5 py-1 text-xs font-medium hover:border-[#B5562F] hover:text-[#B5562F]"
                              >
                                Sửa
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 3D MODELS MANAGEMENT */}
          {section === 'models3d' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#E7E0D6] bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-semibold text-[#2E2620]">Quản lý mô hình 3D (`model_assets`)</h2>
                    <p className="text-xs text-[#665B52]">
                      {model3dProducts.length} / {apiProducts.length} sản phẩm đã có mô hình 3D ({coveragePct}%).
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setModel3dFilter('has')}
                      className={`min-h-[36px] cursor-pointer rounded-full border px-3.5 text-xs font-semibold ${
                        model3dFilter === 'has' ? 'border-[#6B7559] bg-[#6B7559] text-white' : 'border-[#E7E0D6] bg-[#FAF7F2]'
                      }`}
                    >
                      Đã có 3D ({model3dProducts.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setModel3dFilter('missing')}
                      className={`min-h-[36px] cursor-pointer rounded-full border px-3.5 text-xs font-semibold ${
                        model3dFilter === 'missing' ? 'border-[#2E2620] bg-[#2E2620] text-white' : 'border-[#E7E0D6] bg-[#FAF7F2]'
                      }`}
                    >
                      Chưa có 3D ({missing3dProducts.length})
                    </button>
                  </div>
                </div>
                <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#FAF7F2]">
                  <div className="h-full rounded-full bg-[#6B7559] transition-all" style={{ width: `${coveragePct}%` }} />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(model3dFilter === 'has' ? model3dProducts : missing3dProducts).map((p) => (
                  <div key={p.id} className="overflow-hidden rounded-xl border border-[#E7E0D6] bg-white shadow-sm">
                    <div className="flex h-36 items-center justify-center bg-[#EFE8DD]">
                      {p.imageUrl && <img src={p.imageUrl} alt={p.name} loading="lazy" className="h-full w-full object-cover" />}
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            p.hasModel3d ? 'bg-[#6B7559]/15 text-[#6B7559]' : 'bg-[#FAF7F2] text-[#665B52]'
                          }`}
                        >
                          {p.hasModel3d ? `GLB · ${p.modelLicense || 'CC0'}` : 'Chưa gắn GLB'}
                        </span>
                        <span className="font-mono text-[11px] text-[#665B52]">ID #{p.id}</span>
                      </div>
                      <h3 className="mt-2 text-sm font-semibold text-[#2E2620]">{p.name}</h3>
                      <p className="mt-0.5 text-[11px] text-[#665B52]">
                        {p.widthCm ?? '-'} × {p.depthCm ?? '-'} × {p.heightCm ?? '-'} cm
                      </p>
                      {p.hasModel3d && (
                        <>
                          <p className="mt-1 truncate font-mono text-[10px] text-[#665B52]">{p.modelUrl}</p>
                          <button
                            type="button"
                            onClick={() => setPreview3dProduct(p)}
                            className="mt-3 min-h-[38px] w-full cursor-pointer rounded-lg bg-[#B5562F] text-xs font-semibold text-white hover:bg-[#984523]"
                          >
                            Xem trước 3D 360°
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BLUEPRINTS */}
          {section === 'blueprints' && (
            <div className="rounded-xl border border-[#E7E0D6] bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-[#2E2620]">Bản thiết kế phòng 3D</h2>
              <p className="mt-1 text-sm text-[#665B52]">
                Hiện có phòng mẫu <strong>Phong khach mau POC</strong> (6m × 5m × 2.8m) đã nối trực tiếp MySQL.
              </p>
              <button
                type="button"
                onClick={onOpenRoom3D}
                className="mt-4 min-h-[42px] cursor-pointer rounded-lg bg-[#B5562F] px-5 text-sm font-semibold text-white hover:bg-[#984523]"
              >
                Mở trình chỉnh sửa Phòng 3D
              </button>
            </div>
          )}

          {/* SETTINGS (3 grouped cards + reset) */}
          {section === 'settings' && (
            <form onSubmit={handleSaveSettings} className="max-w-3xl space-y-5">
              <div className="rounded-xl border border-[#E7E0D6] bg-white p-6 shadow-sm">
                <h3 className="text-sm font-semibold text-[#2E2620]">1. Thông tin thương hiệu</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#665B52]">Tên cửa hàng</label>
                    <input type="text" value={settings.storeName} onChange={(e) => setSettings({ ...settings, storeName: e.target.value })} className="mt-1 min-h-[42px] w-full rounded-lg border border-[#D8CFC3] px-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#665B52]">Hotline</label>
                    <input type="text" value={settings.hotline} onChange={(e) => setSettings({ ...settings, hotline: e.target.value })} className="mt-1 min-h-[42px] w-full rounded-lg border border-[#D8CFC3] px-3 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#665B52]">Địa chỉ showroom</label>
                    <input type="text" value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value })} className="mt-1 min-h-[42px] w-full rounded-lg border border-[#D8CFC3] px-3 text-sm" />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E7E0D6] bg-white p-6 shadow-sm">
                <h3 className="text-sm font-semibold text-[#2E2620]">2. Vận chuyển &amp; Thanh toán</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#665B52]">Phí giao hàng mặc định (₫)</label>
                    <input type="number" min={0} value={settings.defaultShippingFee} onChange={(e) => setSettings({ ...settings, defaultShippingFee: Number(e.target.value) })} className="mt-1 min-h-[42px] w-full rounded-lg border border-[#D8CFC3] px-3 text-sm" />
                  </div>
                  <div className="flex flex-col justify-center gap-2 text-xs">
                    {[
                      ['enableCod', 'Thanh toán khi nhận hàng (COD)'],
                      ['enableVietQr', 'Chuyển khoản QR (VietQR)'],
                      ['enableWallet', 'Ví điện tử (MoMo / ZaloPay)'],
                      ['enableCard', 'Thẻ tín dụng / Ghi nợ'],
                    ].map(([key, label]) => (
                      <label key={key} className="flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={Boolean(settings[key as keyof StoreSettings])}
                          onChange={(e) => setSettings({ ...settings, [key]: e.target.checked })}
                          className="h-4 w-4 accent-[#6B7559]"
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E7E0D6] bg-white p-6 shadow-sm">
                <h3 className="text-sm font-semibold text-[#2E2620]">3. Cảnh báo kho</h3>
                <div className="mt-3 max-w-xs">
                  <label className="block text-xs font-semibold text-[#665B52]">Ngưỡng báo sắp hết hàng</label>
                  <input type="number" min={1} value={settings.lowStockThreshold} onChange={(e) => setSettings({ ...settings, lowStockThreshold: Number(e.target.value) })} className="mt-1 min-h-[42px] w-full rounded-lg border border-[#D8CFC3] px-3 text-sm" />
                </div>
              </div>

              {settingsMsg && <p className="text-xs font-semibold text-[#6B7559]">{settingsMsg}</p>}
              <div className="flex gap-2">
                <button type="submit" className="min-h-[42px] cursor-pointer rounded-lg bg-[#B5562F] px-5 text-sm font-semibold text-white hover:bg-[#984523]">
                  Lưu cài đặt
                </button>
                <button type="button" onClick={handleResetSettings} className="min-h-[42px] cursor-pointer rounded-lg border border-[#D8CFC3] px-4 text-sm font-semibold text-[#2E2620] hover:bg-white">
                  Khôi phục mặc định
                </button>
              </div>
            </form>
          )}
        </main>
      </div>

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form onSubmit={handleSubmitProduct} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[#2E2620]">
                {editingProduct ? 'Sửa sản phẩm' : 'Thêm sản phẩm mới'}
              </h3>
              <button type="button" onClick={() => setProductModalOpen(false)} className="cursor-pointer text-xl text-[#665B52]">×</button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-[#2E2620]">Tên sản phẩm</label>
                <input required value={formName} onChange={(e) => setFormName(e.target.value)} className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8CFC3] px-3" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#2E2620]">Danh mục</label>
                  <select value={formCatId} onChange={(e) => setFormCatId(Number(e.target.value))} className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8CFC3] px-2.5">
                    {categories.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2E2620]">Giá bán (₫)</label>
                  <input required type="number" min={0} value={formPrice} onChange={(e) => setFormPrice(e.target.value)} className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8CFC3] px-3" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="block text-xs font-semibold text-[#2E2620]">Rộng (cm)</label><input type="number" value={formW} onChange={(e) => setFormW(e.target.value)} className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8CFC3] px-3" /></div>
                <div><label className="block text-xs font-semibold text-[#2E2620]">Sâu (cm)</label><input type="number" value={formD} onChange={(e) => setFormD(e.target.value)} className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8CFC3] px-3" /></div>
                <div><label className="block text-xs font-semibold text-[#2E2620]">Cao (cm)</label><input type="number" value={formH} onChange={(e) => setFormH(e.target.value)} className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8CFC3] px-3" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold text-[#2E2620]">Chất liệu</label><input value={formMaterial} onChange={(e) => setFormMaterial(e.target.value)} className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8CFC3] px-3" /></div>
                {!editingProduct && (
                  <div><label className="block text-xs font-semibold text-[#2E2620]">Tồn kho ban đầu</label><input type="number" min={0} value={formStock} onChange={(e) => setFormStock(e.target.value)} className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8CFC3] px-3" /></div>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2E2620]">URL ảnh sản phẩm</label>
                <input value={formImage} onChange={(e) => setFormImage(e.target.value)} placeholder="https://..." className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8CFC3] px-3" />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setProductModalOpen(false)} className="min-h-[40px] cursor-pointer rounded-lg border border-[#D8CFC3] px-4 text-xs font-semibold">Hủy</button>
              <button type="submit" disabled={formSaving} className="min-h-[40px] cursor-pointer rounded-lg bg-[#B5562F] px-5 text-xs font-semibold text-white hover:bg-[#984523] disabled:opacity-50">
                {formSaving ? 'Đang lưu...' : editingProduct ? 'Lưu thay đổi' : 'Tạo sản phẩm'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Order Detail Drawer with Timeline & Internal Note */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/35">
          <div className="flex h-full w-full max-w-md flex-col bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E7E0D6] pb-3">
              <div>
                <h3 className="font-mono text-base font-bold text-[#2E2620]">{selectedOrder.code}</h3>
                <p className="text-xs text-[#665B52]">{selectedOrder.date} · {selectedOrder.payment}</p>
              </div>
              <button type="button" onClick={() => setSelectedOrder(null)} className="cursor-pointer text-xl text-[#665B52]">×</button>
            </div>

            <div className="mt-4 flex-1 space-y-5 overflow-auto text-sm">
              {/* Timeline */}
              {selectedOrder.status !== 'CANCELLED' && (
                <div className="flex items-center justify-between rounded-lg bg-[#FAF7F2] px-3 py-3 text-[10px] font-semibold">
                  {ORDER_FLOW.map((step, idx) => {
                    const currentIdx = ORDER_FLOW.indexOf(selectedOrder.status);
                    const done = idx <= currentIdx;
                    return (
                      <div key={step} className="flex flex-1 flex-col items-center gap-1 text-center">
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full ${
                            done ? 'bg-[#6B7559] text-white' : 'bg-[#E7E0D6] text-[#665B52]'
                          }`}
                        >
                          {done ? '✓' : idx + 1}
                        </span>
                        <span className={done ? 'text-[#2E2620]' : 'text-[#8A7F75]'}>
                          {ORDER_STATUS_LABELS[step]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              <div>
                <p className="text-xs font-semibold uppercase text-[#665B52]">Người nhận</p>
                <p className="mt-1 font-semibold">{selectedOrder.customer}</p>
                <p className="text-xs text-[#665B52]">{selectedOrder.phone}</p>
                <p className="text-xs text-[#665B52]">{selectedOrder.address}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-[#665B52]">Sản phẩm</p>
                <div className="mt-2 space-y-2">
                  {selectedOrder.items.map((it) => (
                    <div key={it.name} className="flex justify-between rounded-lg bg-[#FAF7F2] p-2.5 text-xs">
                      <span>{it.name} × {it.qty}</span>
                      <span className="font-semibold">{formatVnd(it.price * it.qty)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#665B52]">Đổi trạng thái đơn</label>
                <select
                  value={selectedOrder.status}
                  onChange={(e) => handleChangeOrderStatus(selectedOrder.code, e.target.value as OrderStatus)}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#D8CFC3] px-3 text-sm"
                >
                  {(['PENDING', 'CONFIRMED', 'SHIPPING', 'COMPLETED', 'CANCELLED'] as const).map((s) => (
                    <option key={s} value={s}>{ORDER_STATUS_LABELS[s]} ({s})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#665B52]">Ghi chú nội bộ</label>
                <textarea
                  rows={2}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D8CFC3] p-2.5 text-xs"
                  placeholder="Ghi chú giao hàng hoặc lưu ý cho đơn..."
                />
                <button
                  type="button"
                  onClick={handleSaveOrderNote}
                  className="mt-1.5 min-h-[34px] cursor-pointer rounded-md bg-[#2E2620] px-3 text-xs font-semibold text-white"
                >
                  Lưu ghi chú
                </button>
              </div>
            </div>

            <div className="flex justify-between border-t border-[#E7E0D6] pt-4 text-base font-bold">
              <span>Tổng cộng</span>
              <span className="text-[#B5562F]">{formatVnd(selectedOrder.total)}</span>
            </div>
          </div>
        </div>
      )}

      {/* 3D Model Preview Modal */}
      {preview3dProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex h-[520px] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E7E0D6] px-5 py-3">
              <div>
                <h3 className="text-base font-semibold text-[#2E2620]">{preview3dProduct.name}</h3>
                <p className="font-mono text-[11px] text-[#665B52]">
                  {preview3dProduct.modelUrl} · {preview3dProduct.modelLicense || 'CC0'}
                </p>
              </div>
              <button type="button" onClick={() => setPreview3dProduct(null)} className="cursor-pointer text-xl text-[#665B52]">×</button>
            </div>
            <div className="flex-1 p-4">
              <FurnitureModel3D
                productId={preview3dProduct.id}
                colorHex={preview3dProduct.colorHex || '#C29B72'}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
