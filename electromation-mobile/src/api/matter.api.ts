/**
 * src/api/matter.api.ts
 * Verbatim from web dashboard — no changes needed.
 */
import { api } from './client';

export interface MatterNode {
  nodeId: string;
  name: string;
  type: string;
  is_online?: boolean;
  commissioned_at?: string;
}

export interface CommissionedDevice {
  nodeId: string;
  name: string;
  type: string;
  state?: Record<string, unknown>;
}

export interface CommissionResponse {
  message: string;
  device: CommissionedDevice;
}

export interface CommissionRequest {
  pairingCode: string;
  name: string;
  type?: string;
}

export const matterApi = {
  commission: (data: CommissionRequest) =>
    api.post<CommissionResponse>('/matter/commission', data),

  getNodes: () =>
    api.get<MatterNode[]>('/matter/devices'),

  getNodeStatus: (nodeId: string) =>
    api.get<MatterNode>(`/matter/devices/${nodeId}/status`),

  decommission: (nodeId: string) =>
    api.delete<void>(`/matter/devices/${nodeId}`),
};
