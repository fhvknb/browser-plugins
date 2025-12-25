import React from 'react';
import ReactDOM from 'react-dom/client';
import '../styles/globals.css'; // 引入全局样式
import './options.scss';
import Options from './Options';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <Options />
  </React.StrictMode>
);