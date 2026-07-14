/**
 * src/api/matter.api.ts
 * Mobile matter commissioning API client.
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
  id?: string;
  matter_node_id?: string;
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
  wifiSsid: string;
  wifiPassword: string;
}

export interface AdoptNodeRequest {
  nodeId: string;
  name?: string;
}

export interface AdoptNodeResponse {
  message: string;
  nodeId: string;
  device?: CommissionedDevice;
}

export const matterApi = {
  commission: (data: CommissionRequest) =>
    api.post<CommissionResponse>('/matter/commission-on-network', data),

  adoptNode: (data: AdoptNodeRequest) =>
    api.post<AdoptNodeResponse>('/matter/adopt-node', data),

  getNodes: () =>
    api.get<MatterNode[]>('/matter/devices'),

  getNodeStatus: (nodeId: string) =>
    api.get<MatterNode>(`/matter/devices/${nodeId}/status`),

  decommission: (nodeId: string) =>
    api.delete<void>(`/matter/devices/${nodeId}`),
};
