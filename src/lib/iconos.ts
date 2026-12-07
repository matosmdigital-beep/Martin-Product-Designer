/** Trazos de los iconos de Figma (Icons, 16:2). Los nombres son los de Figma. */
export const TRAZOS = {
  'arrow-right': ['M5 12H19M13 18L19 12L13 6'],
  'arrow-up-right': ['M7 17L17 7M17 16V7H8'],
  'arrow-down': ['M12 5V19M18 13L12 19L6 13'],
  'arrow-left': ['M19 12H5M11 18L5 12L11 6'],
  menu: ['M4 8H20M4 16H20'],
  close: ['M6 6L18 18M18 6L6 18'],
  copy: [
    'M11 9H18C19.1 9 20 9.9 20 11V18C20 19.1 19.1 20 18 20H11C9.9 20 9 19.1 9 18V11C9 9.9 9.9 9 11 9Z',
    'M15 9V6C15 4.9 14.1 4 13 4H6C4.9 4 4 4.9 4 6V13C4 14.1 4.9 15 6 15H9',
  ],
  check: ['M5 12.5L9.5 17L19 7'],
  download: ['M12 4V15M17 10L12 15L7 10M5 20H19'],
  lock: [
    'M7 11H17C18.1 11 19 11.9 19 13V18C19 19.1 18.1 20 17 20H7C5.9 20 5 19.1 5 18V13C5 11.9 5.9 11 7 11Z',
    'M8 11V8C8 5.8 9.8 4 12 4C14.2 4 16 5.8 16 8V11',
  ],
} as const;

export type NombreIcono = keyof typeof TRAZOS;
