import { Component, input } from '@angular/core';

/** Practia Outline: original 24px glyphs, rounded 1.7px strokes and open corners. */
export const ICON_PATHS = {
  practia: 'M5 20V6a2 2 0 0 1 2-2h6a5 5 0 0 1 0 10H9m0 6V8h4a1 1 0 0 1 0 2h-1M17 17l2 2 3-4',
  home: 'M3 10 12 3l9 7M5 9v11h5v-6h4v6h5V9',
  folder: 'M3 7V5h6l3 3h9v12H3V7Zm5 6h8m-8 4h5',
  certificate: 'M14 19H4V3h14v8M8 7h6M8 11h3m6 3 1-1 1 1 2 .5-.5 2 .5 2-2 .5-1 1-1-1-2-.5.5-2-.5-2 2-.5Zm-1 6-1 3 3-1 3 1-1-3',
  review: 'M15 3H5v18h14V7l-4-4Zm0 0v5h4M8 12l1.5 1.5L12 11m-4 6h7',
  chat: 'M8 18H3V4h18v14h-7l-6 4v-4Zm-1-9h10M7 13h6',
  spark: 'm12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Zm7-1v4m-2-2h4',
  bell: 'M5 16h14l-2-3V9a5 5 0 0 0-10 0v4l-2 3Zm5 4h4M12 2v2',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  chevron: 'm9 5 7 7-7 7',
  check: 'm5 12 4 4L19 6',
  lock: 'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5V10Zm7 4v3',
  mail: 'M3 5h18v14H3V5Zm0 1 9 7 9-7',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  eyeOff: 'm3 3 18 18M10 5h2c6.5 0 10 7 10 7a19 19 0 0 1-4 5M6 6a22 22 0 0 0-4 6s3.5 7 10 7h2m-5-9a3 3 0 0 0 4 4',
  info: 'M12 11v6m0-10v.1M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  alert: 'm12 3 10 18H2L12 3Zm0 6v5m0 3v.1',
  logout: 'M10 4H4v16h6m3-12 4 4-4 4m-5-4h13',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'm6 6 12 12M6 18 18 6',
  clock: 'M12 6v6l4 2m6-2a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  book: 'M12 5v16M3 3h5l4 2 4-2h5v16h-5l-4 2-4-2H3V3Z',
  upload: 'M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6',
} as const;
export type IconName = keyof typeof ICON_PATHS;

@Component({
  selector: 'app-icon',
  host: { 'aria-hidden': 'true' },
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path [attr.d]="paths[name()]" /></svg>`,
  styles: [':host{display:inline-flex;width:24px;height:24px;flex-shrink:0;vertical-align:middle}svg{width:100%;height:100%}'],
})
export class IconComponent {
  readonly name = input.required<IconName>();
  readonly paths = ICON_PATHS;
}
