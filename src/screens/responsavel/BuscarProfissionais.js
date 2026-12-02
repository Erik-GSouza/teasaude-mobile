import { useState, useEffect } from "react";
import { View, StyleSheet, FlatList } from "react-native";
import {
  Text,
  Searchbar,
  Card,
  Button,
  ActivityIndicator,
} from "react-native-paper";

import { apiRequest } from "../../services/api";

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
      <Text variant="headlineMedium">Buscar profissionais</Text>

      <Text>Encontre um atendimento especializado.</Text>

      <Searchbar
        placeholder="Nome, clínica ou especialidade"
        value={busca}
        onChangeText={setBusca}
        autoCorrect={false}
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
            <Card>
              <Card.Content style={styles.cartao}>
                <Text variant="titleLarge">{item.nomeCompleto}</Text>

                <Text>Especialidade: {item.especialidade}</Text>

                <Text>
                  Clínica: {item.instituicaoId?.nomePublico || "Não informada"}
                </Text>
              </Card.Content>

              <Card.Actions>
                <Button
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
});
