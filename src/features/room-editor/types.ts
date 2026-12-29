export interface BlueprintItem {
  id: number;
  productVariantId: number;
  positionX: number;
  positionY: number;
  positionZ: number;
  rotationY: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  isLocked: boolean;
}

export interface RoomBlueprint {
  id: number;
  name: string;
  roomWidthM: number;
  roomDepthM: number;
  roomHeightM: number;
  floorColorHex: string;
  wallColorHex: string;
  isPublic: boolean;
  items: BlueprintItem[];
}

export interface UpdateBlueprintItemPayload {
  positionX: number;
  positionY: number;
  positionZ: number;
  rotationY: number;
  scaleX?: number;
  scaleY?: number;
  scaleZ?: number;
}
