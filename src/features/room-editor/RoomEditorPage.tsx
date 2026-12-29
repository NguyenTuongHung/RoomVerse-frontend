import { useEffect, useState } from 'react';
import { getBlueprint, updateBlueprintItem } from './blueprintApi';
import { RoomScene } from './RoomScene';
import type { RoomBlueprint } from './types';

const DEFAULT_BLUEPRINT_ID = 1;

const FALLBACK_BLUEPRINT: RoomBlueprint = {
  id: DEFAULT_BLUEPRINT_ID,
  name: 'Phòng khách mẫu POC (Offline)',
  roomWidthM: 6,
  roomDepthM: 5,
  roomHeightM: 2.8,
  floorColorHex: '#D8C3A5',
  wallColorHex: '#F4F1EA',
  isPublic: true,
  items: [
    {
      id: 1,
      productVariantId: 1,
      positionX: 0,
      positionY: 0,
      positionZ: 0,
      rotationY: 0,
      scaleX: 1,
      scaleY: 1,
      scaleZ: 1,
      isLocked: false,
    },
  ],
};

export function RoomEditorPage() {
  const [blueprint, setBlueprint] = useState<RoomBlueprint>(FALLBACK_BLUEPRINT);
  const [chairPos, setChairPos] = useState<[number, number, number]>([0, 0, 0]);
  const [chairRotationY, setChairRotationY] = useState<number>(0);
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const activeItem = blueprint.items[0];

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    getBlueprint(DEFAULT_BLUEPRINT_ID)
      .then((data) => {
        if (cancelled) return;
        setBlueprint(data);
        setIsOffline(false);
        const item = data.items[0];
        if (item) {
          setChairPos([Number(item.positionX), Number(item.positionY), Number(item.positionZ)]);
          setChairRotationY(Number(item.rotationY));
        }
        setStatusMessage('Đã tải dữ liệu từ Backend');
      })
      .catch(() => {
        if (cancelled) return;
        setIsOffline(true);
        setStatusMessage('Backend chưa chạy — đang dùng dữ liệu mẫu cục bộ');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleRotate = () => {
    setChairRotationY((prev) => Number(((prev + Math.PI / 4) % (Math.PI * 2)).toFixed(4)));
  };

  const handleReset = () => {
    setChairPos([0, 0, 0]);
    setChairRotationY(0);
    setStatusMessage('Đã đưa ghế về vị trí gốc (chưa lưu)');
  };

  const handleSave = async () => {
    if (!activeItem) return;
    setIsSaving(true);
    setStatusMessage('Đang lưu vị trí...');
    try {
      const updated = await updateBlueprintItem(blueprint.id, activeItem.id, {
        positionX: chairPos[0],
        positionY: chairPos[1],
        positionZ: chairPos[2],
        rotationY: chairRotationY,
        scaleX: activeItem.scaleX,
        scaleY: activeItem.scaleY,
        scaleZ: activeItem.scaleZ,
      });
      setBlueprint((prev) => ({
        ...prev,
        items: prev.items.map((item) => (item.id === updated.id ? updated : item)),
      }));
      setIsOffline(false);
      setStatusMessage('Đã lưu vào MySQL thành công');
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Lỗi không xác định';
      setStatusMessage(`Lưu thất bại: ${detail}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex h-screen w-screen flex-col bg-slate-100 text-slate-900">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3 shadow-sm">
        <div>
          <h1 className="text-lg font-semibold">
            {blueprint.name}
            {isLoading && <span className="ml-2 text-xs font-normal text-slate-400">Đang tải...</span>}
          </h1>
          <p className="text-xs text-slate-500">
            Phòng {blueprint.roomWidthM}m × {blueprint.roomDepthM}m × {blueprint.roomHeightM}m — Giữ chuột lên ghế để kéo trên sàn, kéo nền trống để xoay camera
          </p>
          {statusMessage && (
            <p className={`mt-0.5 text-xs font-medium ${isOffline ? 'text-amber-600' : 'text-emerald-600'}`}>
              {statusMessage}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="rounded-md bg-slate-100 px-3 py-1.5 font-mono text-xs text-slate-700">
            X: {chairPos[0].toFixed(2)}m | Z: {chairPos[2].toFixed(2)}m | Góc: {Math.round((chairRotationY * 180) / Math.PI)}°
          </div>
          <button
            type="button"
            onClick={handleRotate}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
          >
            Xoay 45°
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
          >
            Đặt lại
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving || !activeItem}
            className="rounded-md bg-slate-900 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? 'Đang lưu...' : 'Lưu vị trí'}
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-hidden">
        <RoomScene
          roomWidth={blueprint.roomWidthM}
          roomDepth={blueprint.roomDepthM}
          roomHeight={blueprint.roomHeightM}
          floorColor={blueprint.floorColorHex}
          wallColor={blueprint.wallColorHex}
          chairPosition={chairPos}
          chairRotationY={chairRotationY}
          onChairPositionChange={setChairPos}
        />
      </main>
    </div>
  );
}
