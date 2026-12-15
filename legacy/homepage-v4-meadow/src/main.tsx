import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';
import './styles/world.css';   // the sunset-meadow layer — loaded last, it refines everything above

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
