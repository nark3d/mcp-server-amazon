const implementedFeatures = [
  'features/tool-registration.feature',
  'features/session.feature',
  'features/basket.feature',
  'features/search-and-details.feature',
  'features/orders.feature',
  'features/resilience.feature',
]

export default {
  paths: implementedFeatures,
  import: ['test/**/*.ts'],
  failFast: true,
  strict: false,
}
