import { View, StyleSheet } from "react-native";
import { Text, Button } from "react-native-paper";

export default function ResponsavelInicio({ navigation, onSair }) {
  return (
    <View style={styles.container}>
      <Text variant="headlineMedium">Área do Responsável</Text>

      <Button
        mode="contained"
        onPress={() => navigation.navigate("BuscarProfissionais")}
      >
        Buscar profissionais
      </Button>

      <Button
        mode="contained"
        onPress={() => navigation.navigate("MinhaFamilia")}
      >
        Minha família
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
