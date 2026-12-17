import { useEffect } from 'react';
import { config } from './config';
export const waLink = (message) => `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(message)}`;
export const useTitle = (title) => useEffect(() => { document.title = `${title} | ${config.brand}`; }, [title]);
