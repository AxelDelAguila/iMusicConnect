/** @type {import('jest').Config} */
module.exports = {
  displayName: 'mobile',
  preset: 'jest-expo',
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@sentry/react-native|native-base|react-native-svg)',
  ],
  // Alias de tsconfig.json («@/…» → src/…)
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    // Testing Library está en la raíz del monorepo y allí hay otra versión de React:
    // forzamos una sola copia (la de la app) para evitar «Invalid hook call».
    '^react$': '<rootDir>/node_modules/react',
    '^react/(.*)$': '<rootDir>/node_modules/react/$1',
  },
  // Lógica de negocio de los requisitos funcionales validados (RF1 y RF2).
  // La cobertura se mide solo sobre estos módulos para que el porcentaje sea representativo.
  collectCoverageFrom: [
    // RF1: artistas y eventos de la zona, filtrados por radio, tipo, texto, géneros y fechas
    'src/features/discovery/api.ts',
    'src/features/discovery/date-filter.ts',
    'src/features/discovery/hooks/useMapPoints.ts',
    // RF2: publicaciones de las artistas seguidas
    'src/features/posts/api/get-feed-posts.ts',
    'src/features/follows/api/follows.ts',
    'src/features/follows/api/get-followed-artists.ts',
    'src/features/follows/FollowsContext.tsx',
  ],
  coverageReporters: ['text', 'html', 'lcov', 'json-summary'],
  coverageThreshold: {
    global: { statements: 90, branches: 90, functions: 90, lines: 90 },
  },
};
