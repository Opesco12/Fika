let pendingRoute: string | undefined;

export const holdPendingRoute = (route: string): void => {
  pendingRoute = route;
};

export const takePendingRoute = (): string | undefined => {
  const route = pendingRoute;
  pendingRoute = undefined;
  return route;
};
