import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { Gallery } from './preview/Gallery.tsx';
import { PreviewTable } from './preview/PreviewTable.tsx';
import { th } from './th.ts';
import './theme.css';
import './styles.css';
import './table.css';

document.title = th.title;
const params = new URLSearchParams(window.location.search);
const devGallery = import.meta.env.DEV && params.has('gallery');
const previewParam = import.meta.env.DEV ? params.get('preview') : null;
const devMock = import.meta.env.DEV && params.has('mock');
const previewSeats = previewParam === null ? 0 : Math.min(5, Math.max(2, Number(previewParam) || 5));
const root = createRoot(document.getElementById('root')!);
if (!devMock) root.render(devGallery ? <Gallery /> : previewParam !== null ? <PreviewTable seats={previewSeats} /> : <App />);
// Dev only and loaded on demand, so neither the mock code nor mock.css reaches the production bundle.
if (devMock) void import('./mock/MockApp.tsx').then(({ MockApp }) => root.render(<MockApp />));
