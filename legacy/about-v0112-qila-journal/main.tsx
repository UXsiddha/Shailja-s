import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/base.css';
import './styles/nav.css';
import './styles/sections.css';
import './styles/qila.css';
import './styles/journal.css';
import './styles/boarding.css';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
