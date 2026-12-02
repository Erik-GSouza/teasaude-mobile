import { useState, useEffect } from "react";
import { View, StyleSheet, FlatList } from "react-native";
import { Text, Button, Card, ActivityIndicator } from "react-native-paper";

import { apiRequest } from "../../services/api";

export default function SelecionarPaciente({ route, sessao, navigation }) {
  const { medico, horario } = route.params;

  const [pacientes, setPacientes] = useState([]);
  const [pacienteSelecionado, setPacienteSelecionado] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  async function carregarPacientes() {
    setCarregando(true);
    setErro("");
    setPacienteSelecionado(null);

    try {
      const data = await apiRequest("/pacientes/meus", {
        token: sessao.token,
      });

      if (!Array.isArray(data?.data)) {
        throw new Error("Formato de resposta inesperado.");
      }

      setPacientes(data.data);
    } catch (error) {
      setPacientes([]);
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarPacientes();
  }, []);

  function formatarNascimento(data) {
    if (!data) {
      return "Não informado";
    }

    const [ano, mes, dia] = data.slice(0, 10).split("-");

    return `${dia}/${mes}/${ano}`;
  }

  return (
    <View style={styles.container}>
      <Card>
        <Card.Content style={styles.cartao}>
          <Text variant="titleMedium">Atendimento escolhido</Text>

          <Text>{medico.nomeCompleto}</Text>

          <Text>{new Date(horario.inicio).toLocaleString("pt-BR")}</Text>
        </Card.Content>
      </Card>

      <Text variant="titleLarge">Quem receberá o atendimento?</Text>

      <Button mode="outlined" onPress={carregarPacientes} disabled={carregando}>
        Atualizar pacientes
      </Button>

      {erro ? <Text style={styles.erro}>{erro}</Text> : null}

      {carregando ? (
        <ActivityIndicator animating={true} />
      ) : (
        <FlatList
          data={pacientes}
          keyExtractor={(item) => String(item._id ?? item.id)}
          contentContainerStyle={styles.lista}
          renderItem={({ item }) => {
            const selecionado =
              pacienteSelecionado !== null &&
              (pacienteSelecionado._id ?? pacienteSelecionado.id) ===
                (item._id ?? item.id);

            return (
              <Card
                mode="outlined"
                style={selecionado ? styles.cartaoSelecionado : undefined}
              >
                <Card.Content style={styles.cartao}>
                  <Text variant="titleMedium">{item.nomeCompleto}</Text>

                  <Text>
                    Nascimento: {formatarNascimento(item.dataNascimento)}
                  </Text>
                </Card.Content>

                <Card.Actions>
                  <Button
                    mode={selecionado ? "contained" : "text"}
                    onPress={() => setPacienteSelecionado(item)}
                  >
                    {selecionado ? "Selecionado" : "Selecionar"}
                  </Button>
                </Card.Actions>
              </Card>
            );
          }}
          ListEmptyComponent={
            !erro ? <Text>Nenhum paciente cadastrado.</Text> : null
          }
        />
      )}

      {pacienteSelecionado && (
        <Card mode="outlined">
          <Card.Content style={styles.cartao}>
            <Text variant="titleMedium">Paciente selecionado</Text>

            <Text>{pacienteSelecionado.nomeCompleto}</Text>

            <Button
              mode="contained"
              onPress={() =>
                navigation.navigate("RevisarSolicitacao", {
                  medico,
                  horario,
                  paciente: pacienteSelecionado,
                })
              }
            >
              Revisar solicitação
            </Button>

            <Button mode="text" onPress={() => setPacienteSelecionado(null)}>
              Cancelar seleção
            </Button>
          </Card.Content>
        </Card>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    gap: 16,
  },
  lista: {
    gap: 12,
  },
  cartao: {
    gap: 8,
  },
  cartaoSelecionado: {
    borderColor: "#15803d",
    borderWidth: 2,
  },
  erro: {
    color: "#B00020",
  },
});
