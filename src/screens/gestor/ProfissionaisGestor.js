import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import {
  ActivityIndicator,
  Button,
  Card,
  Text,
  TextInput,
} from "react-native-paper";
import { apiRequest } from "../../services/api";
import { mensagemDeErro } from "./mensagemErro";

export default function ProfissionaisGestor({ sessao }) {
  const [medicos, setMedicos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  const [editandoId, setEditandoId] = useState(null);
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [especialidade, setEspecialidade] = useState("");
  const [erroForm, setErroForm] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function carregar() {
    setCarregando(true);
    setErro("");
    try {
      const { medicos } = await apiRequest("/medicos", {
        token: sessao.token,
      });
      setMedicos(medicos);
    } catch (e) {
      setErro(mensagemDeErro(e, "Não foi possível carregar os profissionais."));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  function limparFormulario() {
    setEditandoId(null);
    setNomeCompleto("");
    setEspecialidade("");
    setErroForm("");
  }

  function comecarEdicao(medico) {
    setEditandoId(medico._id);
    setNomeCompleto(medico.nomeCompleto || "");
    setEspecialidade(medico.especialidade || "");
    setErroForm("");
    setMensagem("");
  }

  async function salvar() {
    const nome = nomeCompleto.trim();
    const esp = especialidade.trim();

    if (nome.length < 3 || esp.length < 3) {
      setErroForm(
        "Nome completo e especialidade precisam ter pelo menos 3 caracteres."
      );
      return;
    }

    setEnviando(true);
    setErroForm("");
    try {
      const body = { nomeCompleto: nome, especialidade: esp };
      if (editandoId) {
        await apiRequest(`/medicos/${editandoId}`, {
          method: "PATCH",
          body,
          token: sessao.token,
        });
        setMensagem(`Profissional ${nome} atualizado.`);
      } else {
        await apiRequest("/medicos", {
          method: "POST",
          body,
          token: sessao.token,
        });
        setMensagem(`Profissional ${nome} cadastrado.`);
      }
      limparFormulario();
      await carregar();
    } catch (e) {
      setErroForm(mensagemDeErro(e, "Não foi possível salvar. Tente de novo."));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text variant="titleMedium">
        {editandoId ? "Editar profissional" : "Cadastrar profissional"}
      </Text>

      <TextInput
        label="Nome completo"
        mode="outlined"
        value={nomeCompleto}
        onChangeText={setNomeCompleto}
        disabled={enviando}
      />

      <TextInput
        label="Especialidade"
        mode="outlined"
        value={especialidade}
        onChangeText={setEspecialidade}
        disabled={enviando}
      />

      {erroForm ? <Text>{erroForm}</Text> : null}

      <Button
        mode="contained"
        onPress={salvar}
        disabled={enviando}
        loading={enviando}
      >
        {enviando ? "Salvando" : editandoId ? "Salvar alterações" : "Cadastrar"}
      </Button>

      {editandoId ? (
        <Button mode="outlined" onPress={limparFormulario} disabled={enviando}>
          Cancelar edição
        </Button>
      ) : null}

      {mensagem ? <Text>{mensagem}</Text> : null}

      <Text variant="titleMedium">Profissionais da clínica</Text>

      {carregando ? (
        <View style={styles.centro}>
          <ActivityIndicator />
          <Text>Carregando profissionais...</Text>
        </View>
      ) : erro ? (
        <View style={styles.centro}>
          <Text>{erro}</Text>
          <Button mode="contained" onPress={carregar}>
            Tentar de novo
          </Button>
        </View>
      ) : medicos.length === 0 ? (
        <Text>Nenhum profissional cadastrado ainda.</Text>
      ) : (
        medicos.map((medico) => (
          <Card key={medico._id}>
            <Card.Content style={styles.conteudo}>
              <Text variant="titleMedium">{medico.nomeCompleto}</Text>
              <Text>Especialidade: {medico.especialidade}</Text>
              <Button
                mode="outlined"
                compact
                onPress={() => comecarEdicao(medico)}
                disabled={enviando}
              >
                Editar
              </Button>
            </Card.Content>
          </Card>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    gap: 16,
  },
  centro: {
    gap: 16,
  },
  conteudo: {
    gap: 8,
  },
});