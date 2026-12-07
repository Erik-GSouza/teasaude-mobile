import { useCallback, useState } from "react";
import { StyleSheet, ScrollView, Alert } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Text, Button, Card, ActivityIndicator } from "react-native-paper";

import { apiRequest } from "../../services/api";
import { formatarDataHora } from "./agendamentoUtils";
import StatusChip from "../../componentes/StatusChip";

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
      {carregando && !agendamento ? (
        <ActivityIndicator style={styles.carregando} />
      ) : null}

      {agendamento ? (
        <Card style={styles.cartao}>
          <Card.Content>
            <StatusChip status={agendamento.status} />

            <Text style={styles.rotulo}>Paciente</Text>
            <Text variant="titleMedium">
              {agendamento.pacienteId?.nomeCompleto ?? "-"}
            </Text>

            <Text style={styles.rotulo}>Profissional</Text>
            <Text variant="titleMedium">
              {agendamento.medicoId?.nomeCompleto ?? "-"}
            </Text>

            <Text style={styles.rotulo}>Especialidade</Text>
            <Text>{agendamento.medicoId?.especialidade ?? "-"}</Text>

            <Text style={styles.rotulo}>Clínica</Text>
            <Text>{agendamento.instituicaoId?.nomePublico ?? "-"}</Text>

            <Text style={styles.rotulo}>Data e hora</Text>
            <Text variant="titleMedium" style={styles.negrito}>
              {formatarDataHora(agendamento.dataHora)}
            </Text>

            {agendamento.motivo ? (
              <>
                <Text style={styles.rotulo}>Motivo</Text>
                <Text>{agendamento.motivo}</Text>
              </>
            ) : null}
          </Card.Content>
        </Card>
      ) : null}

      {menos24h ? (
        <Text style={styles.aviso}>
          Faltam menos de 24 horas para a consulta. Para cancelar, fale com a
          clínica.
        </Text>
      ) : null}

      {sucesso ? <Text style={styles.sucesso}>{sucesso}</Text> : null}
      {erro ? <Text style={styles.erro}>{erro}</Text> : null}

      {podeCancelar ? (
        <Button
          mode="contained"
          buttonColor="#B3261E"
          onPress={confirmarCancelamento}
          loading={cancelando}
          disabled={cancelando}
          style={styles.botao}
        >
          {agendamento.status === "pendente"
            ? "Retirar pedido"
            : "Cancelar consulta"}
        </Button>
      ) : null}

      <Button
        mode="outlined"
        onPress={carregar}
        disabled={carregando}
        style={styles.botao}
      >
        Atualizar
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  carregando: { marginTop: 24 },
  cartao: { backgroundColor: "#FFFFFF" },
  rotulo: { marginTop: 12, color: "#6B8F88", fontSize: 12 },
  negrito: { fontWeight: "bold" },
  aviso: { color: "#8A5A00", backgroundColor: "#FFF3D6", padding: 12, borderRadius: 8 },
  sucesso: { color: "#0E746A", fontWeight: "bold" },
  erro: { color: "#B3261E" },
  botao: { marginTop: 4 },
});