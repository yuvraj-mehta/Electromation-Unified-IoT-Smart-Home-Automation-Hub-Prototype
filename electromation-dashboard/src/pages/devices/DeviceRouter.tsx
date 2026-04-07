/**
 * DeviceRouter — routes to the correct device detail page based on device.type.
 *
 * Server-wired (Phase 1 - LIVE):
 *   light  → Light.tsx (power + brightness + color)
 *
 * Future Work (Phase 2 — not yet implemented in server):
 *   fan, tv, router, curtains, lock, sprinkler, cctv, switches
 *   → DevicePlaceholder until Phase 2 server support lands
 */
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import Light from './Light';
import Fan from './Fan';
import Switches from './Switches';
import DevicePlaceholder from './DevicePlaceholder';



export default function DeviceRouter() {
  const { deviceId } = useParams<{ deviceId: string }>();
  const device = useSelector((s: RootState) =>
    deviceId ? s.deviceApi.devices[deviceId] : null,
  );

  if (!device) {
    return <DevicePlaceholder deviceName="Device not found" />;
  }

  // Phase 1 — only lights are fully wired
  if (device.type === 'light') {
    return <Light deviceId={device.id} />;
  }

  if (device.type === 'fan') {
    return <Fan deviceId={device.id} />;
  }

  if (device.type === 'switches') {
    return <Switches deviceId={device.id} />;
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
