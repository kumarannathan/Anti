import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import AdminWaitlistApp from './AdminWaitlistApp';
import '../tailwind.css';
import '../styles.css';
import '../home.css';
import './adminWaitlist.css';

const root = document.getElementById('root');
if (!root) throw new Error('missing #root');
createRoot(root).render(<StrictMode><AdminWaitlistApp /></StrictMode>);
