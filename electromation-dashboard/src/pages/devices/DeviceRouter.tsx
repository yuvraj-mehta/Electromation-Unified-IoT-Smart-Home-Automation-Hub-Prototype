/**
 * DeviceRouter — routes to the correct device detail page based on device.type.
 *
 * Server-wired (Phase 1 & 2 - LIVE):
 *   light    → Light.tsx (power + brightness + color)
 *   fan      → Fan.tsx (power + speed)
 *   switches → Switches.tsx (power)
 *
 * Future Work (Phase 3+):
 *   tv, router, curtains, lock, sprinkler, cctv
 *   → DevicePlaceholder until extended ecosystem expansion
 */
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import Light from './Light';
import Fan from './Fan';
import Switches from './Switches';
import Sensor from './Sensor';
import DevicePlaceholder from './DevicePlaceholder';



export default function DeviceRouter() {
  const { deviceId } = useParams<{ deviceId: string }>();
  const device = useSelector((s: RootState) =>
    deviceId ? s.deviceApi.devices[deviceId] : null,
  );

  if (!device) {
    return <DevicePlaceholder deviceName="Device not found" />;
  }

  // Phase 1 & 2 — Baseline hardware support
  if (device.type === 'light') {
    return <Light deviceId={device.id} />;
  }

  if (device.type === 'fan') {
    return <Fan deviceId={device.id} />;
  }

  if (device.type === 'switches') {
    return <Switches deviceId={device.id} />;
  }

  if (device.type === 'sensor') {
    return <Sensor deviceId={device.id} />;
  }

  // All other device types → future work notice
  return (
    <DevicePlaceholder
      deviceType={device.type}
      deviceName={device.name}
      deviceId={device.id}
    />
  );
}
