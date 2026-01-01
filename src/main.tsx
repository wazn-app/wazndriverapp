/**
 * WAZN Driver App - Vite/Web Entry Point
 *
 * This is the main entry point for the Vite web build.
 * It imports the existing App.tsx and renders it to the DOM.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '../App';
import './index.css'; // Import Tailwind CSS
import './services/i18n'; // Initialize i18n

// Get the root element from index.html
const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element not found. Make sure index.html has a div with id="root"');
}

// Create a React root and render the App
const root = ReactDOM.createRoot(rootElement);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Enable Fast Refresh during development
if (import.meta.env.DEV) {
  // Vite includes Fast Refresh by default for React
  console.log('Vite Fast Refresh is enabled');
}
