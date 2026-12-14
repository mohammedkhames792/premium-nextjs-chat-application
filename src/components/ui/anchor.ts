/** Viewport-space rectangle used to position portalled floating menus. */
export interface AnchorRect {
  top: number;
  left: number;
  right: number;
  bottom: number;
}

export const rectOf = (el: Element): AnchorRect => el.getBoundingClientRect();

export const pointAnchor = (x: number, y: number): AnchorRect => ({ top: y, bottom: y, left: x, right: x });
