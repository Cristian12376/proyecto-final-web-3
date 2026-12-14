export const negocio = {
  nombre: 'Miccos',
  fundada: 2024,
  direccion: 'Av. Principal #123, La Paz, Bolivia',
  telefono: '+591 70000000',
  whatsapp: '59170000000',
  email: 'contacto@miccos.com',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Av.+Principal+123+La+Paz+Bolivia',
  horario: [
    { dias: 'Lunes a Domingo', horas: '10:00 – 22:00' },
  ],
  redes: [
    { icono: 'bi-instagram', nombre: 'Instagram', url: '#' },
    { icono: 'bi-facebook', nombre: 'Facebook', url: '#' },
    { icono: 'bi-tiktok', nombre: 'TikTok', url: '#' },
  ],
};

export const EMOJI_CATEGORIA = {
  'Platos principales': '🍖',
  Sopas: '🍲',
  'Salteñas y desayunos': '🥟',
  Bebidas: '🥤',
  Postres: '🍨',
};
export const emojiDe = (categoria) => EMOJI_CATEGORIA[categoria] || '🍽️';
