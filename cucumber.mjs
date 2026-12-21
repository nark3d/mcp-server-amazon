const implementedFeatures = [
  'features/tool-registration.feature',
  'features/session.feature',
  'features/basket.feature',
  'features/search-and-details.feature',
  'features/orders.feature',
  'features/resilience.feature',
  'features/checkout-stop.feature',
  'features/gifts.feature',
  'features/gift-options.feature',
  'features/checkout-window.feature',
  'features/delivery-addresses.feature',
]

const oneFeature = process.env.FEATURE

export default {
  paths: oneFeature ? [oneFeature] : implementedFeatures,
  import: ['test/**/*.ts'],
  failFast: true,
  strict: true,
}
