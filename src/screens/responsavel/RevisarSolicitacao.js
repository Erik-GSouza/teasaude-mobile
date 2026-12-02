import { ScrollView, StyleSheet, Alert } from "react-native";
import { useState } from "react";
import { apiRequest } from "../../services/api";
import { Text, Button, Card, Divider } from "react-native-paper";
import { usePreventRemove } from "@react-navigation/native";

export default function RevisarSolicitacao({ route, navigation, sessao }) {
  const { medico, horario, paciente } = route.params;
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [conflito, setConflito] = useState(false);
  const [solicitacaoCriada, setSolicitacaoCriada] = useState(false);

  usePreventRemove(enviando, () => {
    Alert.alert(
      "Solicitação em andamento",
      "Aguarde a conclusão do envio antes de sair desta tela.",
    );
  });

  function formatarData(valor) {
    return new Date(valor).toLocaleDateString("pt-BR");
  }

  function formatarHora(valor) {
    return new Date(valor).toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  async function solicitarAtendimento() {
    if (enviando || solicitacaoCriada || conflito) {
      return;
    }

    setErro("");
    setEnviando(true);

    try {
      await apiRequest("/agendamentos", {
        method: "POST",
        token: sessao.token,
        body: {
          pacienteId: paciente._id ?? paciente.id,
          disponibilidadeId: horario._id ?? horario.id,
        },
      });

      setSolicitacaoCriada(true);
    } catch (error) {
      setErro(error.message);

      if (error.status === 409) {
        setConflito(true);
      }
    } finally {
      setEnviando(false);
    }
  }

  function voltarAoInicio() {
    navigation.reset({
      index: 0,
      routes: [{ name: "ResponsavelInicio" }],
    });
  }

  function atualizarHorarios() {
    navigation.reset({
      index: 2,
      routes: [
        { name: "ResponsavelInicio" },
        { name: "BuscarProfissionais" },
        {
          name: "HorariosProfissional",
          params: { medico },
        },
      ],
    });
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text variant="headlineMedium">Revisar solicitação</Text>

      <Text>Confira os dados antes de solicitar o atendimento.</Text>

      <Card>
        <Card.Content style={styles.cartao}>
          <Text variant="titleLarge">Profissional</Text>

          <Text>{medico.nomeCompleto}</Text>

          <Text>Especialidade: {medico.especialidade}</Text>

          <Text>
            Clínica: {medico.instituicaoId?.nomePublico || "Não informada"}
          </Text>

          <Divider />

          <Text variant="titleLarge">Data e horário</Text>

          <Text>Data: {formatarData(horario.inicio)}</Text>

          <Text>Início: {formatarHora(horario.inicio)}</Text>

          <Text>Término: {formatarHora(horario.fim)}</Text>

          <Divider />

          <Text variant="titleLarge">Paciente</Text>

          <Text>{paciente.nomeCompleto}</Text>
        </Card.Content>
      </Card>

      <Card mode="outlined">
        <Card.Content style={styles.cartao}>
          <Text variant="titleMedium">Como funciona?</Text>

          <Text>
            Após o envio, sua solicitação ficará aguardando a confirmação da
            clínica.
          </Text>
        </Card.Content>
      </Card>

      {erro ? <Text style={styles.erro}>{erro}</Text> : null}

      {solicitacaoCriada ? (
        <>
          <Card mode="outlined" style={styles.cartaoSucesso}>
            <Card.Content style={styles.cartao}>
              <Text variant="titleLarge" style={styles.sucesso}>
                Solicitação realizada!
              </Text>

              <Text style={styles.sucesso}>Status: Aguardando resposta</Text>

              <Text>Aguarde a confirmação da clínica.</Text>
            </Card.Content>
          </Card>

          <Button mode="contained" onPress={voltarAoInicio}>
            Voltar ao início
          </Button>
        </>
      ) : conflito ? (
        <>
          <Text>
            Atualize os horários disponíveis e escolha novamente o atendimento.
          </Text>

          <Button mode="contained" onPress={atualizarHorarios}>
            Atualizar horários
          </Button>
        </>
      ) : (
        <>
          <Button
            mode="contained"
            onPress={solicitarAtendimento}
            loading={enviando}
            disabled={enviando}
          >
            Solicitar atendimento
          </Button>

          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            disabled={enviando}
          >
            Voltar e alterar
          </Button>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    gap: 16,
  },
  cartao: {
    gap: 12,
  },
  erro: {
    color: "#B00020",
  },
  sucesso: {
    color: "#15803d",
  },
  cartaoSucesso: {
    borderColor: "#15803d",
    borderWidth: 2,
  },
});
