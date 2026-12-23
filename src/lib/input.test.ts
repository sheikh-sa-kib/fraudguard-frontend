import { describe, expect, it } from 'vitest'
import { UPLOAD_RULES } from '../config'
import { detectType, fileError, linkError, mediaKind, parseLink, textError } from './input'

describe('parseLink', () => {
  it.each([
    ['https://example.com/a?b=1', 'https://example.com/a?b=1'],
    ['  example.com/story ', 'https://example.com/story'],
    ['www.example.co.uk', 'https://www.example.co.uk/'],
    ['example.com:8080/x', 'https://example.com:8080/x'],
  ])('accepts %s', (input, output) => expect(parseLink(input)).toBe(output))

  it.each(['', 'hello', 'free tram rides', 'javascript:alert(1)', 'ftp://example.com', 'file:///etc/passwd', 'https://user:pw@example.com', 'http://localhost', '3.5'])(
    'rejects %s',
    (input) => expect(parseLink(input)).toBeNull(),
  )
})

it('detects the input type', () => {
  expect(detectType('example.com')).toBe('link')
  expect(detectType('আগামী রবিবার স্কুল বন্ধ')).toBe('text')
})

it('explains bad links and text', () => {
  expect(linkError('')).toMatch(/Paste a link/)
  expect(linkError('nope')).toMatch(/web link/)
  expect(textError('hi')).toMatch(/more detail/)
  expect(textError('a'.repeat(5001))).toMatch(/Shorten/)
  expect(textError('Tram rides are free')).toBeNull()
})

describe('files', () => {
  const file = (type: string, size = 10) => ({ name: 'x', type, size })
  it('maps types, including ones with parameters', () => {
    expect(mediaKind(file('audio/ogg; codecs=opus'))).toBe('audio')
    expect(mediaKind(file('image/svg+xml'))).toBeNull()
  })
  it('rejects unsupported, empty and oversized files', () => {
    expect(fileError(file('text/html'))).toMatch(/supported/)
    expect(fileError(file('image/png', 0))).toMatch(/empty/)
    expect(fileError(file('image/png', UPLOAD_RULES.image.maxMb * 1024 * 1024 + 1))).toMatch(/larger/)
    expect(fileError(file('image/png'))).toBeNull()
  })
})
