import React from 'react';
import {createRoot} from 'react-dom/client';
import '@fontsource/im-fell-english/latin-400.css';
import '@fontsource/im-fell-english-sc/latin-400.css';
import './estilos.css';
import App, {HojaPdf} from './App.jsx';

createRoot(document.getElementById('root')).render(new URLSearchParams(location.search).has('pdf') ? <HojaPdf /> : <App />);
