export interface CultureFonts {
  display: string;
  body: string;
  groovy: string;
}

/** Everything a scene needs to paint one frame. Origin is the centre of the picture. */
export interface Frame {
  ctx: CanvasRenderingContext2D;
  /** Visible size in design units. Landscape is about 900 tall, portrait about 640 wide. */
  w: number;
  h: number;
  portrait: boolean;
  /** Seconds since the scene started to appear. Scenes must be pure functions of this. */
  t: number;
  fonts: CultureFonts;
  /** Static art covering the frame, painted once per size and then reused. */
  layer(key: string, paint: (ctx: CanvasRenderingContext2D) => void): void;
  /** A reusable off-screen canvas, cleared on every request. */
  scratch(key: string, width: number, height: number): CanvasRenderingContext2D;
}

export type TransitionName = "iris" | "morph" | "wave" | "pixel" | "shatter" | "brush";

export interface Scene {
  /** How this scene arrives on screen. */
  enter: TransitionName;
  /** The moment used for the still poster on the website. */
  poster: number;
  draw(frame: Frame): void;
}
