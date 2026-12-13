import { useEffect, useState } from 'react';

// A custom hook = useState that also remembers its value in localStorage.
// Same API as useState:  const [cart, setCart] = useLocalStorage('cart', []);
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      return saved ?? initialValue;
    } catch {
      return initialValue;
    }
  });

  // Runs after every change of `value` -> keeps the browser copy in sync.
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full / blocked */ }
  }, [key, value]);

  return [value, setValue];
}
