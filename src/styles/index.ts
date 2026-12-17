import { PORTFOLIO_BRIEF_AND_DIAGRAM_STYLES } from './briefAndDiagramStyles.ts';
import { PORTFOLIO_LAYOUT_STYLES } from './layoutStyles.ts';
import { PORTFOLIO_SECTION_STYLES } from './sectionStyles.ts';
import { PORTFOLIO_THEME_STYLES } from './themeStyles.ts';

export const PORTFOLIO_ALL_STYLES = [
  PORTFOLIO_THEME_STYLES,
  PORTFOLIO_LAYOUT_STYLES,
  PORTFOLIO_SECTION_STYLES,
  PORTFOLIO_BRIEF_AND_DIAGRAM_STYLES,
].join('\n');
