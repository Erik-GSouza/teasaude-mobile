import { View, StyleSheet } from "react-native";
import { Text } from "react-native-paper";
import { textoStatus } from "../screens/responsavel/agendamentoUtils";

const ESTILOS = {
  pendente: { fundo: "#FCEFC7", texto: "#7A5200" },
  agendada: { fundo: "#E1F1E9", texto: "#104D45" },
  recusada: { fundo: "#F8DCDC", texto: "#8A1F1F" },
  cancelada: { fundo: "#F8DCDC", texto: "#8A1F1F" },
  concluida: { fundo: "#E3E8EC", texto: "#33414A" },
};

export default function StatusChip({ status }) {
  const estilo = ESTILOS[status] ?? ESTILOS.concluida;

  return (
    <View style={[styles.chip, { backgroundColor: estilo.fundo }]}>
      <Text style={[styles.texto, { color: estilo.texto }]}>
        {textoStatus(status)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  texto: { fontSize: 13, fontWeight: "bold" },
});