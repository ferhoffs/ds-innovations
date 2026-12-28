export type StageState = {
  /** 0 subwoofer, 1 steering wheel, 2 road wheel. In between, the object is mid-turn. */
  side: number;
  /** Extra turns around the vertical axis, in radians */
  turn: number;
  /** Position as a fraction of the visible width and height */
  x: number;
  y: number;
  scale: number;
  /** Rolling angle of the road wheel */
  roll: number;
  enter: number;
  /** 0 assembled, 1 fully pulled apart */
  explode: number;
};
export const stageDefaults: StageState = { side: 0, turn: 0, x: 0, y: 0, scale: 1, roll: 0, enter: 1, explode: 0 };
