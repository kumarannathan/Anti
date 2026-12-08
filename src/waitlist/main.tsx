import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { captureAttribution } from '../lib/attribution';
import WaitlistApp from './WaitlistApp';
import '../tailwind.css';
import '../styles.css';
import '../home.css';
import './waitlist.css';

captureAttribution();

const root = document.getElementById('root');
if (!root) throw new Error('missing #root');
createRoot(root).render(<StrictMode><WaitlistApp /></StrictMode>);
