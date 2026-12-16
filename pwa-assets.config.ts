import {
  AllAppleDeviceNames,
  appleSplashScreenSizes,
  createAppleSplashScreens,
  defineConfig,
  minimal2023Preset,
} from '@vite-pwa/assets-generator/config'
import { THEME_COLORS } from './src/shared/config/theme-colors.ts'

const GROUND = '#1E1815'

const IPHONES = AllAppleDeviceNames.filter((name) => name.startsWith('iPhone')).filter(
  (name, i, names) => {
    const { width, height } = appleSplashScreenSizes[name]
    return (
      names.findIndex((other) => {
        const size = appleSplashScreenSizes[other]
        return size.width === width && size.height === height
      }) === i
    )
  },
)

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: {
      ...minimal2023Preset.maskable,
      padding: 0.15,
      resizeOptions: { fit: 'contain', background: GROUND },
    },
    apple: {
      ...minimal2023Preset.apple,
      padding: 0,
      resizeOptions: { fit: 'contain', background: GROUND },
    },
    appleSplashScreens: createAppleSplashScreens(
      {
        padding: 0.35,
        resizeOptions: { fit: 'contain', background: THEME_COLORS.light },
        darkResizeOptions: { fit: 'contain', background: THEME_COLORS.dark },
        linkMediaOptions: { log: true, addMediaScreen: true, basePath: '/', xhtml: false },
        png: { compressionLevel: 9, quality: 70 },
      },
      IPHONES,
    ),
  },
  images: ['public/favicon.svg'],
})
