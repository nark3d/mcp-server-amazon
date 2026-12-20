// A feature is added to this list by the slice that implements it.
const implementedFeatures = ['features/tool-registration.feature']

export default {
  paths: implementedFeatures,
  import: ['test/**/*.ts'],
  failFast: true,
  strict: true,
}
