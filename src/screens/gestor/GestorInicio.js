import { View, StyleSheet } from "react-native";
import { Text, Button } from "react-native-paper";

export default function GestorInicio({ navigation, sessao, onSair }) {
  return (
    <View style={styles.container}>
      <Text variant="headlineMedium">Área do Gestor</Text>

      <Button
        mode="contained"
        onPress={() => navigation.navigate("AgendaGestor")}
      >
        Solicitações e agenda
      </Button>

      <Button
        mode="contained"
        onPress={() => navigation.navigate("ProfissionaisGestor")}
      >
        Profissionais
      </Button>

      <Button mode="outlined" onPress={onSair}>
        Sair
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    gap: 16,
  },
});