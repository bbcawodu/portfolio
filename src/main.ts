import { mountPortfolio } from './app/index.ts';

if (typeof document !== 'undefined') {
  mountPortfolio(document.getElementById('app'));
}
