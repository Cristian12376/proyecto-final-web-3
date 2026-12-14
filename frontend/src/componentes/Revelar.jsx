import { useEffect, useRef, useState } from 'react';

export default function Revelar({ children, retraso = 0, desde = 'abajo', className = '', as: Etiqueta = 'div' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) return setVisible(true);
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          setVisible(true);
          observador.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  return (
    <Etiqueta
      ref={ref}
      className={`revelar desde-${desde} ${visible ? 'visible' : ''} ${className}`}
      style={{ animationDelay: `${retraso}ms` }}
    >
      {children}
    </Etiqueta>
  );
}
