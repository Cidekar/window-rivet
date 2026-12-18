## The build files, demystified:

| File Name                   | Type       | Log Messages | Minified | Environment | Source Map    |
| --------------------------- | ---------- | ------------ | -------- | ----------- | ------------- |
| **window-rivet-es.js**      | ES         | True         | False    | Node        | External .map |
| **window-rivet-umd.js**     | UMD        | True         | False    | Browser     | External .map |
| **window-rivet-umd-min.js** | UMD        | False        | True     | Browser     | None          |

The `es` and `umd` bundles ship an external `.map` source map for debugging; the minified `umd-min` bundle ships no source map.