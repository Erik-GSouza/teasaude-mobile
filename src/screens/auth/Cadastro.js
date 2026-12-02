import { useState } from "react";
import { ScrollView, StyleSheet, Alert } from "react-native";
import { Text, TextInput, Button } from "react-native-paper";
import { apiRequest } from "../../services/api";

export default function Cadastro({ navigation }) {
  const [nomeUsuario, setNomeUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");

  const [nomeContato, setNomeContato] = useState("");
  const [telefoneContato, setTelefoneContato] = useState("");
  const [emailContato, setEmailContato] = useState("");

  const [nomeCompleto, setNomeCompleto] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");

  const [erro, setErro] = useState("");

  const [cadastrando, setCadastrando] = useState(false);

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

  async function cadastrar() {
    setErro("");

    if (
      !nomeUsuario.trim() ||
      !senha.trim() ||
      !confirmarSenha ||
      !nomeContato.trim() ||
      !telefoneContato.trim() ||
      !nomeCompleto.trim() ||
      !dataNascimento.trim()
    ) {
      setErro("Preencha todos os campos obrigatórios.");
      return;
    }

    if (senha !== confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }

    const telefone = telefoneContato.replace(/\D/g, "");

    if (telefone.length !== 10 && telefone.length !== 11) {
      setErro("Informe um telefone válido com DDD.");
      return;
    }

    const email = emailContato.trim();

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErro("Informe um e-mail válido.");
      return;
    }

    const nascimento = converterDataNascimento(dataNascimento);

    if (!nascimento) {
      setErro("Informe uma data de nascimento válida.");
      return;
    }

    setCadastrando(true);

    try {
      const dadosCadastro = {
        nomeUsuario: nomeUsuario.trim(),
        senha,
        nomeContato: nomeContato.trim(),
        telefoneContato: telefone,
        nomeCompleto: nomeCompleto.trim(),
        dataNascimento: nascimento,
      };

      if (email) {
        dadosCadastro.emailContato = email;
      }

      await apiRequest("/auth/cadastro", {
        method: "POST",
        body: dadosCadastro,
      });

      Alert.alert(
        "Cadastro realizado",
        "Sua conta foi criada com sucesso! Entre com suas credenciais.",
        [
          {
            text: "Ir para o login",
            onPress: () => navigation.goBack(),
          },
        ],
        { cancelable: false },
      );
    } catch (error) {
      setErro(error.message);
    } finally {
      setCadastrando(false);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text variant="headlineMedium" style={styles.titulo}>
        Crie sua conta
      </Text>

      <Text>Cadastre sua conta e o primeiro paciente.</Text>

      <Text variant="titleLarge" style={styles.secao}>
        Dados de acesso
      </Text>

      <TextInput
        label="Usuário"
        mode="outlined"
        value={nomeUsuario}
        onChangeText={setNomeUsuario}
        autoCapitalize="none"
        autoCorrect={false}
      />

      <TextInput
        label="Senha"
        mode="outlined"
        value={senha}
        onChangeText={setSenha}
        secureTextEntry
      />

      <TextInput
        label="Confirmar senha"
        mode="outlined"
        value={confirmarSenha}
        onChangeText={setConfirmarSenha}
        secureTextEntry
      />

      <Text variant="titleLarge" style={styles.secao}>
        Dados do responsável
      </Text>

      <TextInput
        label="Nome completo do responsável"
        mode="outlined"
        value={nomeContato}
        onChangeText={setNomeContato}
      />

      <TextInput
        label="Telefone com DDD"
        mode="outlined"
        value={telefoneContato}
        onChangeText={setTelefoneContato}
        keyboardType="phone-pad"
      />

      <TextInput
        label="E-mail (opcional)"
        mode="outlined"
        value={emailContato}
        onChangeText={setEmailContato}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <Text variant="titleLarge" style={styles.secao}>
        Dados do paciente
      </Text>

      <TextInput
        label="Nome completo do paciente"
        mode="outlined"
        value={nomeCompleto}
        onChangeText={setNomeCompleto}
      />

      <TextInput
        label="Data de nascimento"
        placeholder="DD/MM/AAAA"
        mode="outlined"
        value={dataNascimento}
        onChangeText={setDataNascimento}
        maxLength={10}
      />

      {erro ? <Text style={styles.erro}>{erro}</Text> : null}

      <Button
        mode="contained"
        onPress={cadastrar}
        loading={cadastrando}
        disabled={cadastrando}
      >
        Criar conta
      </Button>

      <Button
        mode="text"
        onPress={() => navigation.goBack()}
        disabled={cadastrando}
      >
        Voltar ao login
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    gap: 12,
  },
  titulo: {
    fontWeight: "bold",
    textAlign: "center",
  },
  secao: {
    marginTop: 12,
    fontWeight: "bold",
  },

  erro: {
    color: "#B00020",
  },
  sucesso: {
    color: "#15803d",
  },
});
