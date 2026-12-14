import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, guardarToken, borrarToken, obtenerToken } from '../servicios/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    async function verificarSesion() {
      if (!obtenerToken()) return setCargando(false);
      try {
        const datos = await api.get('/auth/perfil');
        setUsuario(datos.usuario);
      } catch {
        borrarToken();
      } finally {
        setCargando(false);
      }
    }
    verificarSesion();
  }, []);

  useEffect(() => {
    const alExpirar = () => {
      borrarToken();
      setUsuario(null);
    };
    window.addEventListener('miccos:sesion-expirada', alExpirar);
    return () => window.removeEventListener('miccos:sesion-expirada', alExpirar);
  }, []);

  const login = useCallback(async (datos) => {
    const respuesta = await api.post('/auth/login', datos, { auth: false });
    guardarToken(respuesta.token);
    setUsuario(respuesta.usuario);
    return respuesta.usuario;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
    }
    borrarToken();
    setUsuario(null);
  }, []);

  return <AuthContext.Provider value={{ usuario, cargando, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
