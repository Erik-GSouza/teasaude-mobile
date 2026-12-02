import { useState, useEffect } from "react";
import { View, StyleSheet, FlatList } from "react-native";
import { Text, Button, Card, ActivityIndicator } from "react-native-paper";

import { apiRequest } from "../../services/api";

export default function HorariosProfissional({ route, sessao, navigation }) {
  const { medico } = route.params;
  const medicoId = medico._id ?? medico.id;

  const [horarios, setHorarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [horarioSelecionado, setHorarioSelecionado] = useState(null);

  async function carregarHorarios() {
    setCarregando(true);
    setErro("");
    setHorarioSelecionado(null);

    try {
      const data = await apiRequest(
        `/disponibilidades?medicoId=${encodeURIComponent(medicoId)}`,
        {
          token: sessao.token,
        },
      );

      if (!Array.isArray(data?.disponibilidades)) {
        throw new Error("Formato de resposta inesperado.");
      }

      const horariosFuturos = data.disponibilidades
        .filter(
          (item) =>
            item.ativo === true &&
            item.ocupada !== true &&
            new Date(item.inicio).getTime() > Date.now(),
        )
        .sort((a, b) => new Date(a.inicio) - new Date(b.inicio));

      setHorarios(horariosFuturos);
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarHorarios();
  }, []);

  function formatarData(valor) {
    return new Date(valor).toLocaleDateString("pt-BR");
  }

  function formatarHora(valor) {
    return new Date(valor).toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function selecionarHorario(item) {
    setHorarioSelecionado(item);
  }

  function cancelarSelecao() {
    setHorarioSelecionado(null);
  }

  return (
    <View style={styles.container}>
      <Card>
        <Card.Content style={styles.cartao}>
          <Text variant="headlineSmall">{medico.nomeCompleto}</Text>

          <Text>Especialidade: {medico.especialidade}</Text>

          <Text>
            Clínica: {medico.instituicaoId?.nomePublico || "Não informada"}
          </Text>
        </Card.Content>
      </Card>

      <Text variant="titleLarge">Horários disponíveis</Text>

      <Button mode="outlined" onPress={carregarHorarios} disabled={carregando}>
        Atualizar horários
      </Button>

      {erro ? <Text style={styles.erro}>{erro}</Text> : null}

      {carregando ? (
        <ActivityIndicator animating={true} />
      ) : (
        <FlatList
          data={horarios}
          keyExtractor={(item) => String(item._id ?? item.id)}
          contentContainerStyle={styles.lista}
          renderItem={({ item }) => (
            <Card
              mode="outlined"
              style={
                horarioSelecionado &&
                (horarioSelecionado._id ?? horarioSelecionado.id) ===
                  (item._id ?? item.id)
                  ? styles.cartaoSelecionado
                  : undefined
              }
            >
              <Card.Content style={styles.cartao}>
                <Text variant="titleMedium">{formatarData(item.inicio)}</Text>

                <Text>
                  {formatarHora(item.inicio)} até {formatarHora(item.fim)}
                </Text>
              </Card.Content>

              <Card.Actions>
                <Button
                  mode={
                    horarioSelecionado &&
                    (horarioSelecionado._id ?? horarioSelecionado.id) ===
                      (item._id ?? item.id)
                      ? "contained"
                      : "text"
                  }
                  onPress={() => selecionarHorario(item)}
                >
                  {horarioSelecionado &&
                  (horarioSelecionado._id ?? horarioSelecionado.id) ===
                    (item._id ?? item.id)
                    ? "Selecionado"
                    : "Selecionar"}
                </Button>
              </Card.Actions>
            </Card>
          )}
          ListEmptyComponent={
            !erro ? <Text>Nenhum horário disponível no momento.</Text> : null
          }
        />
      )}

      {horarioSelecionado && (
        <Card mode="outlined">
          <Card.Content style={styles.cartao}>
            <Text variant="titleMedium">Horário selecionado</Text>

            <Text>Data: {formatarData(horarioSelecionado.inicio)}</Text>

            <Text>
              Horário: {formatarHora(horarioSelecionado.inicio)}
              {" até "}
              {formatarHora(horarioSelecionado.fim)}
            </Text>

            <Button
              mode="contained"
              onPress={() =>
                navigation.navigate("SelecionarPaciente", {
                  medico,
                  horario: horarioSelecionado,
                })
              }
            >
              Continuar
            </Button>

            <Button mode="text" onPress={cancelarSelecao}>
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
  erro: {
    color: "#B00020",
  },
  cartaoSelecionado: {
    borderColor: "#15803d",
    borderWidth: 2,
  },
});
