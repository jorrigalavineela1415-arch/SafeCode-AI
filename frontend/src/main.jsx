import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AppProvider } from './context/AppContext';
import ToastViewport from './components/ui/ToastViewport';
import './components/charts/chartSetup';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AppProvider>
        <App />
        <ToastViewport />
      </AppProvider>
    </BrowserRouter>
  </React.StrictMode>
);
