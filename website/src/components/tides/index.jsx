// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import React, {lazy} from 'react';
import LiveGlobe from '../live-globe';
const Map = lazy(() => import('./map'));
export default function Tides(props) {
  return <LiveGlobe {...props} Globe={Map} label="West Coast tides" />;
}
