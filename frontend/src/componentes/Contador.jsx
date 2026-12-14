import { useEffect, useRef, useState } from 'react';

export default function Contador({ valor, sufijo = '', duracion = 1400 }) {
  const ref = useRef(null);
  const [numero, setNumero] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let animacion;
    const iniciar = () => {
      const inicio = performance.now();
      const paso = (ahora) => {
        const progreso = Math.min((ahora - inicio) / duracion, 1);
        const suave = 1 - Math.pow(1 - progreso, 3);
        setNumero(Math.round(valor * suave));
        if (progreso < 1) animacion = requestAnimationFrame(paso);
      };
      animacion = requestAnimationFrame(paso);
    };
    if (!('IntersectionObserver' in window)) { setNumero(valor); return; }
    const observador = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { iniciar(); observador.disconnect(); }
    }, { threshold: 0.5 });
    observador.observe(el);
    return () => { observador.disconnect(); cancelAnimationFrame(animacion); };
  }, [valor, duracion]);

  return <span ref={ref}>{numero}{sufijo}</span>;
}
