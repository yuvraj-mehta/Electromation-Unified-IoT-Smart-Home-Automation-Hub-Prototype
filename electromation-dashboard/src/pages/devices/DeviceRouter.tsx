import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import type { DeviceData } from '../../store/deviceSlice';
import Light from './Light';
import Fan from './Fan';
import TV from './TV';
import RouterDevice from './Router';
import Curtains from './Curtains';
import Lock from './Lock';
import Sprinkler from './Sprinkler';
import CCTV from './CCTV';
import Switches from './Switches';
import DevicePlaceholder from './DevicePlaceholder';

type DeviceType = DeviceData['type'];

const typeComponentMap: Record<DeviceType, React.ComponentType<{ deviceId: string }>> = {
  light: Light,
  fan: Fan,
  tv: TV,
  router: RouterDevice,
  curtains: Curtains,
  lock: Lock,
  sprinkler: Sprinkler,
  cctv: CCTV,
  switches: Switches,
};

export default function DeviceRouter() {
  const { deviceId } = useParams<{ deviceId: string }>();
  const device = useSelector((state: RootState) =>
    deviceId ? state.app.devices[deviceId] : null
  );

  if (!device) return <DevicePlaceholder />;

  const Component = typeComponentMap[device.type];
  if (!Component) return <DevicePlaceholder />;

  return <Component deviceId={device.id} />;
}
