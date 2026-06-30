import React from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min'; // cho dropdown/collapse
import '@fortawesome/fontawesome-free/css/all.min.css'; // icon bundle cục bộ — không phụ thuộc CDN (tránh hỏng icon khi offline)
import './index.css';
import './theme.css'; // lớp giao diện AutoCare — nạp sau Bootstrap để ghi đè
import App from './App';
import reportWebVitals from './reportWebVitals';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

reportWebVitals();
