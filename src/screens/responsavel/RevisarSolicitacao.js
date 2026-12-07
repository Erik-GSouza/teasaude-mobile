import { ScrollView, StyleSheet, Alert, View } from "react-native";
import { useState } from "react";
import { apiRequest } from "../../services/api";
import { Text, Button, Card, Divider } from "react-native-paper";
import { usePreventRemove } from "@react-navigation/native";
import { cores } from "../../tema";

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
      <View style={styles.hero}>
        <Text style={styles.heroEtiqueta}>ÚLTIMO PASSO</Text>
        <Text style={styles.heroTitulo}>Revisar solicitação</Text>
        <Text style={styles.heroTexto}>
          Confira os dados antes de solicitar o atendimento.
        </Text>
      </View>

      <Card style={styles.cartaoBranco}>
        <Card.Content style={styles.cartao}>
          <Text style={styles.etiqueta}>PROFISSIONAL</Text>

          <Text variant="titleMedium" style={styles.titulo}>
            {medico.nomeCompleto}
          </Text>

          <Text style={styles.texto}>Especialidade: {medico.especialidade}</Text>

          <Text style={styles.texto}>
            Clínica: {medico.instituicaoId?.nomePublico || "Não informada"}
          </Text>

          <Divider />

          <Text style={styles.etiqueta}>DATA E HORÁRIO</Text>

          <Text variant="titleMedium" style={styles.titulo}>
            {formatarData(horario.inicio)}
          </Text>

          <Text style={styles.texto}>Início: {formatarHora(horario.inicio)}</Text>

          <Text style={styles.texto}>Término: {formatarHora(horario.fim)}</Text>

          <Divider />

          <Text style={styles.etiqueta}>PACIENTE</Text>

          <Text variant="titleMedium" style={styles.titulo}>
            {paciente.nomeCompleto}
          </Text>
        </Card.Content>
      </Card>

      <Card mode="outlined" style={styles.cartaoInfo}>
        <Card.Content style={styles.cartao}>
          <Text variant="titleMedium" style={styles.titulo}>
            Como funciona?
          </Text>

          <Text style={styles.texto}>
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

              <Text style={styles.texto}>Aguarde a confirmação da clínica.</Text>
            </Card.Content>
          </Card>

          <Button mode="contained" onPress={voltarAoInicio}>
            Voltar ao início
          </Button>
        </>
      ) : conflito ? (
        <>
          <Text style={styles.texto}>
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
    padding: 16,
    gap: 16,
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
  cartaoBranco: {
    backgroundColor: cores.cartao,
  },
  cartaoInfo: {
    backgroundColor: cores.destaque,
    borderColor: cores.destaque,
  },
  cartao: {
    gap: 10,
  },
  etiqueta: {
    color: cores.botao,
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  titulo: {
    color: cores.titulo,
    fontWeight: "bold",
  },
  texto: {
    color: cores.texto,
  },
  erro: {
    color: "#B00020",
  },
  sucesso: {
    color: "#15803d",
    fontWeight: "bold",
  },
  cartaoSucesso: {
    backgroundColor: "#E7F6EC",
    borderColor: "#15803d",
    borderWidth: 2,
  },
});