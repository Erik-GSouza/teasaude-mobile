import { useCallback, useState } from "react";
import { StyleSheet, ScrollView, Alert } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Text, Button, Card, ActivityIndicator } from "react-native-paper";

import { apiRequest } from "../../services/api";
import { textoStatus, formatarDataHora } from "./agendamentoUtils";

const UMA_HORA = 60 * 60 * 1000;

export default function DetalheAgendamento({ route, sessao }) {
  const { id } = route.params;

  const [agendamento, setAgendamento] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [cancelando, setCancelando] = useState(false);

  async function carregar() {
    setCarregando(true);
    setErro("");

    try {
      const resposta = await apiRequest("/agendamentos/" + id, {
        token: sessao.token,
      });
      setAgendamento(resposta?.agendamento ?? null);
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [id])
  );

  async function cancelar() {
    setCancelando(true);
    setErro("");
    setSucesso("");

    try {
      await apiRequest("/agendamentos/" + id + "/status", {
        method: "PATCH",
        token: sessao.token,
        body: { status: "cancelada" },
      });
      await carregar();
      setSucesso("Agendamento cancelado.");
    } catch (error) {
      if (error.status === 409) {
        await carregar();
      }
      setErro(error.message);
    } finally {
      setCancelando(false);
    }
  }

  function confirmarCancelamento() {
    Alert.alert(
      "Cancelar agendamento",
      "Tem certeza que deseja cancelar?",
      [
        { text: "Voltar", style: "cancel" },
        { text: "Cancelar agendamento", style: "destructive", onPress: cancelar },
      ]
    );
  }

  const agora = Date.now();
  const inicio = agendamento ? new Date(agendamento.dataHora).getTime() : 0;
  const futuro = Boolean(agendamento) && inicio > agora;
  const podeCancelar =
    futuro &&
    (agendamento.status === "pendente" ||
      (agendamento.status === "agendada" && inicio - agora >= 24 * UMA_HORA));
  const menos24h = futuro && agendamento.status === "agendada" && !podeCancelar;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {carregando && !agendamento ? <ActivityIndicator animating={true} /> : null}

      {sucesso ? <Text style={styles.sucesso}>{sucesso}</Text> : null}
      {erro ? <Text style={styles.erro}>{erro}</Text> : null}

      {agendamento ? (
        <Card>
          <Card.Content style={styles.cartao}>
            <Text variant="titleLarge">{textoStatus(agendamento.status)}</Text>
            <Text>Paciente: {agendamento.pacienteId?.nomeCompleto ?? "-"}</Text>
            <Text>Profissional: {agendamento.medicoId?.nomeCompleto ?? "-"}</Text>
            <Text>Especialidade: {agendamento.medicoId?.especialidade ?? "-"}</Text>
            <Text>Clínica: {agendamento.instituicaoId?.nomePublico ?? "-"}</Text>
            <Text>Data e hora: {formatarDataHora(agendamento.dataHora)}</Text>
            {agendamento.motivo ? (
              <Text>Motivo: {agendamento.motivo}</Text>
            ) : null}
          </Card.Content>
        </Card>
      ) : null}

      {podeCancelar ? (
        <Button
          mode="contained"
          onPress={confirmarCancelamento}
          loading={cancelando}
          disabled={cancelando}
        >
          {agendamento.status === "pendente"
            ? "Retirar pedido"
            : "Cancelar consulta"}
        </Button>
      ) : null}

      {menos24h ? (
        <Text>
          Faltam menos de 24 horas para a consulta. Para cancelar, fale com a
          clínica.
        </Text>
      ) : null}

      <Button
        mode="outlined"
        onPress={carregar}
        disabled={carregando || cancelando}
      >
        Atualizar
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 16 },
  cartao: { gap: 8 },
  erro: { color: "#B00020" },
  sucesso: { color: "#15803d" },
});