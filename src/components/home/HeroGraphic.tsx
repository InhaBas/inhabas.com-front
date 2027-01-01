import { cn } from '@/lib/utils';

type Point = [x: number, y: number];

interface Graph {
  // 이 그림이 보이는 화면 폭
  className: string;
  viewBox: string;
  align: string;
  // 점의 반지름: 속이 빈 점, 남색 점, 연한 점
  radius: [ring: number, solid: number, soft: number];
  rings: Point[];
  solids: Point[];
  softs: Point[];
  // 점을 잇는 선. SVG path의 d
  lines: string;
}

// 세 그림의 자리는 시안의 1440·834·390px 보드 값이다
const GRAPHS: Graph[] = [
  {
    className: 'md:hidden',
    viewBox: '0 0 390 480',
    align: 'xMidYMin slice',
    radius: [6, 10, 13],
    rings: [
      [34, 62],
      [140, 58],
      [250, 24],
      [356, 26],
    ],
    solids: [[84, 26]],
    softs: [[312, 60]],
    lines: 'M34 62L84 26 M84 26L140 58 M140 58L250 24 M250 24L312 60 M312 60L356 26',
  },
  {
    className: 'hidden md:block xl:hidden',
    viewBox: '0 0 834 460',
    align: 'xMidYMid slice',
    radius: [7, 8, 15],
    rings: [
      [40, 70],
      [35, 300],
      [195, 55],
      [800, 70],
      [715, 390],
    ],
    solids: [
      [120, 400],
      [650, 60],
    ],
    softs: [
      [125, 165],
      [725, 170],
      [800, 300],
    ],
    lines:
      'M40 70L125 165 M125 165L35 300 M125 165L195 55 M35 300L120 400 M650 60L725 170 M725 170L800 70 M725 170L800 300 M715 390L800 300',
  },
  {
    className: 'hidden xl:block',
    viewBox: '0 0 1440 540',
    align: 'xMidYMid slice',
    radius: [8, 10, 18],
    rings: [
      [70, 90],
      [60, 340],
      [330, 80],
      [1375, 95],
      [1120, 355],
      [1235, 440],
    ],
    solids: [
      [325, 345],
      [1110, 100],
    ],
    softs: [
      [215, 200],
      [200, 455],
      [1235, 215],
      [1385, 350],
    ],
    lines:
      'M70 90L215 200 M215 200L60 340 M215 200L330 80 M215 200L325 345 M330 80L325 345 M60 340L200 455 M325 345L200 455 M1110 100L1235 215 M1235 215L1375 95 M1110 100L1120 355 M1235 215L1235 440 M1120 355L1235 440 M1235 215L1385 350 M1235 440L1385 350',
  },
];

// 메인 첫 화면 뒤의 점과 선. 장식이라 읽어 주지 않는다
const HeroGraphic = () =>
  GRAPHS.map(({ className, viewBox, align, radius, rings, solids, softs, lines }) => (
    <svg
      key={viewBox}
      aria-hidden
      viewBox={viewBox}
      preserveAspectRatio={align}
      strokeWidth={4}
      className={cn('absolute inset-0 size-full', className)}
    >
      <path d={lines} strokeLinecap="round" className="stroke-secondary" />
      {softs.map(([x, y]) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r={radius[2]} className="fill-secondary" />
      ))}
      {solids.map(([x, y]) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r={radius[1]} className="fill-primary" />
      ))}
      {rings.map(([x, y]) => (
        <circle
          key={`${x},${y}`}
          cx={x}
          cy={y}
          r={radius[0]}
          className="fill-background stroke-secondary-foreground"
        />
      ))}
    </svg>
  ));

export default HeroGraphic;
