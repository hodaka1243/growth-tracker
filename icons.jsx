import { createElement } from "react";

// lucide-react互換の軽量アイコンセット。
// GitHub Pages等の外部CDNに依存できない環境向けに、使用しているアイコンだけを
// 同じ見た目（24x24 viewBox, stroke-based）で自作している。
// props (size, strokeWidth, style, className 等) は元のlucide-reactと同じように渡せる。

function makeIcon(paths) {
  return function Icon({ size = 24, strokeWidth = 2, color = "currentColor", style, className, ...rest }) {
    return createElement(
      "svg",
      {
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: color,
        strokeWidth,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        style,
        className,
        ...rest,
      },
      paths.map((p, i) => createElement(p.tag, { key: i, ...p.attrs }))
    );
  };
}

const line = (x1, y1, x2, y2) => ({ tag: "line", attrs: { x1, y1, x2, y2 } });
const path = (d) => ({ tag: "path", attrs: { d } });
const circle = (cx, cy, r) => ({ tag: "circle", attrs: { cx, cy, r } });
const rect = (x, y, w, h, rx) => ({ tag: "rect", attrs: { x, y, width: w, height: h, rx } });
const polyline = (points) => ({ tag: "polyline", attrs: { points } });

export const Plus = makeIcon([line(12, 5, 12, 19), line(5, 12, 19, 12)]);

export const X = makeIcon([line(18, 6, 6, 18), line(6, 6, 18, 18)]);

export const Trophy = makeIcon([
  path("M6 9H4.5a2.5 2.5 0 0 1 0-5H6"),
  path("M18 9h1.5a2.5 2.5 0 0 0 0-5H18"),
  path("M4 22h16"),
  path("M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"),
  path("M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"),
  path("M18 2H6v7a6 6 0 0 0 12 0V2Z"),
]);

export const CalendarIcon = makeIcon([
  rect(3, 4, 18, 18, 2),
  line(16, 2, 16, 6),
  line(8, 2, 8, 6),
  line(3, 10, 21, 10),
]);

export const GitBranch = makeIcon([
  line(6, 3, 6, 15),
  circle(18, 6, 3),
  circle(6, 18, 3),
  path("M18 9a9 9 0 0 1-9 9"),
]);

export const Clock = makeIcon([circle(12, 12, 10), polyline("12 6 12 12 16 14")]);

export const Sparkles = makeIcon([
  path("M12 3v4"),
  path("M12 17v4"),
  path("M5 5l2.5 2.5"),
  path("M16.5 16.5 19 19"),
  path("M3 12h4"),
  path("M17 12h4"),
  path("M5 19l2.5-2.5"),
  path("M16.5 7.5 19 5"),
  circle(12, 12, 3),
]);

export const Lock = makeIcon([
  rect(3, 11, 18, 11, 2),
  path("M7 11V7a5 5 0 0 1 10 0v4"),
]);

export const Check = makeIcon([polyline("20 6 9 17 4 12")]);

export const ChevronRight = makeIcon([polyline("9 18 15 12 9 6")]);

export const Trash2 = makeIcon([
  path("M3 6h18"),
  path("M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"),
  path("M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"),
  line(10, 11, 10, 17),
  line(14, 11, 14, 17),
]);

export const Pencil = makeIcon([
  path("M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"),
  path("M15 5l4 4"),
]);

export const Hourglass = makeIcon([
  path("M5 22h14"),
  path("M5 2h14"),
  path("M17 22v-4.17a2 2 0 0 0-.59-1.41L12 12l-4.41 4.42A2 2 0 0 0 7 17.83V22"),
  path("M7 2v4.17a2 2 0 0 0 .59 1.41L12 12l4.41-4.42A2 2 0 0 0 17 6.17V2"),
]);

export const Play = makeIcon([path("M6 3l15 9-15 9V3Z")]);

export const Pause = makeIcon([rect(7, 4, 4, 16, 1), rect(13, 4, 4, 16, 1)]);

export const Square = makeIcon([rect(4, 4, 16, 16, 2)]);

export const BookOpen = makeIcon([
  path("M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2Z"),
  path("M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7Z"),
]);

export const Languages = makeIcon([
  path("M4 5h7"),
  path("M9 3v2c0 4.4-3.5 8-8 8"),
  path("M2 13c2.8 0 5.1-1.5 6.5-3.7"),
  path("M5 9c.5 1.7 2 3.5 4 4.5"),
  path("M14 22l5-10 5 10"),
  path("M15.5 19h7"),
]);
