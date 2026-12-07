import { useState, useEffect } from "react";
import { View, StyleSheet, FlatList } from "react-native";
import { Text, Button, Card, ActivityIndicator } from "react-native-paper";

import { apiRequest } from "../../services/api";
import { cores } from "../../tema";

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

  function ehSelecionado(item) {
    return (
      Boolean(horarioSelecionado) &&
      (horarioSelecionado._id ?? horarioSelecionado.id) === (item._id ?? item.id)
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.heroEtiqueta}>PROFISSIONAL</Text>
        <Text style={styles.heroTitulo}>{medico.nomeCompleto}</Text>
        <Text style={styles.heroTexto}>{medico.especialidade}</Text>
        <Text style={styles.heroTexto}>
          {medico.instituicaoId?.nomePublico || "Clínica não informada"}
        </Text>
      </View>

      <Text variant="titleLarge" style={styles.titulo}>
        Horários disponíveis
      </Text>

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
                ehSelecionado(item)
                  ? styles.cartaoSelecionado
                  : styles.cartaoHorario
              }
            >
              <Card.Content style={styles.cartao}>
                <Text variant="titleMedium" style={styles.titulo}>
                  {formatarData(item.inicio)}
                </Text>

                <Text style={styles.horas}>
                  {formatarHora(item.inicio)} até {formatarHora(item.fim)}
                </Text>
              </Card.Content>

              <Card.Actions>
                <Button
                  mode={ehSelecionado(item) ? "contained" : "outlined"}
                  onPress={() => selecionarHorario(item)}
                >
                  {ehSelecionado(item) ? "Selecionado" : "Selecionar"}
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
        <Card mode="outlined" style={styles.resumo}>
          <Card.Content style={styles.cartao}>
            <Text style={styles.etiquetaEscura}>HORÁRIO SELECIONADO</Text>

            <Text variant="titleMedium" style={styles.titulo}>
              {formatarData(horarioSelecionado.inicio)}, {" "}
              {formatarHora(horarioSelecionado.inicio)}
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
    padding: 16,
    gap: 12,
    backgroundColor: cores.fundo,
  },
  hero: {
    backgroundColor: cores.titulo,
    borderRadius: 16,
    padding: 20,
    gap: 4,
  },
  heroEtiqueta: {
    color: "#BFE3D6",
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  heroTitulo: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "bold",
  },
  heroTexto: {
    color: "#E1F1E9",
  },
  titulo: {
    color: cores.titulo,
    fontWeight: "bold",
  },
  lista: {
    gap: 12,
    paddingBottom: 12,
  },
  cartao: {
    gap: 8,
  },
  cartaoHorario: {
    backgroundColor: cores.cartao,
  },
  cartaoSelecionado: {
    backgroundColor: cores.destaque,
    borderColor: cores.botao,
    borderWidth: 2,
  },
  horas: {
    color: cores.texto,
  },
  resumo: {
    backgroundColor: cores.cartao,
    borderColor: cores.botao,
  },
  etiquetaEscura: {
    color: cores.botao,
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  erro: {
    color: "#B00020",
  },
});