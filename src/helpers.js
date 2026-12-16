import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const DEFAULT_CONFIG_PATH = './src/config/default.js'
const DEFAULT_BUILD_DIR = './build'

const copyConfig = (config) =>
  Object.defineProperties({}, Object.getOwnPropertyDescriptors(config))

const withFontDefaults = (config) => {
  const newConfig = copyConfig(config)

  newConfig.baseFontFilepath ??= config.fontFilepath
  newConfig.annotationFontFilepath ??= config.fontFilepath

  return newConfig
}

export default {
  setFontName(config, cliArguments) {
    const newConfig = copyConfig(config)

    if (cliArguments.fontName) {
      newConfig.fontName = cliArguments.fontName
    }

    return newConfig
  },
  setDataSource(config, cliArguments) {
    const newConfig = copyConfig(config)

    if (cliArguments.data) {
      newConfig.dataSource = path.resolve(cliArguments.data)
    }

    return newConfig
  },
  async setBuildConfig(cliArguments) {
    const configPath = path.resolve(cliArguments.config ?? DEFAULT_CONFIG_PATH)
    const { default: config } = await import(pathToFileURL(configPath).href)

    return withFontDefaults(config)
  },
  prepare(config) {
    return fs.mkdir(config.workingDir, { recursive: true })
  },
  writeFont(content, destination) {
    return fs.writeFile(destination, content)
  },
  async generateFontFiles(content, config) {
    const buildDir = path.resolve(config.buildDir ?? DEFAULT_BUILD_DIR)

    await Promise.all(
      config.formats.map(async (format) => {
        if (!content[format]) {
          throw new Error(`no ${format} data for ${config.fontName}`)
        }

        const filePath = path.join(buildDir, `${config.fontName}.${format}`)
        await this.writeFont(content[format], filePath)
        console.log(`wrote: ${filePath}`)
      }),
    )
  },
}
