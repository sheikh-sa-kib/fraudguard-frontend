import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { runnerImport, type Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

/** Writes every page's skeleton into index.html, so there is something to see before any script has downloaded. */
const skeletons = (): Plugin => ({
  name: 'skeletons',
  transformIndexHtml: async (html) => {
    const { module } = await runnerImport<{ SCREENS: { pattern: string; element: ReactElement }[] }>('./src/components/Skeletons.tsx')
    const templates = module.SCREENS.map(({ pattern, element }) => `<template data-path="${pattern}">${renderToStaticMarkup(element)}</template>`)
    return html.replace('<!--skeletons-->', () => templates.join('\n    '))
  },
})

export default defineConfig({
  plugins: [react(), tailwindcss(), skeletons()],
  test: { include: ['src/**/*.test.ts'] },
})
