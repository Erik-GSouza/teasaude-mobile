import { useCallback, useState } from "react";
import { View, StyleSheet, FlatList } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import {
  Text,
  Button,
  Card,
  ActivityIndicator,
  SegmentedButtons,
} from "react-native-paper";

import { apiRequest } from "../../services/api";
import {
  separarAgendamentos,
  textoStatus,
  formatarDataHora,
} from "./agendamentoUtils";

export default function MeusAgendamentos({ navigation, sessao }) {
  const [lista, setLista] = useState([]);
  const [aba, setAba] = useState("proximos");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  async function carregar() {
    setCarregando(true);
    setErro("");

    try {
      const resposta = await apiRequest("/agendamentos/meus", {
        token: sessao.token,
      });
      setLista(Array.isArray(resposta?.agendamentos) ? resposta.agendamentos : []);
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [])
  );

  const { proximos, historico } = separarAgendamentos(lista);
  const dados = aba === "proximos" ? proximos : historico;

  return (
    <View style={styles.container}>
      <SegmentedButtons
        value={aba}
        onValueChange={setAba}
        buttons={[
          { value: "proximos", label: `Próximos (${proximos.length})` },
          { value: "historico", label: `Histórico (${historico.length})` },
        ]}
      />

      <Button mode="outlined" onPress={carregar} disabled={carregando}>
        Atualizar
      </Button>

      {erro ? <Text style={styles.erro}>{erro}</Text> : null}

      {carregando ? (
        <ActivityIndicator animating={true} />
      ) : (
        <FlatList
          data={dados}
          keyExtractor={(item) => String(item._id ?? item.id)}
          contentContainerStyle={styles.lista}
          ListEmptyComponent={
            !erro ? <Text>Nenhum agendamento nesta lista.</Text> : null
          }
          renderItem={({ item }) => (
            <Card
              onPress={() =>
                navigation.navigate("DetalheAgendamento", {
                  id: item._id ?? item.id,
                })
              }
            >
              <Card.Content style={styles.cartao}>
                <Text variant="titleMedium">
                  {item.pacienteId?.nomeCompleto ?? "Paciente"}
                </Text>
                <Text>{item.medicoId?.nomeCompleto ?? "Profissional"}</Text>
                <Text>{formatarDataHora(item.dataHora)}</Text>
                <Text style={styles.status}>{textoStatus(item.status)}</Text>
              </Card.Content>
            </Card>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 16 },
  lista: { gap: 12 },
  cartao: { gap: 4 },
  erro: { color: "#B00020" },
  status: { fontWeight: "bold" },
});