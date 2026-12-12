export type GlobeLand = "africa" | "other";

export type GlobeDot = {
  x: number;
  y: number;
  z: number;
  land: GlobeLand;
};

export type ProjectedDot = {
  x: number;
  y: number;
  z: number;
};

type Coordinate = readonly [longitude: number, latitude: number];

const degreesToRadians = (degrees: number): number => (degrees * Math.PI) / 180;

export const AFRICA_CENTER_LON_RAD = degreesToRadians(19);
export const AFRICA_TILT_LAT_RAD = degreesToRadians(3);

const africaPolygons: readonly (readonly Coordinate[])[] = [
  // Mainland Africa
  [
    [-6, 35.8],
    [3, 36.8],
    [10.5, 37.1],
    [11.2, 33.8],
    [15, 32.3],
    [20, 32.8],
    [25, 31.5],
    [32.5, 31.2],
    [34.5, 28],
    [37.5, 21.5],
    [40.5, 15.5],
    [43.2, 12.6],
    [46, 11.2],
    [51.3, 11.8],
    [49, 6.5],
    [44.5, 2.5],
    [40.8, -2.5],
    [39.5, -7.5],
    [40.6, -11.5],
    [40.5, -15.5],
    [36.5, -18.5],
    [35.3, -24],
    [32.8, -26.5],
    [31, -30],
    [27.5, -33.2],
    [20, -34.8],
    [18.3, -34.2],
    [17.5, -30],
    [14.5, -23],
    [12, -17],
    [13.5, -12.5],
    [12.3, -6],
    [9.2, -1],
    [9.5, 4],
    [8.5, 4.5],
    [5.5, 4.5],
    [3.4, 6.4],
    [-1.5, 5],
    [-4.5, 5.2],
    [-7.6, 4.4],
    [-11, 6.5],
    [-13.5, 9.5],
    [-16.5, 12.5],
    [-17.5, 14.8],
    [-16.2, 18.5],
    [-17, 21],
    [-15.5, 24],
    [-13, 28],
    [-9.8, 30.5],
    [-8.5, 33.2],
  ],
  // Madagascar
  [
    [49.3, -12.2],
    [50.4, -15.5],
    [49.2, -18.5],
    [47.2, -25],
    [44.2, -25.2],
    [43.5, -22],
    [44.5, -17.5],
    [47.5, -14.5],
  ],
];

const otherContinentPolygons: readonly (readonly Coordinate[])[] = [
  // North America
  [
    [-168, 66],
    [-156, 71],
    [-136, 69],
    [-124, 70],
    [-95, 70],
    [-82, 63],
    [-64, 59],
    [-55, 52],
    [-67, 45],
    [-75, 35],
    [-81, 25],
    [-89, 29],
    [-97, 26],
    [-96, 19],
    [-87, 21],
    [-83, 10],
    [-78, 8],
    [-85, 11],
    [-92, 15],
    [-105, 20],
    [-112, 31],
    [-117, 32],
    [-124, 42],
    [-130, 54],
    [-141, 60],
    [-162, 55],
  ],
  // Greenland
  [
    [-52, 60],
    [-42, 60],
    [-22, 70],
    [-18, 81],
    [-42, 83],
    [-62, 77],
    [-56, 68],
  ],
  // South America
  [
    [-80, 9],
    [-72, 12],
    [-61, 10],
    [-50, 1],
    [-35, -6],
    [-38, -14],
    [-41, -23],
    [-53, -34],
    [-65, -42],
    [-68, -55],
    [-75, -48],
    [-72, -33],
    [-71, -18],
    [-81, -5],
    [-79, 2],
  ],
  // Europe + Asia
  [
    [-9.5, 37],
    [-9, 43],
    [-2, 43.5],
    [-4.5, 48.5],
    [2, 51],
    [8.5, 54],
    [10, 57.5],
    [5, 61],
    [14, 68],
    [28, 71],
    [42, 67],
    [60, 70],
    [75, 73],
    [105, 77],
    [138, 72],
    [170, 66],
    [162, 59],
    [142, 54],
    [135, 44],
    [129, 35],
    [122, 31],
    [118, 24],
    [109, 20],
    [109, 12],
    [103, 2],
    [98, 16],
    [89, 22],
    [80, 8],
    [72, 21],
    [66, 25],
    [56, 26],
    [59.5, 22.5],
    [53, 16],
    [44, 13],
    [35, 29],
    [36, 36.5],
    [27, 36.5],
    [26, 40.5],
    [23, 37.5],
    [19.5, 40],
    [14, 45.5],
    [16, 38],
    [12, 41.5],
    [9, 44.3],
    [3, 42.5],
    [-5.5, 36],
  ],
  // Great Britain & Ireland
  [
    [-6, 50],
    [1.7, 51.2],
    [1.5, 53],
    [-2, 58.6],
    [-6.5, 57.5],
    [-10, 53.5],
    [-9.5, 51.5],
  ],
  // Australia
  [
    [114, -22],
    [122, -18],
    [131, -12],
    [136, -12],
    [142, -11],
    [146, -18],
    [153.5, -28],
    [150, -37.5],
    [140, -38],
    [131, -32],
    [115, -34.5],
    [113, -26],
  ],
];

const isInsidePolygon = (
  longitude: number,
  latitude: number,
  polygon: readonly Coordinate[],
): boolean => {
  let isInside = false;

  for (
    let index = 0, previous = polygon.length - 1;
    index < polygon.length;
    previous = index, index += 1
  ) {
    const [lonA, latA] = polygon[index] ?? [0, 0];
    const [lonB, latB] = polygon[previous] ?? [0, 0];
    const intersects =
      latA > latitude !== latB > latitude &&
      longitude < ((lonB - lonA) * (latitude - latA)) / (latB - latA) + lonA;

    if (intersects) isInside = !isInside;
  }

  return isInside;
};

const classifyLand = (
  longitude: number,
  latitude: number,
): GlobeLand | null => {
  for (const polygon of africaPolygons) {
    if (isInsidePolygon(longitude, latitude, polygon)) return "africa";
  }
  for (const polygon of otherContinentPolygons) {
    if (isInsidePolygon(longitude, latitude, polygon)) return "other";
  }
  return null;
};

export const projectGlobeDot = (
  dot: Pick<GlobeDot, "x" | "y" | "z">,
  centerLonRad: number,
  tiltLatRad = AFRICA_TILT_LAT_RAD,
): ProjectedDot => {
  "worklet";

  const cosLon = Math.cos(centerLonRad);
  const sinLon = Math.sin(centerLonRad);
  const cosTilt = Math.cos(tiltLatRad);
  const sinTilt = Math.sin(tiltLatRad);

  const x = dot.x * cosLon - dot.z * sinLon;
  const z1 = dot.x * sinLon + dot.z * cosLon;
  const y = dot.y * cosTilt + z1 * sinTilt;
  const z = -dot.y * sinTilt + z1 * cosTilt;

  return { x, y, z };
};

export const createGlobeDots = (stepDegrees = 2.6): GlobeDot[] => {
  const dots: GlobeDot[] = [];

  for (let latitude = -84; latitude <= 84; latitude += stepDegrees) {
    const latRad = degreesToRadians(latitude);
    const cosLat = Math.cos(latRad);
    const lonStep = stepDegrees / Math.max(cosLat, 0.16);

    for (let longitude = -180; longitude < 180; longitude += lonStep) {
      const land = classifyLand(longitude, latitude);
      if (!land) continue;

      const lonRad = degreesToRadians(longitude);
      const x = cosLat * Math.sin(lonRad);
      const y = -Math.sin(latRad);
      const z = cosLat * Math.cos(lonRad);

      dots.push({ x, y, z, land });
    }
  }

  return dots;
};

export const globeDots = createGlobeDots();
export const globeDotXs = globeDots.map((dot) => dot.x);
export const globeDotYs = globeDots.map((dot) => dot.y);
export const globeDotZs = globeDots.map((dot) => dot.z);
export const globeDotIsAfrica = globeDots.map((dot) =>
  dot.land === "africa" ? 1 : 0,
);
