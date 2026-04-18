/**
 * src/api/matter.api.ts
 *
 * Client for the Matter proxy endpoints on electromation-server.
 * All calls are routed via the Electromation Hub (Port 5002), which proxies to the low-level matter-server.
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
  pairingCode: string;  // 11-digit Matter pairing code e.g. "20202021"
  name: string;
  type?: string;        // optional hint — server infers type from cluster manifest
}

export const matterApi = {
  /** Commission a new Matter device. Returns nodeId on success. */
  commission: (data: CommissionRequest) =>
    api.post<CommissionResponse>('/matter/commission', data),

  /** List all commissioned Matter nodes. */
  getNodes: () =>
    api.get<MatterNode[]>('/matter/devices'),

  /** Get live status of a specific Matter node. */
  getNodeStatus: (nodeId: string) =>
    api.get<MatterNode>(`/matter/devices/${nodeId}/status`),

  /** Decommission (remove) a Matter node. */
  decommission: (nodeId: string) =>
    api.delete<void>(`/matter/devices/${nodeId}`),
};
