import { defineConfig } from 'vite'
import { resolve } from 'node:path'
import postcssNesting from "postcss-nested";

export default defineConfig({
    css: {
        postcss: {
            plugins: [
                postcssNesting
            ],
        },
    },
    build: {
        rollupOptions: {
            input: {
                main: resolve(import.meta.dirname, 'index.html'),
                flowers: resolve(import.meta.dirname, 'flowers.html'),
                test: resolve(import.meta.dirname, 'test.html'),
                primitiveShape: resolve(import.meta.dirname, 'primitive-shape.html'),
            },
        },
    },
})
