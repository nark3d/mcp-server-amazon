const implementedFeatures = ['features/tool-registration.feature', 'features/session.feature']

export default {
  paths: implementedFeatures,
  import: ['test/**/*.ts'],
  failFast: true,
  strict: true,
}
