import 'styled-components'
import type { AppTheme } from './styles/theme.ts'

declare module 'styled-components' {
  export interface DefaultTheme extends AppTheme {}
}
