import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { InfoApp } from './InfoApp';
import '../tailwind.css';
import '../styles.css';
import '../home.css';
import './info.css';

const root = document.getElementById('root');
if (!root) throw new Error('missing #root');
createRoot(root).render(<StrictMode><InfoApp kind="compare" /></StrictMode>);
