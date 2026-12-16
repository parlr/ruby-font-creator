import fs from 'node:fs'
import test from 'ava'
import { JSDOM } from 'jsdom'
import svg from '../src/svg.js'

const content =
  '<svg xmlns="http://www.w3.org/2000/svg"><path d="M22.64 50.17Q15.01…"/></svg>'

test.afterEach.always(() => {
  for (const file of ['./test/test1.svg', './test/test2.svg']) {
    fs.rmSync(file, { force: true })
  }
})

test.serial('save() writes svg data to a file', (t) => {
  const filename = './test/test1.svg'
  svg.save(filename, content)

  t.true(fs.statSync(filename).size > 0)
})

test.serial('saveSync() writes svg data to a file', (t) => {
  const filename = './test/test2.svg'
  svg.saveSync(filename, content)

  t.true(fs.statSync(filename).size > 0)
})

test('wrap() puts base and annotation in one svg', (t) => {
  const xml = svg.wrap('<path>', '<path>')

  const { document } = new JSDOM(xml).window
  t.is(document.querySelectorAll('path').length, 2)
})
