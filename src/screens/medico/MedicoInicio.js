import { useState, useEffect, useRef } from "react";
import { View, StyleSheet, FlatList } from "react-native";
import {
  Text,
  Button,
  Card,
  ActivityIndicator,
  TextInput,
} from "react-native-paper";

import { apiRequest } from "../../services/api";

export default function MedicoInicio({ sessao, onSair }) {
  const [disponibilidades, setDisponibilidades] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [data, setData] = useState("");
  const [horaInicio, setHoraInicio] = useState("");
  const [horaFim, setHoraFim] = useState("");

  const [erroFormulario, setErroFormulario] = useState("");
  const [sucessoFormulario, setSucessoFormulario] = useState("");

  const [publicando, setPublicando] = useState(false);

  const [editandoId, setEditandoId] = useState(null);
  const listaRef = useRef(null);
  const [alterandoStatus, setAlterandoStatus] = useState(null);

  async function carregarDisponibilidades() {
    setCarregando(true);
    setErro("");

    try {
      const data = await apiRequest("/disponibilidades", {
        token: sessao.token,
      });

      if (!Array.isArray(data?.disponibilidades)) {
        throw new Error("Formato de resposta inesperado.");
      }

      setDisponibilidades(data.disponibilidades);
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarDisponibilidades();
  }, []);

  function formatarData(data) {
    return new Date(data).toLocaleString("pt-BR");
  }

  async function alterarStatus(item) {
    const id = item._id ?? item.id;

    setErro("");
    setAlterandoStatus(id);

    try {
      await apiRequest(`/disponibilidades/${id}`, {
        method: "PATCH",
        token: sessao.token,
        body: {
          ativo: !item.ativo,
        },
      });

      await carregarDisponibilidades();
    } catch (error) {
      setErro(error.message);
    } finally {
      setAlterandoStatus(null);
    }
  }

  function montarDataHora(data, hora) {
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data) || !/^\d{2}:\d{2}$/.test(hora)) {
      return null;
    }

    const [dia, mes, ano] = data.split("/").map(Number);
    const [horas, minutos] = hora.split(":").map(Number);

    const resultado = new Date(ano, mes - 1, dia, horas, minutos);

    if (
      resultado.getFullYear() !== ano ||
      resultado.getMonth() !== mes - 1 ||
      resultado.getDate() !== dia ||
      resultado.getHours() !== horas ||
      resultado.getMinutes() !== minutos
    ) {
      return null;
    }

    return resultado;
  }

  function iniciarEdicao(item) {
    setErroFormulario("");
    setSucessoFormulario("");

    const inicio = new Date(item.inicio);
    const fim = new Date(item.fim);

    if (inicio.toDateString() !== fim.toDateString()) {
      setErroFormulario("A edição só permite horários no mesmo dia.");
      listaRef.current?.scrollToOffset({ offset: 0 });
      return;
    }

    setEditandoId(item._id ?? item.id);
    setData(inicio.toLocaleDateString("pt-BR"));
    setHoraInicio(inicio.toTimeString().slice(0, 5));
    setHoraFim(fim.toTimeString().slice(0, 5));
    listaRef.current?.scrollToOffset({
      offset: 0,
      animated: true,
    });
  }

  function cancelarEdicao() {
    setEditandoId(null);
    setData("");
    setHoraInicio("");
    setHoraFim("");
    setErroFormulario("");
    setSucessoFormulario("");
  }

  async function publicarDisponibilidade() {
    setErroFormulario("");
    setSucessoFormulario("");

    if (!data.trim() || !horaInicio.trim() || !horaFim.trim()) {
      setErroFormulario("Preencha todos os campos.");
      return;
    }

    const inicio = montarDataHora(data, horaInicio);
    const fim = montarDataHora(data, horaFim);

    if (!inicio || !fim) {
      setErroFormulario("Informe uma data e horários válidos.");
      return;
    }

    if (inicio.getTime() <= Date.now()) {
      setErroFormulario("O horário de início deve estar no futuro.");
      return;
    }

    if (fim.getTime() <= inicio.getTime()) {
      setErroFormulario("O término deve ser posterior ao início.");
      return;
    }

    setPublicando(true);
    try {
      const editando = editandoId !== null;

      await apiRequest(
        editando ? `/disponibilidades/${editandoId}` : "/disponibilidades",
        {
          method: editando ? "PATCH" : "POST",
          token: sessao.token,
          body: {
            inicio: inicio.toISOString(),
            fim: fim.toISOString(),
          },
        },
      );

      cancelarEdicao();
      setSucessoFormulario(
        editando
          ? "Horário atualizado com sucesso!"
          : "Horário publicado com sucesso!",
      );

      await carregarDisponibilidades();
    } catch (error) {
      setErroFormulario(error.message);
    } finally {
      setPublicando(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text variant="headlineMedium">Minhas disponibilidades</Text>

      <Button
        mode="outlined"
        onPress={carregarDisponibilidades}
        disabled={carregando || publicando || alterandoStatus !== null}
      >
        Atualizar
      </Button>

      {erro ? <Text style={styles.erro}>{erro}</Text> : null}

      {carregando ? (
        <ActivityIndicator animating={true} />
      ) : (
        <FlatList
          data={disponibilidades}
          keyExtractor={(item) => String(item._id ?? item.id)}
          contentContainerStyle={styles.lista}
          keyboardShouldPersistTaps="handled"
          ref={listaRef}
          ListHeaderComponent={
            <Card style={styles.formulario}>
              <Card.Content style={styles.campos}>
                <Text variant="titleLarge">
                  {editandoId !== null
                    ? "Editar disponibilidade"
                    : "Nova disponibilidade"}
                </Text>

                <TextInput
                  label="Data"
                  placeholder="DD/MM/AAAA"
                  mode="outlined"
                  value={data}
                  onChangeText={setData}
                  maxLength={10}
                  editable={!publicando}
                />

                <TextInput
                  label="Horário de início"
                  placeholder="HH:MM"
                  mode="outlined"
                  value={horaInicio}
                  onChangeText={setHoraInicio}
                  maxLength={5}
                  editable={!publicando}
                />

                <TextInput
                  label="Horário de término"
                  placeholder="HH:MM"
                  mode="outlined"
                  value={horaFim}
                  onChangeText={setHoraFim}
                  maxLength={5}
                  editable={!publicando}
                />

                {erroFormulario ? (
                  <Text style={styles.erro}>{erroFormulario}</Text>
                ) : null}

                {sucessoFormulario ? (
                  <Text style={{ color: "#15803d" }}>{sucessoFormulario}</Text>
                ) : null}

                <Button
                  mode="contained"
                  onPress={publicarDisponibilidade}
                  loading={publicando}
                  disabled={publicando || carregando || alterandoStatus !== null}
                >
                  {editandoId !== null
                    ? "Salvar alterações"
                    : "Publicar horário"}
                </Button>

                {editandoId !== null && (
                  <Button
                    mode="outlined"
                    onPress={cancelarEdicao}
                    disabled={publicando}
                  >
                    Cancelar edição
                  </Button>
                )}
              </Card.Content>
            </Card>
          }
          renderItem={({ item }) => (
            <Card>
              <Card.Content>
                <Text>Início: {formatarData(item.inicio)}</Text>

                <Text>Fim: {formatarData(item.fim)}</Text>

                <Text>
                  Status:{" "}
                  {item.ativo === true
                    ? "Ativo"
                    : item.ativo === false
                      ? "Inativo"
                      : "Não informado"}
                </Text>
              </Card.Content>

              <Card.Actions>
                <Button
                  onPress={() => iniciarEdicao(item)}
                  disabled={
                    publicando ||
                    alterandoStatus !== null ||
                    new Date(item.inicio) <= new Date()
                  }
                >
                  Editar
                </Button>

                <Button
                  onPress={() => alterarStatus(item)}
                  loading={alterandoStatus === (item._id ?? item.id)}
                  disabled={
                    publicando ||
                    alterandoStatus !== null ||
                    new Date(item.inicio) <= new Date() ||
                    editandoId !== null ||
                    typeof item.ativo !== "boolean"
                  }
                  textColor={item.ativo ? "#B00020" : "#15803d"}
                >
                  {item.ativo ? "Desativar" : "Ativar"}
                </Button>
              </Card.Actions>
            </Card>
          )}
          ListEmptyComponent={
            !erro ? <Text>Nenhuma disponibilidade cadastrada.</Text> : null
          }
        />
      )}

      <Button mode="outlined" onPress={onSair}>
        Sair
      </Button>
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
  erro: {
    color: "#B00020",
  },

  formulario: {
    marginBottom: 16,
  },
  campos: {
    gap: 12,
  },
});
