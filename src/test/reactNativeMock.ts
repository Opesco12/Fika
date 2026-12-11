export const View = 'View';
export const Text = 'Text';
export const TextInput = 'TextInput';
export const Pressable = 'Pressable';

type StyleMap = Record<string, unknown>;

export const StyleSheet = {
  create: <T extends StyleMap>(styles: T): T => styles,
  flatten: (style: StyleMap | StyleMap[] | null | undefined): StyleMap => {
    if (Array.isArray(style)) return Object.assign({}, ...style);
    return style ?? {};
  },
  absoluteFill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
};

export const Platform = { OS: 'ios' as const };
