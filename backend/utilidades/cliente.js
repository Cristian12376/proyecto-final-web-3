
export function obtenerIp(req) {
  let ip = req.ip || req.socket?.remoteAddress || 'desconocida';
  if (ip === '::1') ip = '127.0.0.1';
  return ip.replace('::ffff:', '');
}

export function obtenerNavegador(req) {
  const ua = req.headers['user-agent'] || '';
  if (!ua) return 'Desconocido';

  const navegadores = [
    [/Edg(?:e|A|iOS)?\/([\d.]+)/, 'Edge'],
    [/OPR\/([\d.]+)/, 'Opera'],
    [/Firefox\/([\d.]+)/, 'Firefox'],
    [/(?:Chrome|CriOS)\/([\d.]+)/, 'Chrome'],
    [/Version\/([\d.]+).*Safari/, 'Safari'],
  ];
  let navegador = 'Otro';
  for (const [regex, nombre] of navegadores) {
    const m = ua.match(regex);
    if (m) {
      navegador = `${nombre} ${m[1].split('.')[0]}`;
      break;
    }
  }

  let so = 'SO desconocido';
  if (/Windows/i.test(ua)) so = 'Windows';
  else if (/Android/i.test(ua)) so = 'Android';
  else if (/iPhone|iPad|iOS/i.test(ua)) so = 'iOS';
  else if (/Mac OS X/i.test(ua)) so = 'macOS';
  else if (/Linux/i.test(ua)) so = 'Linux';

  return `${navegador} / ${so}`.slice(0, 120);
}
