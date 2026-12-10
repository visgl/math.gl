// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

/**
 * Control geometry for example panels.
 * The sleek presets size controls for dense tool windows (20px tall, 10px text),
 * which is too tight for a panel of form controls beside 12px labels.
 */
const EXAMPLE_PANEL_VARIABLES = {
  '--panel-font-size': '13px',
  '--panel-padding': '6px 8px',
  '--panel-control-height': '28px',
  '--panel-control-padding': '0 8px',
  '--panel-input-corner-radius': '6px'
};

/**
 * Build the theme for an example panel host and its content scope.
 * @param {'light' | 'dark' | 'sleek-light' | 'sleek-dark'} base
 */
export function getExamplePanelTheme(base) {
  return {base, variables: EXAMPLE_PANEL_VARIABLES};
}
