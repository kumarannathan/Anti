import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import CommunityApp from './CommunityApp';
import { Provider, boot } from './store';
import { Loading } from './ui';
import { captureAttribution } from '../lib/attribution';
import '../tailwind.css';
import '../styles.css';
import '../home.css';
import './community.css';

captureAttribution();

const root = document.getElementById('root');
if (!root) throw new Error('missing #root');
const app = createRoot(root);
app.render(<div className="an cm"><Loading /></div>);
boot().then(({ backend, previewWhy }) => app.render(<StrictMode><Provider backend={backend} previewWhy={previewWhy}><CommunityApp /></Provider></StrictMode>));
