import { View, StyleSheet } from "react-native";
import { Text } from "react-native-paper";
import { cores } from "../tema";

export default function Marca({ tamanho = 40, claro = false }) {
  return (
    <View style={styles.linha}>
      <View
        style={[
          styles.quadrado,
          {
            width: tamanho,
            height: tamanho,
            borderRadius: tamanho * 0.28,
          },
        ]}
      >
        <Text style={[styles.t, { fontSize: tamanho * 0.5 }]}>T.</Text>
      </View>
      <Text
        style={[
          styles.nome,
          { fontSize: tamanho * 0.5, color: claro ? "#FFFFFF" : cores.titulo },
        ]}
      >
        TeaSaude
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: "row", alignItems: "center", gap: 10 },
  quadrado: {
    backgroundColor: cores.botao,
    alignItems: "center",
    justifyContent: "center",
  },
  t: { color: "#FFFFFF", fontWeight: "bold" },
  nome: { fontWeight: "bold" },
});