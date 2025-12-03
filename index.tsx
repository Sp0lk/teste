
import React from 'react';
import ReactDOM from 'react-dom/client';
import Dashboard from './app/dashboard/page';
import './app/globals.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <Dashboard />
  </React.StrictMode>
);
