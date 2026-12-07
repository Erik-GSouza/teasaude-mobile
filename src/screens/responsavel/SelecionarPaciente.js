import { useState, useEffect } from "react";
import { View, StyleSheet, FlatList } from "react-native";
import {
  Text,
  Button,
  Card,
  ActivityIndicator,
  Avatar,
} from "react-native-paper";

import { apiRequest } from "../../services/api";
import { cores } from "../../tema";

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
      <View style={styles.hero}>
        <Text style={styles.heroEtiqueta}>ATENDIMENTO ESCOLHIDO</Text>
        <Text style={styles.heroTitulo}>{medico.nomeCompleto}</Text>
        <Text style={styles.heroTexto}>
          {new Date(horario.inicio).toLocaleString("pt-BR")}
        </Text>
      </View>

      <Text variant="titleLarge" style={styles.titulo}>
        Quem receberá o atendimento?
      </Text>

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
                style={
                  selecionado ? styles.cartaoSelecionado : styles.cartaoPaciente
                }
              >
                <Card.Content style={styles.linha}>
                  <Avatar.Text
                    size={44}
                    label={(item.nomeCompleto?.trim()?.[0] ?? "?").toUpperCase()}
                    style={selecionado ? styles.avatarSelecionado : styles.avatar}
                    color={cores.titulo}
                  />
                  <View style={styles.dados}>
                    <Text variant="titleMedium" style={styles.titulo}>
                      {item.nomeCompleto}
                    </Text>
                    <Text style={styles.texto}>
                      Nascimento: {formatarNascimento(item.dataNascimento)}
                    </Text>
                  </View>
                </Card.Content>

                <Card.Actions>
                  <Button
                    mode={selecionado ? "contained" : "outlined"}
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
        <Card mode="outlined" style={styles.resumo}>
          <Card.Content style={styles.cartao}>
            <Text style={styles.etiquetaEscura}>PACIENTE SELECIONADO</Text>

            <Text variant="titleMedium" style={styles.titulo}>
              {pacienteSelecionado.nomeCompleto}
            </Text>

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
  texto: {
    color: cores.texto,
  },
  lista: {
    gap: 12,
    paddingBottom: 12,
  },
  cartao: {
    gap: 8,
  },
  linha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  dados: {
    flex: 1,
    gap: 2,
  },
  avatar: {
    backgroundColor: cores.destaque,
  },
  avatarSelecionado: {
    backgroundColor: "#FFFFFF",
  },
  cartaoPaciente: {
    backgroundColor: cores.cartao,
  },
  cartaoSelecionado: {
    backgroundColor: cores.destaque,
    borderColor: cores.botao,
    borderWidth: 2,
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