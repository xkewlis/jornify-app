// Tokens de la colección "Bosque" del Figma (Jornify · App v7). El acento (coral) es el de por defecto:
// el usuario puede cambiarlo en Perfil, ver accents.ts.
export const palette = {
  light: {
    bg: '#FFFFFF',
    surface: '#FFFFFF',
    line: '#ECECEF',
    muted: '#F4F4F5',
    text: '#18181B',
    text2: '#71717A',
    accent: '#E5574C',
    accentSoft: '#FDEEEC',
    accentInk: '#B42A20',
    onAccent: '#FFFFFF',
    working: '#E5574C',
    lunch: '#E39A2F',
    away: '#4F78A8',
    done: '#2B2B2E',
    idle: '#8A8F98',
    backdrop: 'rgba(0,0,0,0.45)',
  },
  dark: {
    bg: '#0F0F11',
    surface: '#18181B',
    line: '#27272A',
    muted: '#222226',
    text: '#F4F4F5',
    text2: '#A1A1AA',
    accent: '#EF7A70',
    accentSoft: '#2E1A18',
    accentInk: '#F6A79F',
    onAccent: '#1C0B09',
    working: '#EF7A70',
    lunch: '#F0B35A',
    away: '#7EA2CC',
    done: '#D4D4D8',
    idle: '#8A8F98',
    backdrop: 'rgba(0,0,0,0.6)',
  },
} as const;

export type Colors = { [K in keyof (typeof palette)['light']]: string };
