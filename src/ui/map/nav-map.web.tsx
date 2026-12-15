import { RouteMap } from './index.web';
import type { NavMapProps } from './types';

export function NavMap({ here, path, target }: NavMapProps) {
  return <RouteMap points={[target]} here={here} path={path} />;
}
