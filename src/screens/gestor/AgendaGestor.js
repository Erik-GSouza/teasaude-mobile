import { useEffect, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import {
  ActivityIndicator,
  Button,
  Card,
  Dialog,
  Portal,
  Text,
  TextInput,
} from "react-native-paper";
import { apiRequest } from "../../services/api";
import { mensagemDeErro } from "./mensagemErro";

const ROTULOS_STATUS = {
  pendente: "Aguardando resposta",
  agendada: "Confirmado",
  recusada: "Recusado",
  cancelada: "Cancelado",
  concluida: "Concluído",
};

const ACOES = {
  confirmar: {
    rotulo: "Confirmar",
    status: "agendada",
    exigeMotivo: false,
    sucesso: "confirmado",
  },
  recusar: {
    rotulo: "Recusar",
    status: "recusada",
    exigeMotivo: true,
    sucesso: "recusado",
  },
  cancelar: {
    rotulo: "Cancelar",
    status: "cancelada",
    exigeMotivo: true,
    sucesso: "cancelado",
  },
  concluir: {
    rotulo: "Concluir",
    status: "concluida",
    exigeMotivo: false,
    sucesso: "concluído",
  },
};

function formatarDia(iso) {
  return new Date(iso).toLocaleDateString("pt-BR");
}

function formatarHora(iso) {
  return new Date(iso).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function acoesPermitidas(pedido) {
  const agora = new Date();
  const inicio = new Date(pedido.disponibilidadeId?.inicio || pedido.dataHora);
  const fim = pedido.disponibilidadeId?.fim
    ? new Date(pedido.disponibilidadeId.fim)
    : null;
  const antesDeComecar = agora < inicio;
  const lista = [];

  if (pedido.status === "pendente" && antesDeComecar) {
    lista.push("confirmar", "recusar", "cancelar");
  }
  if (pedido.status === "agendada" && antesDeComecar) {
    lista.push("cancelar");
  }
  if (pedido.status === "agendada" && fim && agora >= fim) {
    lista.push("concluir");
  }
  return lista;
}

export default function AgendaGestor({ sessao }) {
  const [agendamentos, setAgendamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  const [alvo, setAlvo] = useState(null); // { pedido, chave }
  const [motivo, setMotivo] = useState("");
  const [erroDialogo, setErroDialogo] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function carregar() {
    setCarregando(true);
    setErro("");
    try {
      const { agendamentos } = await apiRequest("/agendamentos", {
        token: sessao.token,
      });
      setAgendamentos(agendamentos);
    } catch (e) {
      setErro(mensagemDeErro(e, "Não foi possível carregar os pedidos."));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  function abrirDialogo(pedido, chave) {
    setAlvo({ pedido, chave });
    setMotivo("");
    setErroDialogo("");
  }

  function fecharDialogo() {
    if (enviando) return;
    setAlvo(null);
  }

    async function enviar() {
    const acao = ACOES[alvo.chave];
    const motivoLimpo = motivo.trim();

    if (
      acao.exigeMotivo &&
      (motivoLimpo.length < 1 || motivoLimpo.length > 500)
    ) {
      setErroDialogo("Informe um motivo de 1 a 500 caracteres.");
      return;
    }
        const nome = alvo.pedido.pacienteId?.nomeCompleto || "paciente";
            const body = { status: acao.status };
    if (acao.exigeMotivo) body.motivo = motivoLimpo;

    setEnviando(true);
    setErroDialogo("");
    try {
      await apiRequest(`/agendamentos/${alvo.pedido._id}/status`, {
        method: "PATCH",
        body,
        token: sessao.token,
      });
      setMensagem(`Pedido de ${nome} ${acao.sucesso}.`);
      setAlvo(null);
      await carregar();
    } catch (e) {
      if (e.status === 409) {
        setMensagem(
          "Este pedido já foi alterado por outra pessoa. A lista foi atualizada."
        );
        setAlvo(null);
        await carregar();
      } else {
        setErroDialogo(
          mensagemDeErro(e, "Não foi possível enviar. Tente de novo.")
        );
      }
    } finally {
      setEnviando(false);
    }
  }

  if (carregando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator />
        <Text>Carregando pedidos...</Text>
      </View>
    );
  }

  if (erro) {
    return (
      <View style={styles.centro}>
        <Text>{erro}</Text>
        <Button mode="contained" onPress={carregar}>
          Tentar de novo
        </Button>
      </View>
    );
  }

  function renderPedido({ item }) {
    const inicio = item.disponibilidadeId?.inicio || item.dataHora;
    const fim = item.disponibilidadeId?.fim;
    const acoes = acoesPermitidas(item);

    return (
      <Card style={styles.card}>
        <Card.Content style={styles.conteudo}>
          <Text variant="titleMedium">
            {item.pacienteId?.nomeCompleto || "Paciente não informado"}
          </Text>
          <Text>
            Profissional: {item.medicoId?.nomeCompleto || "Não informado"}
            {item.medicoId?.especialidade
              ? ` (${item.medicoId.especialidade})`
              : ""}
          </Text>
          <Text>Dia: {formatarDia(inicio)}</Text>
          <Text>
            Horário: {formatarHora(inicio)}
            {fim ? ` às ${formatarHora(fim)}` : ""}
          </Text>
          <Text>Status: {ROTULOS_STATUS[item.status] || item.status}</Text>
          {item.motivo ? <Text>Motivo: {item.motivo}</Text> : null}

          {acoes.length > 0 ? (
            <View style={styles.acoes}>
              {acoes.map((chave) => (
                <Button
                  key={chave}
                  mode={chave === "confirmar" ? "contained" : "outlined"}
                  compact
                  onPress={() => abrirDialogo(item, chave)}
                >
                  {ACOES[chave].rotulo}
                </Button>
              ))}
            </View>
          ) : (
            <Text>Nenhuma ação disponível agora.</Text>
          )}
        </Card.Content>
      </Card>
    );
  }

  const acaoAtual = alvo ? ACOES[alvo.chave] : null;

  return (
    <View style={styles.tela}>
      <FlatList
        data={agendamentos}
        keyExtractor={(item) => item._id}
        renderItem={renderPedido}
        contentContainerStyle={styles.lista}
        ListHeaderComponent={
          <View style={styles.conteudo}>
            <Button mode="outlined" onPress={carregar}>
              Atualizar lista
            </Button>
            {mensagem ? <Text>{mensagem}</Text> : null}
          </View>
        }
        ListEmptyComponent={
          <Text>Nenhum pedido encontrado para a sua clínica.</Text>
        }
      />

      <Portal>
        <Dialog visible={!!alvo} onDismiss={fecharDialogo}>
          <Dialog.Title>{acaoAtual?.rotulo} pedido</Dialog.Title>
          <Dialog.Content style={styles.conteudo}>
            <Text>
              Deseja {acaoAtual?.rotulo.toLowerCase()} o pedido de{" "}
              {alvo?.pedido.pacienteId?.nomeCompleto || "paciente"}?
            </Text>
            {acaoAtual?.exigeMotivo ? (
              <TextInput
                label="Motivo"
                mode="outlined"
                value={motivo}
                onChangeText={setMotivo}
                maxLength={500}
                multiline
                disabled={enviando}
              />
            ) : null}
            {erroDialogo ? <Text>{erroDialogo}</Text> : null}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={fecharDialogo} disabled={enviando}>
              Voltar
            </Button>
            <Button onPress={enviar} disabled={enviando} loading={enviando}>
              {enviando ? "Enviando" : "Confirmar"}
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
  },
  centro: {
    flex: 1,
    padding: 24,
    gap: 16,
    justifyContent: "center",
  },
  lista: {
    padding: 16,
    gap: 12,
  },
  card: {
    marginBottom: 4,
  },
  conteudo: {
    gap: 8,
  },
  acoes: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },
});