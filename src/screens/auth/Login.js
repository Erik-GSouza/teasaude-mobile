import { StyleSheet, View } from 'react-native';
import { Text, Button } from 'react-native-paper';

export default function Login({ navigation }) {
  return (
    <View style={styles.container}>
      <Text variant="headlineLarge">TeaSaude</Text>

      <Text>Teste de navegação</Text>

      <Button
        mode="contained"
        onPress={() => navigation.navigate('ResponsavelInicio')}
      >
        Responsável
      </Button>

      <Button
        mode="contained"
        onPress={() => navigation.navigate('MedicoInicio')}
      >
        Médico
      </Button>

      <Button
        mode="contained"
        onPress={() => navigation.navigate('GestorInicio')}
      >
        Gestor
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
});