/**
 * A posable paper-doll. Scenes supply joint positions and a look, so each art style gets its
 * own people from one anatomy. About 480 units tall with the hip at the pose origin.
 */
import { type Ctx, lerp, type P, TAU } from "./kit";

export interface Pose {
  head: P;
  neck: P;
  hip: P;
  /** "L" limbs are drawn behind the torso, "R" limbs in front. */
  shoulderL: P;
  elbowL: P;
  handL: P;
  shoulderR: P;
  elbowR: P;
  handR: P;
  kneeL: P;
  footL: P;
  kneeR: P;
  footR: P;
}

export interface Look {
  skin: string;
  top: string;
  bottom: string;
  shoes: string;
  hair: string;
  hairStyle: "short" | "bun" | "long" | "afro" | "cap" | "none";
  sleeves: "short" | "long";
  legs: "slim" | "flare" | "skirt";
  facing: 1 | -1;
  outline?: string;
  outlineWidth?: number;
  /** Colour of the facial features. Leave out for silhouettes. */
  face?: string;
}

export function capsule(a: P, ra: number, b: P, rb: number) {
  const path = new Path2D();
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const distance = Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.abs(ra - rb) + 0.001);
  const off = Math.acos((ra - rb) / distance);
  path.arc(a[0], a[1], ra, angle + off, angle - off + TAU);
  path.arc(b[0], b[1], rb, angle - off, angle + off);
  path.closePath();
  return path;
}

const mid = (a: P, b: P, k = 0.5): P => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

export function drawFigure(ctx: Ctx, pose: Pose, look: Look, wind = 0) {
  const part = (path: Path2D, fill: string) => {
    if (look.outline) {
      ctx.strokeStyle = look.outline;
      ctx.lineWidth = (look.outlineWidth ?? 5) * 2;
      ctx.lineJoin = "round";
      ctx.stroke(path);
    }
    ctx.fillStyle = fill;
    ctx.fill(path);
  };
  const blob = (x: number, y: number, rx: number, ry: number, fill: string, turn = 0) => {
    const path = new Path2D();
    path.ellipse(x, y, rx, ry, turn, 0, TAU);
    part(path, fill);
  };

  const arm = (shoulder: P, elbow: P, hand: P) => {
    const long = look.sleeves === "long";
    part(capsule(shoulder, 22, elbow, 16), long ? look.top : look.skin);
    part(capsule(elbow, 16, hand, 10), long ? look.top : look.skin);
    if (!long) part(capsule(shoulder, 25, mid(shoulder, elbow, 0.55), 20), look.top);
    blob(hand[0], hand[1], 14, 14, look.skin);
  };

  const leg = (offset: number, knee: P, foot: P) => {
    const hip: P = [pose.hip[0] + offset, pose.hip[1]];
    const bare = look.legs === "skirt";
    const color = bare ? look.skin : look.bottom;
    part(capsule(hip, 33, knee, 22), color);
    if (look.legs === "flare") {
      const angle = Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) + Math.PI / 2;
      const nx = Math.cos(angle);
      const ny = Math.sin(angle);
      const bell = new Path2D();
      bell.moveTo(knee[0] + nx * 22, knee[1] + ny * 22);
      bell.quadraticCurveTo(
        mid(knee, foot)[0] + nx * 18,
        mid(knee, foot)[1] + ny * 18,
        foot[0] + nx * 52,
        foot[1] + ny * 52,
      );
      bell.quadraticCurveTo(foot[0], foot[1] + 20, foot[0] - nx * 52, foot[1] - ny * 52);
      bell.quadraticCurveTo(
        mid(knee, foot)[0] - nx * 18,
        mid(knee, foot)[1] - ny * 18,
        knee[0] - nx * 22,
        knee[1] - ny * 22,
      );
      bell.closePath();
      part(bell, color);
    } else {
      part(capsule(knee, 22, foot, 13), color);
    }
    blob(foot[0] + look.facing * 15, foot[1] + 8, 33, 16, look.shoes);
  };

  const [hx, hy] = pose.head;
  const f = look.facing;

  const hairBehind = () => {
    if (look.hairStyle === "afro") blob(hx - f * 6, hy - 14, 84, 78, look.hair);
    if (look.hairStyle === "long") {
      const sway = Math.sin(wind) * 18;
      const hair = new Path2D();
      hair.moveTo(hx - 40, hy - 20);
      hair.bezierCurveTo(
        hx - 100 - f * 20,
        hy + 40 + sway,
        hx - 40 - f * 90,
        hy + 120 - sway,
        hx - f * 120,
        hy + 170 + sway,
      );
      hair.bezierCurveTo(hx - f * 40, hy + 150, hx + 20, hy + 150 - sway, hx + 44, hy + 70);
      hair.bezierCurveTo(hx + 70, hy + 20, hx + 52, hy - 50, hx, hy - 52);
      hair.bezierCurveTo(hx - 26, hy - 52, hx - 38, hy - 40, hx - 40, hy - 20);
      part(hair, look.hair);
    }
    if (look.hairStyle === "bun") blob(hx - f * 28, hy - 44, 25, 23, look.hair);
  };

  const hairFront = () => {
    if (look.hairStyle === "none") return;
    const hair = new Path2D();
    if (look.hairStyle === "cap") {
      hair.ellipse(hx, hy - 17, 40, 35, 0, Math.PI, TAU);
      hair.closePath();
      part(hair, look.top);
      part(capsule([hx + f * 20, hy - 18], 7, [hx + f * 62, hy - 14], 5), look.top);
      return;
    }
    // A fringe swept toward the back of the head.
    hair.moveTo(hx - 38, hy - 4);
    hair.bezierCurveTo(hx - 46, hy - 58, hx + 46, hy - 58, hx + 38, hy - 4);
    hair.bezierCurveTo(hx + 26 - f * 4, hy - 24, hx + f * 4, hy - 18, hx - f * 4, hy - 28);
    hair.bezierCurveTo(hx - 14 - f * 6, hy - 22, hx - 30, hy - 20, hx - 38, hy - 4);
    part(hair, look.hair);
  };

  arm(pose.shoulderL, pose.elbowL, pose.handL);
  leg(-17, pose.kneeL, pose.footL);
  leg(17, pose.kneeR, pose.footR);

  const { shoulderL: sl, shoulderR: sr, hip, neck } = pose;
  const left = sl[0] <= sr[0] ? sl : sr;
  const right = sl[0] <= sr[0] ? sr : sl;
  const torso = new Path2D();
  torso.moveTo(left[0] - 18, left[1] + 4);
  torso.quadraticCurveTo(neck[0], neck[1] - 16, right[0] + 18, right[1] + 4);
  torso.quadraticCurveTo(
    (right[0] + hip[0] + 46) / 2 - 4,
    (right[1] + hip[1]) / 2,
    hip[0] + 48,
    hip[1] + 12,
  );
  torso.quadraticCurveTo(hip[0], hip[1] + 34, hip[0] - 48, hip[1] + 12);
  torso.quadraticCurveTo(
    (left[0] + hip[0] - 46) / 2 + 4,
    (left[1] + hip[1]) / 2,
    left[0] - 18,
    left[1] + 4,
  );
  part(torso, look.top);

  if (look.legs === "skirt") {
    const hemY = (pose.kneeL[1] + pose.kneeR[1]) / 2 + 26;
    const hemX = (pose.kneeL[0] + pose.kneeR[0]) / 2;
    const flare = 128 + Math.sin(wind * 1.4) * 24;
    const skirt = new Path2D();
    skirt.moveTo(hip[0] - 44, hip[1] - 12);
    skirt.lineTo(hip[0] + 44, hip[1] - 12);
    skirt.quadraticCurveTo(hemX + flare * 0.7, hip[1] + 30, hemX + flare, hemY - 14);
    for (let i = 3; i >= -3; i -= 2) {
      skirt.quadraticCurveTo(
        hemX + (flare * i) / 3,
        hemY + 36,
        hemX + (flare * (i - 1)) / 3,
        hemY - (i === -3 ? 14 : 4),
      );
    }
    skirt.quadraticCurveTo(hemX - flare * 0.7, hip[1] + 30, hip[0] - 44, hip[1] - 12);
    part(skirt, look.bottom);
  }

  hairBehind();
  part(capsule(neck, 17, [hx, hy + 12], 17), look.skin);
  blob(hx, hy, 36, 43, look.skin);
  hairFront();

  if (look.face) {
    ctx.fillStyle = look.face;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(hx + f * 9 + side * 13, hy - 3, 3.6, 5.4, 0, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = look.face;
    ctx.lineWidth = 3.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hx + f * 11, hy + 1);
    ctx.lineTo(hx + f * 19, hy + 12);
    ctx.lineTo(hx + f * 11, hy + 14);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(hx + f * 10, hy + 19, 10, 0.35, Math.PI - 0.35);
    ctx.stroke();
  }

  arm(pose.shoulderR, pose.elbowR, pose.handR);
}

/** An upright pose to start from; scenes override the joints they care about. */
export function standing(overrides: Partial<Pose> = {}): Pose {
  return {
    head: [0, -215],
    neck: [0, -165],
    hip: [0, 0],
    shoulderL: [-42, -140],
    elbowL: [-72, -60],
    handL: [-80, 20],
    shoulderR: [42, -140],
    elbowR: [72, -60],
    handR: [80, 20],
    kneeL: [-28, 115],
    footL: [-36, 235],
    kneeR: [28, 115],
    footR: [36, 235],
    ...overrides,
  };
}
