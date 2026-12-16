import path from 'node:path'
import { webfont } from 'webfont'

import ruby from './ruby.js'
import svg from './svg.js'

const svgFilename = ({ codepoint, glyph }) =>
  `${codepoint.replace('U+', 'u')}-${glyph}.svg`

// webfont always appends the glyph name as a ligature. The name is the glyph
// itself and the codepoint list starts empty, so the glyph gets its own
// codepoint and no ligature.
const glyphMetadata = (file, callback) => {
  const [, glyph] = path.basename(file, '.svg').split('-')

  callback(null, { path: file, name: glyph, unicode: [], renamed: false })
}

export default {
  svgFilename,
  generateSvg(data, config, engines) {
    for (const datum of data) {
      const content = svg.wrap(
        ruby.getBase(engines.base, datum.glyph, config.layout.base),
        ruby.getAnnotation(
          engines.annotation,
          datum.ruby,
          config.layout.annotation,
        ),
      )

      svg.save(path.join(config.workingDir, svgFilename(datum)), content)
    }
  },
  build(config) {
    return webfont({
      files: path.join(config.workingDir, '*.svg'),
      fontName: config.fontName,
      formats: config.formats,
      metadataProvider: glyphMetadata,
      verbose: false,
    })
  },
}
