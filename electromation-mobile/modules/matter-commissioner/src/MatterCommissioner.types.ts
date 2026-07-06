export interface CommissionResult {
  nodeId: string;
  fabricIndex: number;
}

export interface BlePermissionResult {
  granted: boolean;
  denied: string[];
}
