/**
 * DeviceRouter — routes to the correct device detail page.
 *
 * Routing strategy:
 *   1. LEGACY FAST-PATH: Devices registered before the cluster-driven refactor
 *      keep their type-based routes (Light, Fan, Switches, Sensor) for full
 *      backward compatibility — no re-commissioning required.
 *
 *   2. GENERIC FALLBACK: Any device type not in the legacy set (e.g. a newly
 *      commissioned device with an auto-inferred type that has features) is
 *      routed to GenericDevice, which renders controls purely from feature types.
 *
 *   3. PLACEHOLDER: Devices with zero features get a graceful empty state.
 *
 * Note: Legacy devices (light/fan/switches/sensor) also benefit from GenericDevice
 * if they are re-commissioned. The type-based routes are kept as stable fast-paths.
 */
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import Light from './Light';
import Fan from './Fan';
import Switches from './Switches';
import Sensor from './Sensor';
import GenericDevice from './GenericDevice';
import DevicePlaceholder from './DevicePlaceholder';

export default function DeviceRouter() {
  const { deviceId } = useParams<{ deviceId: string }>();
  const device = useSelector((s: RootState) =>
    deviceId ? s.deviceApi.devices[deviceId] : null,
  );

  if (!device) {
    return <DevicePlaceholder deviceName="Device not found" />;
  }

  // ── Legacy type-based fast-paths (backward compatibility) ─────────────────
  if (device.type === 'light')    return <Light    deviceId={device.id} />;
  if (device.type === 'fan')      return <Fan      deviceId={device.id} />;
  if (device.type === 'switches') return <Switches deviceId={device.id} />;
  if (device.type === 'sensor')   return <Sensor   deviceId={device.id} />;

  // ── Generic fallback: any device with features → cluster-driven page ──────
  if (device.features && device.features.length > 0) {
    return <GenericDevice deviceId={device.id} />;
  }

  // ── No features at all → placeholder ─────────────────────────────────────
  return (
    <DevicePlaceholder
      deviceType={device.type}
      deviceName={device.name}
      deviceId={device.id}
    />
  );
}

