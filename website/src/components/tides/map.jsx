// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import React, {useEffect, useRef} from 'react';
import {mountTides} from 'website-examples/earth/tides/src/app.js';
import 'website-examples/earth/tides/src/styles.css';
export default function Map() {
  const root = useRef(null);
  useEffect(() => mountTides(root.current), []);
  return <div className="tides" ref={root} style={{height: '100%'}} />;
}
