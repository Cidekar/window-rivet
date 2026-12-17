import { Kernel } from '../src/core/Kernel'
import { Receiver } from '../src/components/Receiver'

beforeEach(() => {
    console.warn = jest.fn()
    new Kernel().boot({ dispatcherOrigin: ['https://a.test'], receiverOrigin: 'https://a.test' })
})

// The browser delivers one MessageEvent to every window 'message' listener, so
// a shared event object is how two component instances see the same message.
function messageEvent(name) {
    return {
        origin: 'https://a.test',
        data: { event: name, message: 'payload' },
    }
}

describe('Message bubbling across component instances', () => {

    test('One message fires a listener once with a single receiver.', () => {
        const receiver = new Receiver()
        const callback = jest.fn()
        receiver.listen('confirm', callback)

        receiver.handler(messageEvent('confirm'))

        expect(callback).toHaveBeenCalledTimes(1)
    })

    test('One message fires a listener once with two receivers on the page.', () => {
        const first = new Receiver()
        const second = new Receiver()
        const callback = jest.fn()
        second.listen('confirm', callback)

        const event = messageEvent('confirm')
        first.handler(event)
        second.handler(event)

        expect(callback).toHaveBeenCalledTimes(1)
    })

    test('Separate messages each fire the listener.', () => {
        const receiver = new Receiver()
        const callback = jest.fn()
        receiver.listen('confirm', callback)

        receiver.handler(messageEvent('confirm'))
        receiver.handler(messageEvent('confirm'))

        expect(callback).toHaveBeenCalledTimes(2)
    })

    test('An event named after an inherited object key still fires.', () => {
        const receiver = new Receiver()
        const callback = jest.fn()
        receiver.listen('constructor', callback)

        receiver.handler(messageEvent('constructor'))

        expect(callback).toHaveBeenCalledTimes(1)
    })
})
