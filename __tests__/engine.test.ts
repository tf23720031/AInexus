import { detectMode, streamText } from '@/lib/simulation/engine'

describe('detectMode', () => {
  it('returns code_debug for bug-related input', () => {
    expect(detectMode('I have a bug in my python code')).toBe('code_debug')
    expect(detectMode('getting an error on line 47')).toBe('code_debug')
    expect(detectMode('how do I fix this function')).toBe('code_debug')
  })

  it('returns report for writing-related input', () => {
    expect(detectMode('write me a report on Q4 results')).toBe('report')
    expect(detectMode('draft a summary of the analysis')).toBe('report')
  })

  it('returns debate for comparison input', () => {
    expect(detectMode('which is better microservices vs monolith')).toBe('debate')
    expect(detectMode('compare option A and option B')).toBe('debate')
    expect(detectMode('should I use React or Vue')).toBe('debate')
  })

  it('defaults to code_debug for unrecognized input', () => {
    expect(detectMode('hello there')).toBe('code_debug')
  })
})

describe('streamText', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  it('calls onChar with growing partial strings', () => {
    const onChar = jest.fn()
    const onDone = jest.fn()
    streamText('abc', onChar, onDone, 10)

    jest.advanceTimersByTime(10)
    expect(onChar).toHaveBeenLastCalledWith('a')
    jest.advanceTimersByTime(10)
    expect(onChar).toHaveBeenLastCalledWith('ab')
    jest.advanceTimersByTime(10)
    expect(onChar).toHaveBeenLastCalledWith('abc')
  })

  it('calls onDone after the last character', () => {
    const onDone = jest.fn()
    streamText('hi', jest.fn(), onDone, 10)
    jest.advanceTimersByTime(30)
    expect(onDone).toHaveBeenCalledTimes(1)
  })

  it('returns a cleanup function that stops streaming', () => {
    const onChar = jest.fn()
    const cleanup = streamText('hello', onChar, jest.fn(), 10)
    jest.advanceTimersByTime(10)
    cleanup()
    jest.advanceTimersByTime(100)
    expect(onChar).toHaveBeenCalledTimes(1)
  })
})
