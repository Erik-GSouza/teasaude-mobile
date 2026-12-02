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

export default function MinhaFamilia({ sessao }) {
  const [pacientes, setPacientes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [formularioAberto, setFormularioAberto] = useState(false);
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erroFormulario, setErroFormulario] = useState("");
  const [sucesso, setSucesso] = useState("");

  const [editandoId, setEditandoId] = useState(null);

  const listaRef = useRef(null);

  async function carregarPacientes() {
    setCarregando(true);
    setErro("");

    try {
      const resposta = await apiRequest("/pacientes/meus", {
        token: sessao.token,
      });

      if (!Array.isArray(resposta?.data)) {
        throw new Error("Formato de resposta inesperado.");
      }

      setPacientes(resposta.data);
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarPacientes();
  }, []);

  function formatarNascimento(data) {
    if (!data) {
      return "Não informado";
    }

    const [ano, mes, dia] = data.slice(0, 10).split("-");

    return `${dia}/${mes}/${ano}`;
  }

  function converterDataNascimento(valor) {
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(valor)) {
      return null;
    }

    const [dia, mes, ano] = valor.split("/").map(Number);

    const data = new Date(ano, mes - 1, dia);

    if (
      data.getFullYear() !== ano ||
      data.getMonth() !== mes - 1 ||
      data.getDate() !== dia ||
      data > new Date()
    ) {
      return null;
    }

    const [diaTexto, mesTexto, anoTexto] = valor.split("/");

    return `${anoTexto}-${mesTexto}-${diaTexto}`;
  }

  function abrirFormulario() {
    setEditandoId(null);
    setNomeCompleto("");
    setDataNascimento("");
    setErroFormulario("");
    setSucesso("");
    setFormularioAberto(true);
    listaRef.current?.scrollToOffset({
      offset: 0,
      animated: true,
    });
  }

  function fecharFormulario() {
    setEditandoId(null);
    setFormularioAberto(false);
    setNomeCompleto("");
    setDataNascimento("");
    setErroFormulario("");
  }

  function iniciarEdicao(item) {
    setEditandoId(item._id ?? item.id);
    setNomeCompleto(item.nomeCompleto);
    setDataNascimento(formatarNascimento(item.dataNascimento));
    setErroFormulario("");
    setSucesso("");
    setFormularioAberto(true);
    listaRef.current?.scrollToOffset({
      offset: 0,
      animated: true,
    });
  }

  async function salvarPaciente() {
    setErroFormulario("");
    setSucesso("");

    if (!nomeCompleto.trim() || !dataNascimento.trim()) {
      setErroFormulario("Preencha todos os campos.");
      return;
    }

    const nascimento = converterDataNascimento(dataNascimento);

    if (!nascimento) {
      setErroFormulario("Informe uma data de nascimento válida.");
      return;
    }

    setSalvando(true);

    try {
      const editando = editandoId !== null;

      await apiRequest(
        editando ? `/pacientes/meus/${editandoId}` : "/pacientes",
        {
          method: editando ? "PATCH" : "POST",
          token: sessao.token,
          body: {
            nomeCompleto: nomeCompleto.trim(),
            dataNascimento: nascimento,
          },
        },
      );

      fecharFormulario();

      setSucesso(
        editando
          ? "Paciente atualizado com sucesso!"
          : "Paciente cadastrado com sucesso!",
      );

      await carregarPacientes();
    } catch (error) {
      setErroFormulario(error.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text variant="headlineMedium">Minha família</Text>

      <Text>Gerencie os pacientes vinculados à sua conta.</Text>

      <Button
        mode="contained"
        onPress={abrirFormulario}
        disabled={formularioAberto || salvando || carregando}
      >
        Adicionar paciente
      </Button>

      <Button
        mode="outlined"
        onPress={carregarPacientes}
        disabled={carregando || salvando}
      >
        Atualizar
      </Button>

      {sucesso ? <Text style={styles.sucesso}>{sucesso}</Text> : null}

      {erro ? <Text style={styles.erro}>{erro}</Text> : null}

      {carregando ? (
        <ActivityIndicator animating={true} />
      ) : (
        <FlatList
          data={pacientes}
          keyExtractor={(item) => String(item._id ?? item.id)}
          contentContainerStyle={styles.lista}
          keyboardShouldPersistTaps="handled"
          ref={listaRef}
          ListHeaderComponent={
            formularioAberto ? (
              <Card style={styles.formulario}>
                <Card.Content style={styles.cartao}>
                  <Text variant="titleLarge">
                    {editandoId !== null ? "Editar paciente" : "Novo paciente"}
                  </Text>

                  <TextInput
                    label="Nome completo"
                    mode="outlined"
                    value={nomeCompleto}
                    onChangeText={setNomeCompleto}
                    editable={!salvando}
                  />

                  <TextInput
                    label="Data de nascimento"
                    placeholder="DD/MM/AAAA"
                    mode="outlined"
                    value={dataNascimento}
                    onChangeText={setDataNascimento}
                    maxLength={10}
                    editable={!salvando}
                  />

                  {erroFormulario ? (
                    <Text style={styles.erro}>{erroFormulario}</Text>
                  ) : null}

                  <Button
                    mode="contained"
                    onPress={salvarPaciente}
                    loading={salvando}
                    disabled={salvando}
                  >
                    {editandoId !== null
                      ? "Salvar alterações"
                      : "Cadastrar paciente"}
                  </Button>

                  <Button
                    mode="outlined"
                    onPress={fecharFormulario}
                    disabled={salvando}
                  >
                    Cancelar
                  </Button>
                </Card.Content>
              </Card>
            ) : null
          }
          renderItem={({ item }) => (
            <Card>
              <Card.Content style={styles.cartao}>
                <Text variant="titleLarge">{item.nomeCompleto}</Text>

                <Text>
                  Nascimento: {formatarNascimento(item.dataNascimento)}
                </Text>
              </Card.Content>

              <Card.Actions>
                <Button
                  onPress={() => iniciarEdicao(item)}
                  disabled={salvando || formularioAberto}
                >
                  Editar
                </Button>
              </Card.Actions>
            </Card>
          )}
          ListEmptyComponent={
            !erro ? <Text>Nenhum paciente cadastrado.</Text> : null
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
  formulario: {
    marginBottom: 12,
  },
  sucesso: {
    color: "#15803d",
  },
});
