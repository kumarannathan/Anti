import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import DocsApp from './DocsApp';
import { captureAttribution } from '../lib/attribution';
import '../styles.css';
import './docs.css';

captureAttribution();

const root = document.getElementById('root');
if (!root) throw new Error('missing #root');
createRoot(root).render(<StrictMode><DocsApp /></StrictMode>);
