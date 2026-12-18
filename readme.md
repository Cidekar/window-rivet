<p align="center"><img src="https://user-images.githubusercontent.com/4164072/69190577-ad0c9a80-0aee-11ea-923e-b90f28883be9.png" width="540" height="325"></p>

<p align="center"><a href="https://github.com/cidekar/window-rivet/actions/workflows/ci.yml"><img src="https://github.com/cidekar/window-rivet/actions/workflows/ci.yml/badge.svg"></a>&nbsp;<img src="https://img.shields.io/badge/License-Apache%202.0-brightgreen">&nbsp;<img src="https://img.shields.io/badge/npm-latest-blue.svg?maxAge=2592000"></p>

# Window Rivet

Window Rivet is a zero-dependency library for cross-origin messaging between windows. It wraps the browser's postMessage API in a simple dispatcher/receiver model where one window dispatches an event, another listens for it, and an origin whitelist determines which senders are trusted. As the name suggests, it rivets two separate domains together through a single trusted channel.

## Install

    npm install @cidekar/window-rivet

## Develop

    npm install
    npm run build    # bundle to dist/
    npm test         # jest
    npm run lint     # eslint src

## How it works: the postMessage API

Browsers block two pages from different sites from reading each other's code. If your page opens an iframe or popup from another domain, neither side can touch the other's variables or functions. This is the browser's Same-Origin Policy, and it protects users.

So the two pages need a safe way to talk. The browser gives one: `postMessage`. One page sends a message. The other page listens for a `message` event and reads it. Each message carries the sender's address (its `origin`), so the receiver can decide whom to trust.

Window Rivet wraps this. You `boot` a receiver with a list of trusted origins, then `dispatch` events to a target.

### Trusting origins

The `dispatcherOrigin` whitelist decides which senders Rivet accepts. A message from any other origin is dropped before your handler runs.

    rivet.boot({ dispatcherOrigin: ['https://app.example.com'] }); // exact match
    rivet.boot({ dispatcherOrigin: '*' });   // trusts EVERY origin — avoid
    rivet.boot({ dispatcherOrigin: ['*'] }); // matches NOTHING — not a wildcard

Only the bare string `'*'` is a wildcard. An array `['*']` is an exact-match list, so it matches no real origin. Always set an exact origin in production.

## Documentation
### Usage
#### One-way messaging between a privileged and non-privileged domain:

Domain A
```js
    const Rivet = require('@cidekar/rivet')

    // New-up an instance if rivet 
    const rivet = new rivet()
    
    // New-up the dispatcher
    const dispatcher = new rivet.dispatcher();

    // Dispatch single message from domain A.
    dispatcher.message({
        event: 'confirm', 
        message: 'Did you get my message?',
    });
```

Domain B
```js
    const Rivet = require('@cidekar/rivet')

    // New-up an instance if rivet 
    const rivet = new rivet()

    // New-up the receiver
    const receiver = new rivet.receiver();

    // Receive a message on domain B.
    receiver.listen('confirm', function(event){
        //... Handle message 
        // event.messageEvent.data
    });
```

#### Bidirectional messaging between a privileged and non-privileged domain:

Domain A
```js
    const Rivet = require('@cidekar/rivet')

    // New-up an instance if rivet 
    const rivet = new rivet()
    
    // New-up the dispatcher
    const dispatcher = new rivet.dispatcher();

    // Receive a message from domain B.
    dispatcher.listen('response', function (event) {
        //... handle the reply 
        // event.messageEvent.data
    })

    // Dispatch a message from domain A.
    dispatcher.message({
        event: 'confirm', 
        message: 'Did you get my message?',
    });
```

Domain B
```js
    const Rivet = require('@cidekar/rivet')

    // New-up an instance of rivet 
    const rivet = new rivet()

    // New-up the receiver
    const receiver = new rivet.receiver();

    // A Simple reply function
    function reply(response, event) {
        receiver.message(response, event)
    }

    // Receive a message from domain A and reply.
    receiver.listen('confirm', function(event){
        reply({
            event: 'response',
            message: 'Yes. Thank you for asking!',
        })
    });

```
#### What version should a developer use?
Window Rivet is compiled for use in the browser and Node. To find the right version for your use case take a look at the [build files definition table](/dist/).

## API

### Configuration
| Name              | Argument  |  Default    | Description   |                                  
| ----------------- | --------  | ---------- | ------------- |
| Dispatcher Origin | ```dispatcherOrigin``` | ```[]```| Whitelist of trusted Dispatcher origins. Use an exact origin such as ```['https://app.example.com']```. The bare string ```'*'``` trusts every origin; the array ```['*']``` is an exact-match list and matches no real origin. |
| Receiver Origin   | ```receiverOrigin```   | ```[]```| Whitelist of trusted Receiver origins. Use an exact origin. The bare string ```'*'``` trusts every origin; the array ```['*']``` matches no real origin. |
| Warning Origin    |  ```warningOrigin```   | ```true``` | Display configuration waring in console  |
| Silent            | ```silent```           | ```false``` | Display all cross-origin communication between Window objects in console.       |

### Components
| Type           | [Newable](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new) | Description |
| -------------  | ------------- | -------- |
| Dispatcher     | X | Create, serialize, and transfer messages. |
| Receiver       | X |Listen, validate, and handel messages. |

### Methods
| Name           | Argument   | Description   | 
| -------------  | ---------- | ------------- |
| Message        |  ```{ event: string, message: string, array, or object }``` | Send a message to a component.  |
| Listen         |  ```{ event: string, message: string, array, or object }```    | Listen for a message from a component. |

### Hooks
| Type           | Life Cycle | Description   | 
| -------------  | ------------- | ------------- |
| Created        |  Register and Ready | System startup, prepare to enter, record, and processed a configuration.              |
| Mounted        |  Register and Ready | System has completely processed the configuration and ready for communication.            |
| Dispatcher     |  Boot, Register, and Ready | The dispatcher is booted, registered into the system, and ready for communication.            |
| Receiver     |  Boot, Register, and Ready | The dispatcher is booted, registered into the system, and ready for communication.            |


#### System Life Cycle
- Kernel is loaded executing a thin bootloader layer initializing the system.
- System hooks are created, components set into a ready state, and system is mounted to a domain.
- A new instance of the Dispatcher and Receiver are created returning methods for bidirectional communication bound to each domain Window object.
- A Dispatcher message is serialized and sent to a Receiver.
- The Receiver receives the message and validates the origin and shape. 
- Authorized messages are synchronously dispatched to the Window firing a callback function with the message from the Dispatcher.
- The Receiver sends a reply to the Dispatcher with a serialized message.

Multiple component instances may share one page. Each message fires a listener once, regardless of how many instances are mounted.

#### Documentation
View our documentation by running the TypeDoc generator:

```bash
    $ npm run docs
```       
## License
Copyright 2026 Cidekar, LLC. All rights reserved.

[Apache License 2.0](./license.md)