import { MD3LightTheme } from "react-native-paper";

export const cores = {
  botao: "#0E746A",
  titulo: "#104D45",
  texto: "#192F34",
  destaque: "#E1F1E9",
  fundo: "#F6F8F5",
  cartao: "#FFFFFF",
};

export const tema = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: cores.botao,
    onPrimary: "#FFFFFF",
    primaryContainer: cores.destaque,
    onPrimaryContainer: cores.titulo,
    secondary: cores.botao,
    secondaryContainer: cores.destaque,
    onSecondaryContainer: cores.titulo,
    background: cores.fundo,
    surface: cores.cartao,
    surfaceVariant: cores.destaque,
    onSurface: cores.texto,
    onBackground: cores.texto,
    outline: "#6B8F88",
    elevation: {
      ...MD3LightTheme.colors.elevation,
      level1: cores.cartao,
      level2: cores.cartao,
      level3: cores.cartao,
    },
  },
};