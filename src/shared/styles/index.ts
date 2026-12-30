import { BASE_RESET_CSS } from '@build-once-spa/app-boot/styles';
import {
  SBC_CINEMA_SHELL_CSS,
  SBC_DESIGN_TOKENS,
  SBC_INTERACTIVE_CSS,
  SBC_MOTION_CSS,
  SBC_MOTION_KEYFRAMES_CSS,
  SBC_SURFACES_CSS,
} from '@openwebclient/ui-tokens';
import { PORTFOLIO_BRIEF_AND_DIAGRAM_STYLES } from './briefAndDiagramStyles.ts';
import { PORTFOLIO_CHROME_STYLES } from './chromeStyles.ts';
import { PORTFOLIO_CRAFT_STYLES } from './craftStyles.ts';
import { PORTFOLIO_DIAGRAM_THEME_TOKENS } from './diagramThemeTokens.ts';
import { PORTFOLIO_DISPLAY_MATRIX_STYLES } from './displayMatrixStyles.ts';
import { PORTFOLIO_INSPECTOR_STYLES } from './inspectorStyles.ts';
import { PORTFOLIO_LAYOUT_STYLES } from './layoutStyles.ts';
import { PORTFOLIO_PERSONA_LENS_STYLES } from './personaLensStyles.ts';
import { PORTFOLIO_PERSPECTIVE_STYLES } from './perspectiveStyles.ts';
import { PORTFOLIO_SECTION_CARD_STYLES } from './sectionCardStyles.ts';
import { PORTFOLIO_SECTION_STYLES } from './sectionStyles.ts';
import { PORTFOLIO_SHELL_STYLES } from './shellStyles.ts';
import { PORTFOLIO_THEME_STYLES } from './themeStyles.ts';

/** Combined stylesheet injected into the platform-agnostic portfolio document. */
export const PORTFOLIO_ALL_STYLES = [
  BASE_RESET_CSS,
  SBC_DESIGN_TOKENS,
  SBC_INTERACTIVE_CSS,
  SBC_SURFACES_CSS,
  SBC_MOTION_CSS,
  SBC_MOTION_KEYFRAMES_CSS,
  SBC_CINEMA_SHELL_CSS,
  PORTFOLIO_THEME_STYLES,
  PORTFOLIO_DIAGRAM_THEME_TOKENS,
  PORTFOLIO_CHROME_STYLES,
  PORTFOLIO_SHELL_STYLES,
  PORTFOLIO_LAYOUT_STYLES,
  PORTFOLIO_SECTION_CARD_STYLES,
  PORTFOLIO_SECTION_STYLES,
  PORTFOLIO_BRIEF_AND_DIAGRAM_STYLES,
  PORTFOLIO_DISPLAY_MATRIX_STYLES,
  PORTFOLIO_PERSONA_LENS_STYLES,
  PORTFOLIO_PERSPECTIVE_STYLES,
  PORTFOLIO_INSPECTOR_STYLES,
  PORTFOLIO_CRAFT_STYLES,
].join('\n');
