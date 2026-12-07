import { useState, useEffect } from "react";
import { View, StyleSheet, FlatList } from "react-native";
import {
  Text,
  Searchbar,
  Card,
  Button,
  ActivityIndicator,
  Avatar,
} from "react-native-paper";

import { apiRequest } from "../../services/api";
import { cores } from "../../tema";

export default function BuscarProfissionais({ sessao, navigation }) {
  const [busca, setBusca] = useState("");
  const [medicos, setMedicos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  function normalizarTexto(texto) {
    return String(texto ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  const termoBusca = normalizarTexto(busca);

  const medicosFiltrados = medicos.filter((medico) => {
    const nome = normalizarTexto(medico.nomeCompleto);
    const especialidade = normalizarTexto(medico.especialidade);
    const clinica = normalizarTexto(medico.instituicaoId?.nomePublico);

    return (
      nome.includes(termoBusca) ||
      especialidade.includes(termoBusca) ||
      clinica.includes(termoBusca)
    );
  });

  async function carregarMedicos() {
    setCarregando(true);
    setErro("");

    try {
      const data = await apiRequest("/medicos", {
        token: sessao.token,
      });

      if (!Array.isArray(data?.medicos)) {
        throw new Error("Formato de resposta inesperado.");
      }

      setMedicos(data.medicos);
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarMedicos();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.heroEtiqueta}>ATENDIMENTO</Text>
        <Text style={styles.heroTitulo}>Buscar profissionais</Text>
        <Text style={styles.heroTexto}>
          Encontre um atendimento especializado.
        </Text>
      </View>

      <Searchbar
        placeholder="Nome, clínica ou especialidade"
        value={busca}
        onChangeText={setBusca}
        autoCorrect={false}
        icon={() => <Text style={{ fontSize: 18 }}>🔍</Text>}
        clearIcon={() => <Text style={{ fontSize: 18 }}>✕</Text>}
        style={styles.busca}
      />

      <Button mode="outlined" onPress={carregarMedicos} disabled={carregando}>
        Atualizar
      </Button>

      {erro ? <Text style={styles.erro}>{erro}</Text> : null}

      {carregando ? (
        <ActivityIndicator animating={true} />
      ) : (
        <FlatList
          data={medicosFiltrados}
          keyExtractor={(item) => String(item._id ?? item.id)}
          contentContainerStyle={styles.lista}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <Card style={styles.cartaoMedico}>
              <Card.Content style={styles.linha}>
                <Avatar.Text
                  size={44}
                  label={(item.nomeCompleto?.trim()?.[0] ?? "?").toUpperCase()}
                  style={styles.avatar}
                  color={cores.titulo}
                />
                <View style={styles.dados}>
                  <Text variant="titleMedium" style={styles.nome}>
                    {item.nomeCompleto}
                  </Text>
                  <Text style={styles.especialidade}>
                    {item.especialidade}
                  </Text>
                  <Text style={styles.clinica}>
                    {item.instituicaoId?.nomePublico || "Clínica não informada"}
                  </Text>
                </View>
              </Card.Content>

              <Card.Actions>
                <Button
                  mode="contained"
                  onPress={() =>
                    navigation.navigate("HorariosProfissional", {
                      medico: item,
                    })
                  }
                >
                  Ver horários
                </Button>
              </Card.Actions>
            </Card>
          )}
          ListEmptyComponent={
            !erro ? (
              <Text>
                {termoBusca
                  ? "Nenhum profissional corresponde à sua busca."
                  : "Nenhum profissional cadastrado."}
              </Text>
            ) : null
          }
        />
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
    fontSize: 26,
    fontWeight: "bold",
  },
  heroTexto: {
    color: "#E1F1E9",
  },
  busca: {
    backgroundColor: cores.cartao,
  },
  lista: {
    gap: 12,
    paddingBottom: 24,
  },
  cartaoMedico: {
    backgroundColor: cores.cartao,
  },
  linha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    backgroundColor: cores.destaque,
  },
  dados: {
    flex: 1,
    gap: 2,
  },
  nome: {
    color: cores.titulo,
    fontWeight: "bold",
  },
  especialidade: {
    color: cores.botao,
    fontWeight: "bold",
  },
  clinica: {
    color: cores.texto,
  },
  erro: {
    color: "#B00020",
  },
});