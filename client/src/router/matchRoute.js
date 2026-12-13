export function matchRoute(routes, pathname) {
  for (const route of routes) {
    const match = route.pattern.exec(pathname);
    if (match) return { route, params: { ...match.groups } };
  }
  return null;
}
