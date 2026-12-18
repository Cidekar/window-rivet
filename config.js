import { readFileSync } from 'fs'
import { babel } from '@rollup/plugin-babel'
import cleanup from 'rollup-plugin-cleanup'
import terser from '@rollup/plugin-terser'
import replace from '@rollup/plugin-replace'
import commonjs from '@rollup/plugin-commonjs'
import { nodeResolve } from '@rollup/plugin-node-resolve'
import json from '@rollup/plugin-json'
import typescript from '@rollup/plugin-typescript'

const packageConfig = JSON.parse(readFileSync('./package.json', 'utf8'))

const banner =
    '/**!\n' +
    ' * ' + packageConfig.name + ' version ' + packageConfig.version + '\n' +
    ' * Copyright ' + new Date().getFullYear() + ' ' + packageConfig.author + '\n' +
    ' * @license Released under the ' + packageConfig.license + ' license.\n' +
    ' */'

const name = 'window-rivet'
const input = 'src/platform/web/entry-web.js'

function plugins() {
    return [
        typescript({ target: 'es5', outDir: './dist', declaration: false }),
        replace({
            preventAssignment: true,
            'process.env.NODE_ENV': '"production"',
            '__VERSION__': packageConfig.version,
            '__BUILD_FORMAT__': 'umd',
        }),
        nodeResolve({ browser: true, preferBuiltins: true }),
        commonjs(),
        json({ include: 'node_modules/**' }),
        babel({ babelHelpers: 'bundled', exclude: 'node_modules/**' }),
        cleanup(),
    ]
}

export default [
    {
        input,
        output: { file: `dist/${name}-umd.js`, format: 'umd', name: 'rivet', banner, sourcemap: 'inline' },
        plugins: plugins(),
    },
    {
        input,
        output: { file: `dist/${name}-umd-min.js`, format: 'umd', name: 'rivet', banner, sourcemap: 'inline' },
        plugins: plugins().concat([terser({ compress: { drop_console: true }, format: { comments: /@preserve|@license|@cc_on/i } })]),
    },
    {
        input,
        output: { file: `dist/${name}-es.js`, format: 'es', banner, sourcemap: 'inline' },
        plugins: plugins(),
    },
]
