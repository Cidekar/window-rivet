import { Kernel } from '../src/core/Kernel'
import { Configuration } from '../src/core/Configuration'
import { Dispatcher } from '../src/components/Dispatcher'
import { Receiver } from '../src/components/Receiver'
import { log } from '../src/core/logger'

beforeEach(() => {
    console.warn = jest.fn()
})

describe('Kernel security concern checks', () => {

    test('Wildcard dispatcher origin logs a warning.', () => {
        new Kernel().boot({ dispatcherOrigin: '*' })
        expect(console.warn).toHaveBeenCalled()
    })

    test('Exact origins do not log a security warning.', () => {
        new Kernel().boot({ dispatcherOrigin: 'https://a.test', receiverOrigin: 'https://b.test' })
        expect(console.warn).not.toHaveBeenCalled()
    })
})

describe('Configuration', () => {

    test('getConfiguration with no key returns an empty object.', () => {
        expect(Configuration.getConfiguration()).toEqual({})
    })

    test('getConfiguration returns a stored value by key.', () => {
        new Kernel().boot({ dispatcherOrigin: 'https://a.test' })
        expect(Configuration.getConfiguration('dispatcherOrigin')).toBe('https://a.test')
    })

    test('setConfiguration returns true on success.', () => {
        expect(new Kernel().setConfiguration({ silent: false })).toBe(true)
    })
})

describe('logger', () => {

    test('log writes to console.warn when not silent.', () => {
        new Kernel().boot({ silent: false, dispatcherOrigin: 'https://a.test' })
        log('message')
        expect(console.warn).toHaveBeenCalledWith('message')
    })

    test('log is suppressed when silent is true.', () => {
        new Kernel().boot({ silent: true, dispatcherOrigin: 'https://a.test' })
        console.warn.mockClear()
        log('message')
        expect(console.warn).not.toHaveBeenCalled()
    })
})

describe('ComponentBase.message guards', () => {

    beforeEach(() => {
        new Kernel().boot({ dispatcherOrigin: 'https://a.test', receiverOrigin: 'https://a.test' })
    })

    test('A dispatch with no payload is logged and does not throw.', () => {
        const dispatcher = new Dispatcher()
        expect(() => dispatcher.message(undefined)).not.toThrow()
        expect(console.warn).toHaveBeenCalled()
    })

    test('A dispatch without an event name is logged and does not throw.', () => {
        const dispatcher = new Dispatcher()
        expect(() => dispatcher.message({ message: 'no event key' })).not.toThrow()
        expect(console.warn).toHaveBeenCalled()
    })

    test('A dispatch with a payload posts to the target.', () => {
        const dispatcher = new Dispatcher()
        dispatcher.target = { postMessage: jest.fn() }
        dispatcher.message({ event: 'confirm', message: 'ok' })
        expect(dispatcher.target.postMessage).toHaveBeenCalled()
    })

    test('A reply posts back to the originating source.', () => {
        const receiver = new Receiver()
        const source = { postMessage: jest.fn() }
        const event = { messageEvent: { source: source, origin: 'https://a.test' } }
        receiver.message({ event: 'response', message: 'ok' }, event)
        expect(source.postMessage).toHaveBeenCalled()
    })
})

describe('ComponentBase.trusted', () => {

    test('A whitelisted origin is trusted.', () => {
        new Kernel().boot({ dispatcherOrigin: ['https://a.test'], receiverOrigin: 'https://a.test' })
        expect(new Receiver().trusted('https://a.test')).toBe(true)
    })

    test('An origin absent from the whitelist is not trusted.', () => {
        new Kernel().boot({ dispatcherOrigin: ['https://a.test'], receiverOrigin: 'https://a.test' })
        expect(new Receiver().trusted('https://evil.test')).toBe(false)
    })

    test('A wildcard origin trusts any sender.', () => {
        new Kernel().boot({ dispatcherOrigin: '*' })
        expect(new Receiver().trusted('https://anything.test')).toBe(true)
    })
})
