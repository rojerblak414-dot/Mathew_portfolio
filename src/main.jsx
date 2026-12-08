import { createRoot } from 'react-dom/client';
import Lanyard from '../Lanyard.jsx';

const mount = document.getElementById('lanyardMount');

if (mount) {
  createRoot(mount).render(
    <Lanyard frontImage="/front.png" backImage="/back.png" />
  );
}
