import { useEffect, useState, type FormEvent } from 'react';
import { updateMe } from '../auth/authApi';
import type { UserProfile } from '../auth/types';
import { getBlueprint } from '../room-editor/blueprintApi';
import type { RoomBlueprint } from '../room-editor/types';
import { formatVnd, STOREFRONT_PRODUCTS, type StorefrontProduct } from '../storefront/HomePage';

export type AccountSection = 'profile' | 'orders' | 'wishlist' | 'blueprints' | 'notifications';

export interface CustomerOrder {
  code: string;
  date: string;
  payment: string;
  status: 'PENDING' | 'CONFIRMED' | 'SHIPPING' | 'COMPLETED' | 'CANCELLED';
  total: number;
  items: { productId: number; name: string; quantity: number; price: number }[];
}

export interface CustomerNotification {
  id: number;
  title: string;
  detail: string;
  time: string;
  read: boolean;
}

const ORDER_STATUS_LABEL: Record<CustomerOrder['status'], string> = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  SHIPPING: 'Đang giao',
  COMPLETED: 'Hoàn tất',
  CANCELLED: 'Đã hủy',
};

const ORDER_STATUS_STYLE: Record<CustomerOrder['status'], string> = {
  PENDING: 'bg-amber-100 text-amber-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  SHIPPING: 'bg-indigo-100 text-indigo-800',
  COMPLETED: 'bg-[#6B7559]/15 text-[#6B7559]',
  CANCELLED: 'bg-[#A63232]/10 text-[#A63232]',
};

const ORDER_STEPS: CustomerOrder['status'][] = ['PENDING', 'CONFIRMED', 'SHIPPING', 'COMPLETED'];

const ACCOUNT_EXTRA_KEY = 'thanh_noi_that_profile_extra';

interface UserAccountPageProps {
  user: UserProfile;
  initialSection: AccountSection;
  orders: CustomerOrder[];
  wishlistIds: number[];
  notifications: CustomerNotification[];
  onMarkAllRead: () => void;
  onUserUpdated: (user: UserProfile) => void;
  onToggleWishlist: (productId: number) => void;
  onAddToCart: (product: StorefrontProduct) => void;
  onOpenRoom3D: () => void;
  onLogout: () => void;
}

export function UserAccountPage({
  user,
  initialSection,
  orders,
  wishlistIds,
  notifications,
  onMarkAllRead,
  onUserUpdated,
  onToggleWishlist,
  onAddToCart,
  onOpenRoom3D,
  onLogout,
}: UserAccountPageProps) {
  const [section, setSection] = useState<AccountSection>(initialSection);
  const [orderFilter, setOrderFilter] = useState<'ALL' | CustomerOrder['status']>('ALL');
  const [blueprint, setBlueprint] = useState<RoomBlueprint | null>(null);

  // Profile fields
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Password form (UI demo)
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passMsg, setPassMsg] = useState<string | null>(null);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    setFullName(user.fullName);
    try {
      const saved = localStorage.getItem(`${ACCOUNT_EXTRA_KEY}_${user.id}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        setPhone(parsed.phone || '');
        setAddress(parsed.address || '');
      }
    } catch {
      // ignore
    }
  }, [user.id, user.fullName]);

  useEffect(() => {
    if (section === 'blueprints') {
      getBlueprint(1)
        .then((data) => setBlueprint(data))
        .catch(() => setBlueprint(null));
    }
  }, [section]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const updated = await updateMe(fullName);
      onUserUpdated(updated);
      localStorage.setItem(`${ACCOUNT_EXTRA_KEY}_${user.id}`, JSON.stringify({ phone, address }));
      setProfileMsg('Đã lưu hồ sơ thành công.');
    } catch (err) {
      setProfileMsg(err instanceof Error ? `Lỗi: ${err.message}` : 'Không thể lưu hồ sơ.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = (e: FormEvent) => {
    e.preventDefault();
    if (newPass.length < 6) {
      setPassMsg('Lỗi: Mật khẩu mới phải có ít nhất 6 ký tự.');
      return;
    }
    if (newPass !== confirmPass) {
      setPassMsg('Lỗi: Mật khẩu xác nhận không khớp.');
      return;
    }
    setOldPass('');
    setNewPass('');
    setConfirmPass('');
    setPassMsg('Yêu cầu đổi mật khẩu đã được ghi nhận (giao diện mẫu).');
  };

  const handleReorder = (order: CustomerOrder) => {
    order.items.forEach((it) => {
      const found = STOREFRONT_PRODUCTS.find((p) => p.id === it.productId);
      if (found) onAddToCart(found);
    });
  };

  const wishlistProducts = STOREFRONT_PRODUCTS.filter((p) => wishlistIds.includes(p.id));
  const filteredOrders =
    orderFilter === 'ALL' ? orders : orders.filter((o) => o.status === orderFilter);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const initials = (user.fullName || user.email)
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((s) => s[0]?.toUpperCase())
    .join('');

  const menu: { key: AccountSection; label: string; count?: number }[] = [
    { key: 'profile', label: 'Hồ sơ cá nhân' },
    { key: 'orders', label: 'Lịch sử đơn hàng', count: orders.length },
    { key: 'wishlist', label: 'Sản phẩm yêu thích', count: wishlistProducts.length },
    { key: 'blueprints', label: 'Phòng 3D đã lưu', count: 1 },
    { key: 'notifications', label: 'Thông báo', count: unreadCount || undefined },
  ];

  return (
    <div className="min-h-full bg-[#FAF7F2] px-4 py-8 text-[#2E2620] sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-[260px_1fr]">
        {/* Left Sidebar */}
        <aside className="h-fit rounded-2xl border border-[#E7E0D6] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3 border-b border-[#F2ECE3] pb-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#2E2620] text-sm font-bold text-[#FAF7F2]">
              {initials || 'U'}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#2E2620]">{user.fullName}</p>
              <p className="truncate text-xs text-[#665B52]">{user.email}</p>
              <span className="mt-1 inline-block rounded-full bg-[#6B7559]/15 px-2 py-0.5 text-[10px] font-semibold text-[#6B7559]">
                {user.role}
              </span>
            </div>
          </div>

          <nav className="mt-4 space-y-1">
            {menu.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setSection(item.key)}
                className={`flex min-h-[42px] w-full cursor-pointer items-center justify-between rounded-lg px-3 text-left text-sm font-medium transition ${
                  section === item.key
                    ? 'bg-[#B5562F] text-white'
                    : 'text-[#2E2620] hover:bg-[#FAF7F2]'
                }`}
              >
                <span>{item.label}</span>
                {typeof item.count === 'number' && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      section === item.key ? 'bg-white/20 text-white' : 'bg-[#FAF7F2] text-[#665B52]'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={onLogout}
            className="mt-5 min-h-[40px] w-full cursor-pointer rounded-lg border border-[#E7E0D6] text-xs font-semibold text-[#A63232] hover:bg-red-50"
          >
            Đăng xuất
          </button>
        </aside>

        {/* Right Content */}
        <section className="space-y-5">
          {/* PROFILE */}
          {section === 'profile' && (
            <>
              <div className="rounded-2xl border border-[#E7E0D6] bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-[#2E2620]">Hồ sơ cá nhân</h2>
                <p className="mt-0.5 text-xs text-[#665B52]">
                  Cập nhật thông tin liên hệ và địa chỉ giao hàng mặc định.
                </p>

                <form onSubmit={handleSaveProfile} className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#2E2620]">Họ và tên</label>
                    <input
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="mt-1 min-h-[42px] w-full rounded-lg border border-[#D8CFC3] px-3 text-sm focus:border-[#B5562F] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2E2620]">Email (không đổi)</label>
                    <input
                      disabled
                      value={user.email}
                      className="mt-1 min-h-[42px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3 text-sm text-[#665B52]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2E2620]">Số điện thoại</label>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0901 234 567"
                      className="mt-1 min-h-[42px] w-full rounded-lg border border-[#D8CFC3] px-3 text-sm focus:border-[#B5562F] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2E2620]">Địa chỉ giao hàng mặc định</label>
                    <input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Số nhà, đường, quận/huyện, tỉnh/thành"
                      className="mt-1 min-h-[42px] w-full rounded-lg border border-[#D8CFC3] px-3 text-sm focus:border-[#B5562F] focus:outline-none"
                    />
                  </div>

                  {profileMsg && (
                    <p
                      className={`sm:col-span-2 text-xs font-semibold ${
                        profileMsg.startsWith('Lỗi:') ? 'text-[#A63232]' : 'text-[#6B7559]'
                      }`}
                    >
                      {profileMsg}
                    </p>
                  )}

                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="min-h-[42px] cursor-pointer rounded-lg bg-[#B5562F] px-5 text-sm font-semibold text-white hover:bg-[#984523] disabled:opacity-50"
                    >
                      {savingProfile ? 'Đang lưu...' : 'Lưu thông tin'}
                    </button>
                  </div>
                </form>
              </div>

              <div className="rounded-2xl border border-[#E7E0D6] bg-white p-6 shadow-sm">
                <h3 className="text-base font-semibold text-[#2E2620]">Đổi mật khẩu</h3>
                <form onSubmit={handleChangePassword} className="mt-4 grid gap-3 sm:grid-cols-3">
                  <input
                    type="password"
                    required
                    value={oldPass}
                    onChange={(e) => setOldPass(e.target.value)}
                    placeholder="Mật khẩu hiện tại"
                    className="min-h-[42px] rounded-lg border border-[#D8CFC3] px-3 text-sm"
                  />
                  <input
                    type="password"
                    required
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="Mật khẩu mới (≥ 6 ký tự)"
                    className="min-h-[42px] rounded-lg border border-[#D8CFC3] px-3 text-sm"
                  />
                  <input
                    type="password"
                    required
                    value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                    placeholder="Xác nhận mật khẩu mới"
                    className="min-h-[42px] rounded-lg border border-[#D8CFC3] px-3 text-sm"
                  />
                  {passMsg && (
                    <p
                      className={`sm:col-span-3 text-xs font-semibold ${
                        passMsg.startsWith('Lỗi:') ? 'text-[#A63232]' : 'text-[#6B7559]'
                      }`}
                    >
                      {passMsg}
                    </p>
                  )}
                  <div className="sm:col-span-3">
                    <button
                      type="submit"
                      className="min-h-[40px] cursor-pointer rounded-lg border border-[#2E2620] px-4 text-xs font-semibold text-[#2E2620] hover:bg-[#2E2620] hover:text-white"
                    >
                      Cập nhật mật khẩu
                    </button>
                  </div>
                </form>
              </div>
            </>
          )}

          {/* ORDERS */}
          {section === 'orders' && (
            <div className="rounded-2xl border border-[#E7E0D6] bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-[#2E2620]">Lịch sử đơn hàng</h2>
                <div className="flex flex-wrap gap-1.5">
                  {(['ALL', 'PENDING', 'SHIPPING', 'COMPLETED', 'CANCELLED'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setOrderFilter(st)}
                      className={`min-h-[34px] cursor-pointer rounded-full border px-3 text-xs font-semibold ${
                        orderFilter === st
                          ? 'border-[#2E2620] bg-[#2E2620] text-white'
                          : 'border-[#E7E0D6] bg-[#FAF7F2] text-[#2E2620]'
                      }`}
                    >
                      {st === 'ALL' ? 'Tất cả' : ORDER_STATUS_LABEL[st]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 space-y-4">
                {filteredOrders.length === 0 ? (
                  <p className="py-10 text-center text-sm text-[#665B52]">
                    Chưa có đơn hàng nào ở trạng thái này.
                  </p>
                ) : (
                  filteredOrders.map((order) => (
                    <div key={order.code} className="rounded-xl border border-[#E7E0D6] bg-[#FAF7F2] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono text-sm font-bold text-[#2E2620]">{order.code}</span>
                          <span className="ml-2 text-xs text-[#665B52]">{order.date} · {order.payment}</span>
                        </div>
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${ORDER_STATUS_STYLE[order.status]}`}>
                          {ORDER_STATUS_LABEL[order.status]}
                        </span>
                      </div>

                      {order.status !== 'CANCELLED' && (
                        <div className="mt-3 flex items-center gap-2 text-[10px] font-semibold">
                          {ORDER_STEPS.map((step, idx) => {
                            const done = idx <= ORDER_STEPS.indexOf(order.status);
                            return (
                              <div key={step} className="flex flex-1 flex-col items-center gap-1">
                                <div className={`h-1.5 w-full rounded-full ${done ? 'bg-[#6B7559]' : 'bg-[#E7E0D6]'}`} />
                                <span className={done ? 'text-[#2E2620]' : 'text-[#8A7F75]'}>
                                  {ORDER_STATUS_LABEL[step]}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <div className="mt-3 space-y-1 text-xs text-[#2E2620]">
                        {order.items.map((it) => (
                          <div key={it.name} className="flex justify-between">
                            <span>{it.name} × {it.quantity}</span>
                            <span className="font-semibold tabular-nums">{formatVnd(it.price * it.quantity)}</span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-[#E7E0D6] pt-3">
                        <p className="text-sm font-bold text-[#B5562F] tabular-nums">
                          Tổng: {formatVnd(order.total)}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleReorder(order)}
                          className="min-h-[36px] cursor-pointer rounded-lg border border-[#B5562F] px-3.5 text-xs font-semibold text-[#B5562F] hover:bg-[#B5562F] hover:text-white"
                        >
                          Mua lại
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* WISHLIST */}
          {section === 'wishlist' && (
            <div className="rounded-2xl border border-[#E7E0D6] bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-[#2E2620]">
                Sản phẩm yêu thích ({wishlistProducts.length})
              </h2>
              {wishlistProducts.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#665B52]">
                  Bạn chưa thả tim sản phẩm nào. Quay lại Trang chủ để lưu món yêu thích nhé!
                </p>
              ) : (
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {wishlistProducts.map((p) => (
                    <div key={p.id} className="overflow-hidden rounded-xl border border-[#E7E0D6] bg-[#FAF7F2]">
                      <img src={p.imageUrl} alt={p.name} className="h-36 w-full object-cover" />
                      <div className="p-3.5">
                        <p className="truncate text-sm font-semibold">{p.name}</p>
                        <p className="mt-0.5 text-sm font-bold text-[#B5562F]">{formatVnd(p.price)}</p>
                        <div className="mt-3 flex gap-2">
                          <button
                            type="button"
                            onClick={() => onAddToCart(p)}
                            className="min-h-[36px] flex-1 cursor-pointer rounded-lg bg-[#B5562F] text-xs font-semibold text-white"
                          >
                            Thêm vào giỏ
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleWishlist(p.id)}
                            className="min-h-[36px] cursor-pointer rounded-lg border border-[#D8CFC3] px-2.5 text-xs text-[#665B52]"
                          >
                            Bỏ
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* BLUEPRINTS */}
          {section === 'blueprints' && (
            <div className="rounded-2xl border border-[#E7E0D6] bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-[#2E2620]">Bản thiết kế phòng 3D đã lưu</h2>
              <div className="mt-4 rounded-xl border border-[#E7E0D6] bg-[#FAF7F2] p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-semibold text-[#2E2620]">
                      {blueprint?.name ?? 'Phong khach mau POC'}
                    </p>
                    <p className="mt-0.5 text-xs text-[#665B52]">
                      Kích thước: {blueprint?.roomWidthM ?? 6}m × {blueprint?.roomDepthM ?? 5}m × {blueprint?.roomHeightM ?? 2.8}m
                      {blueprint && ` · ${blueprint.items.length} vật phẩm`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenRoom3D}
                    className="min-h-[40px] cursor-pointer rounded-lg bg-[#6B7559] px-4 text-xs font-semibold text-white hover:bg-[#586148]"
                  >
                    Mở chỉnh sửa 3D →
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* NOTIFICATIONS */}
          {section === 'notifications' && (
            <div className="rounded-2xl border border-[#E7E0D6] bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-[#2E2620]">Thông báo</h2>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="min-h-0 cursor-pointer text-xs font-semibold text-[#B5562F] hover:underline"
                  >
                    Đánh dấu đã đọc tất cả
                  </button>
                )}
              </div>
              <div className="mt-4 space-y-2.5">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-xl border p-4 text-xs ${
                      n.read ? 'border-[#E7E0D6] bg-white' : 'border-[#6B7559]/40 bg-[#6B7559]/5'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-[#2E2620]">{n.title}</p>
                      <span className="text-[#665B52]">{n.time}</span>
                    </div>
                    <p className="mt-1 text-[#665B52]">{n.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
