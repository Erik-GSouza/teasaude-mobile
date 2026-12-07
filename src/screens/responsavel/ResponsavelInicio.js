import { useCallback, useState } from "react";
import { ScrollView, View, StyleSheet } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Text, Button, Card } from "react-native-paper";

import { apiRequest } from "../../services/api";
import { proximaConfirmada, formatarDataHora } from "./agendamentoUtils";
import Marca from "../../componentes/Marca";
import { cores } from "../../tema";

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

  const nome = sessao?.usuario?.nome ?? sessao?.usuario?.nomeCompleto ?? "";
  const primeiroNome = String(nome).split(" ")[0];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Marca />

      <View style={styles.hero}>
        <Text style={styles.heroEtiqueta}>ÁREA DE RESPONSÁVEL</Text>
        <Text style={styles.heroTitulo}>
          {primeiroNome ? `Olá, ${primeiroNome}.` : "Olá."}
        </Text>
        <Text style={styles.heroTexto}>
          Acompanhe os próximos passos do cuidado da sua família.
        </Text>
      </View>

      {proxima ? (
        <Card
          style={styles.lembrete}
          onPress={() =>
            navigation.navigate("DetalheAgendamento", {
              id: proxima._id ?? proxima.id,
            })
          }
        >
          <Card.Content style={styles.cartao}>
            <Text style={styles.lembreteTitulo}>Próxima consulta confirmada</Text>
            <Text>Paciente: {proxima.pacienteId?.nomeCompleto ?? "-"}</Text>
            <Text>Profissional: {proxima.medicoId?.nomeCompleto ?? "-"}</Text>
            <Text style={styles.lembreteData}>
              {formatarDataHora(proxima.dataHora)}
            </Text>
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 16 },
  hero: {
    backgroundColor: cores.titulo,
    borderRadius: 16,
    padding: 20,
    gap: 6,
  },
  heroEtiqueta: {
    color: cores.destaque,
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  heroTitulo: { color: "#FFFFFF", fontSize: 30, fontWeight: "bold" },
  heroTexto: { color: "#FFFFFF" },
  lembrete: { borderWidth: 1, borderColor: cores.destaque },
  cartao: { gap: 4 },
  lembreteTitulo: { color: cores.titulo, fontWeight: "bold", fontSize: 16 },
  lembreteData: { fontWeight: "bold" },
});