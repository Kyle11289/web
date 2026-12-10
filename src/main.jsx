import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './editorial.css';
import App from './App.jsx';
import './typography.css';
import './freedom-mood.css';
import './designly-editorial.css';

// Fragment navigation owns the initial position; browser restoration otherwise
// restores the previous section after React has already aligned the deep link.
history.scrollRestoration = 'manual';
createRoot(document.getElementById('root')).render(<App />);
