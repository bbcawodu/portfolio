import type { PortfolioPageId } from '../shared/types.ts';
import { renderHomePage } from '../routes/home/index.ts';
import { renderImpactPage } from '../routes/impact/index.ts';
import { renderSystemsPage } from '../routes/systems/index.ts';
import { renderToolingPage } from '../routes/tooling/index.ts';
import { renderPackagesPage } from '../routes/packages/index.ts';
import { renderSkillsPage } from '../routes/skills/index.ts';

/** Renders the main landmark body for the active portfolio route. */
export function renderActivePageBody(
  pageId: PortfolioPageId,
  basePath: string,
  isFile: boolean,
): string {
  if (pageId === 'home') return renderHomePage(basePath, isFile);
  if (pageId === 'impact') return renderImpactPage(basePath);
  if (pageId === 'systems') return renderSystemsPage(basePath);
  if (pageId === 'tooling') return renderToolingPage();
  if (pageId === 'packages') return renderPackagesPage();
  return renderSkillsPage(basePath);
}
