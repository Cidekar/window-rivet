import { SystemHooks } from '../src/core/SystemHooks'
import { Configuration } from '../src/core/Configuration'

function resetHooks() {
    Configuration.putConfiguration('hooks', {})
    const hooks = Configuration.listConfiguration('hooks')
    for (const key of Object.keys(hooks)) {
        delete hooks[key]
    }
}

beforeEach(() => {
    console.warn = jest.fn()
    resetHooks()
})

describe('SystemHooks.boot and bind', () => {

    test('boot registers the created and mounted hooks.', () => {
        SystemHooks.boot()
        const hooks = Configuration.listConfiguration('hooks')
        expect(hooks.created).toBeDefined()
        expect(hooks.mounted).toBeDefined()
    })

    test('boot marks the created hook as run.', () => {
        SystemHooks.boot()
        expect(Configuration.listConfiguration('hooks').created.lifecycle).toBe(true)
    })

    test('A failure while binding a hook is logged and does not throw.', () => {
        const original = SystemHooks.register
        SystemHooks.register = () => { throw new Error('boom') }
        expect(() => SystemHooks.bind()).not.toThrow()
        expect(console.warn).toHaveBeenCalled()
        SystemHooks.register = original
    })
})

describe('SystemHooks.register', () => {

    test('A new hook is recorded with its lifecycle and lineage.', () => {
        SystemHooks.register('alpha', () => {}, 'register')
        const hook = Configuration.listConfiguration('hooks').alpha
        expect(hook.lifecycle).toBe('register')
        expect(hook.lineage).toEqual(['register'])
    })

    test('Registering an existing hook updates it and extends its lineage.', () => {
        SystemHooks.register('alpha', () => {}, 'register')
        SystemHooks.register('alpha', () => {}, 'ready')
        const hook = Configuration.listConfiguration('hooks').alpha
        expect(hook.lifecycle).toBe('ready')
        expect(hook.lineage).toEqual(['register', 'ready'])
    })

    test('A failure while registering is logged and does not throw.', () => {
        const original = Configuration.listConfiguration
        Configuration.listConfiguration = () => { throw new Error('boom') }
        expect(() => SystemHooks.register('alpha', () => {})).not.toThrow()
        expect(console.warn).toHaveBeenCalled()
        Configuration.listConfiguration = original
    })
})

describe('SystemHooks.call', () => {

    test('A hook callback runs when the hook is called.', () => {
        const callback = jest.fn()
        SystemHooks.register('alpha', callback, 'register')
        SystemHooks.call('alpha')
        expect(callback).toHaveBeenCalled()
    })

    test('A hook with no callback is still marked ready.', () => {
        SystemHooks.register('alpha', null, 'register')
        SystemHooks.call('alpha')
        const hook = Configuration.listConfiguration('hooks').alpha
        expect(hook.lifecycle).toBe(true)
        expect(hook.lineage).toContain('ready')
    })

    test('Calling an unknown hook does nothing and does not throw.', () => {
        expect(() => SystemHooks.call('missing')).not.toThrow()
        expect(Configuration.listConfiguration('hooks').missing).toBeUndefined()
    })
})

describe('SystemHooks.ready', () => {

    test('The system is ready once created and mounted have run.', () => {
        SystemHooks.register('created', () => {}, 'register')
        SystemHooks.register('mounted', () => {}, 'register')
        SystemHooks.call('created')
        SystemHooks.call('mounted')
        expect(SystemHooks.ready()).toBe(true)
    })

    test('The system is not ready when the hooks store is empty.', () => {
        const original = Configuration.listConfiguration
        Configuration.listConfiguration = () => undefined
        expect(SystemHooks.ready()).toBe(false)
        Configuration.listConfiguration = original
    })
})
