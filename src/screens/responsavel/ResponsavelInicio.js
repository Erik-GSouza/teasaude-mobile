import { useCallback, useState } from "react";
import { View, StyleSheet } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Text, Button, Card } from "react-native-paper";

import { apiRequest } from "../../services/api";
import { proximaConfirmada, formatarDataHora } from "./agendamentoUtils";

export default function ResponsavelInicio({ navigation, sessao, onSair }) {
  const [proxima, setProxima] = useState(null);

  useFocusEffect(
    useCallback(() => {
      async function carregarLembrete() {
        try {
          const resposta = await apiRequest("/agendamentos/meus", {
            token: sessao.token,
          });
          const lista = Array.isArray(resposta?.agendamentos)
            ? resposta.agendamentos
            : [];
          setProxima(proximaConfirmada(lista));
        } catch (error) {
          setProxima(null);
        }
      }

      carregarLembrete();
    }, [])
  );

  return (
    <View style={styles.container}>
      <Text variant="headlineMedium">Área do Responsável</Text>

      {proxima ? (
        <Card
          onPress={() =>
            navigation.navigate("DetalheAgendamento", {
              id: proxima._id ?? proxima.id,
            })
          }
        >
          <Card.Content style={styles.cartao}>
            <Text variant="titleMedium">Próxima consulta confirmada</Text>
            <Text>Paciente: {proxima.pacienteId?.nomeCompleto ?? "-"}</Text>
            <Text>Profissional: {proxima.medicoId?.nomeCompleto ?? "-"}</Text>
            <Text>{formatarDataHora(proxima.dataHora)}</Text>
          </Card.Content>
        </Card>
      ) : null}

      <Button
        mode="contained"
        onPress={() => navigation.navigate("BuscarProfissionais")}
      >
        Buscar profissionais
      </Button>

      <Button
        mode="contained"
        onPress={() => navigation.navigate("MeusAgendamentos")}
      >
        Meus agendamentos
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
  cartao: {
    gap: 4,
  },
});