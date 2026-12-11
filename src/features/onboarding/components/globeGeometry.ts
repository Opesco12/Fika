export type GlobeDot = {
  x: number;
  y: number;
  z: number;
  land: 'africa' | 'other' | 'ocean';
};

type Coordinate = readonly [longitude: number, latitude: number];

const continentPolygons: readonly (readonly Coordinate[])[] = [
  [[-168, 70], [-140, 72], [-120, 55], [-128, 42], [-115, 30], [-105, 20], [-98, 16], [-82, 8], [-78, 25], [-65, 48], [-82, 60], [-105, 72], [-135, 75]],
  [[-80, 12], [-65, 8], [-50, -2], [-45, -20], [-55, -34], [-68, -56], [-76, -45], [-80, -15]],
  [[-10, 36], [-3, 44], [10, 45], [18, 55], [35, 68], [65, 72], [95, 68], [130, 58], [160, 60], [178, 50], [160, 37], [145, 35], [135, 18], [120, 5], [105, 0], [100, 15], [80, 8], [70, 25], [55, 25], [45, 38], [35, 32], [25, 35], [15, 37], [5, 36]],
  [[-18, 35], [-5, 37], [12, 36], [25, 33], [34, 31], [41, 16], [50, 12], [44, -12], [39, -22], [32, -34], [19, -35], [12, -17], [7, -5], [-4, -5], [-14, 6], [-17, 17]],
  [[112, -11], [130, -12], [145, -16], [154, -28], [146, -39], [132, -44], [115, -34]],
  [[-52, 60], [-42, 60], [-40, 72], [-52, 82], [-62, 75]],
];

const africaPolygon = continentPolygons[3] ?? [];
const degreesToRadians = (degrees: number): number => (degrees * Math.PI) / 180;

const isInsidePolygon = (longitude: number, latitude: number, polygon: readonly Coordinate[]): boolean => {
  let isInside = false;

  for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index, index += 1) {
    const [longitudeAtIndex, latitudeAtIndex] = polygon[index] ?? [0, 0];
    const [longitudeAtPrevious, latitudeAtPrevious] = polygon[previous] ?? [0, 0];
    const intersects =
      latitudeAtIndex > latitude !== latitudeAtPrevious > latitude &&
      longitude < ((longitudeAtPrevious - longitudeAtIndex) * (latitude - latitudeAtIndex)) /
        (latitudeAtPrevious - latitudeAtIndex) +
        longitudeAtIndex;

    if (intersects) isInside = !isInside;
  }

  return isInside;
};

export const createGlobeDots = (stepDegrees = 3.6): GlobeDot[] => {
  const dots: GlobeDot[] = [];

  for (let latitude = -90; latitude <= 90; latitude += stepDegrees) {
    const latitudeRadians = degreesToRadians(latitude);

    for (let longitude = -180; longitude < 180; longitude += stepDegrees) {
      const deltaLongitude = degreesToRadians(longitude - 20);
      const x = Math.cos(latitudeRadians) * Math.sin(deltaLongitude);
      const y = -Math.sin(latitudeRadians);
      const z = Math.cos(latitudeRadians) * Math.cos(deltaLongitude);

      if (z < 0.025) continue;

      const isAfrica = isInsidePolygon(longitude, latitude, africaPolygon);
      const isLand = continentPolygons.some((polygon, index) =>
        index !== 3 && isInsidePolygon(longitude, latitude, polygon),
      );

      dots.push({ x, y, z, land: isAfrica ? 'africa' : isLand ? 'other' : 'ocean' });
    }
  }

  return dots;
};

export const globeDots = createGlobeDots();
