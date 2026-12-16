import TextToSVG from 'text-to-svg'
import { JSDOM } from 'jsdom'

export default {
  loadFont: (fontFilepath) => TextToSVG.loadSync(fontFilepath),
  getBase: (engine, glyph = '汉字', options = {}) =>
    engine.getPath(glyph, options),
  getAnnotation: (engine, text = 'hanzi', options = {}) =>
    engine.getPath(text, options),
  getData: (doc) => {
    const { document } = new JSDOM(doc).window
    const path = document.querySelector('path')

    return path.getAttribute('d')
  },
}
