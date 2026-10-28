import { tr } from './i18n';
import { createRoot } from 'react-dom/client';
import { AppVersion } from './runtime/AppVersion';
import { KernelHost } from './KernelHost';
import './style.css';
createRoot(document.getElementById('root')!).render(<>
    <KernelHost />{' '}
    <span aria-label={tr('Application version')}>A2DEDITOR Web · {AppVersion.value}</span>
  </>);
