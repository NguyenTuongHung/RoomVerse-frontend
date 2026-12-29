import { apiRequest } from '../../lib/api-client';
import type {
  BlueprintItem,
  RoomBlueprint,
  UpdateBlueprintItemPayload,
} from './types';

export function getBlueprint(id: number): Promise<RoomBlueprint> {
  return apiRequest<RoomBlueprint>(`/api/blueprints/${id}`);
}

export function updateBlueprintItem(
  blueprintId: number,
  itemId: number,
  payload: UpdateBlueprintItemPayload,
): Promise<BlueprintItem> {
  return apiRequest<BlueprintItem>(
    `/api/blueprints/${blueprintId}/items/${itemId}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    },
  );
}
