import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { th } from './th.ts';
import './styles.css';

document.title = th.title;
createRoot(document.getElementById('root')!).render(<App />);
