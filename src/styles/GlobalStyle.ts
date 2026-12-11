import { createGlobalStyle } from 'styled-components'
import { themeTransition } from './theme.ts'

export const GlobalStyle = createGlobalStyle`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  :root {
    color-scheme: ${({ theme }) => theme.colorScheme};
  }

  body {
    margin: 0;
    font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
    background: ${({ theme }) => theme.pageBg};
    color: ${({ theme }) => theme.text};
    transition: ${themeTransition};
  }
`
