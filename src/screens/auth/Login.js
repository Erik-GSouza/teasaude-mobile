import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Text, TextInput, Button } from "react-native-paper";
import { apiRequest } from "../../services/api";
import Marca from "../../componentes/Marca";
import { cores } from "../../tema";

export default function Login({ onLogin, navigation }) {
  const [nomeUsuario, setNomeUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function entrar() {
    setErro("");

    if (!nomeUsuario.trim() || !senha) {
      setErro("Preencha todos os campos.");
      return;
    }

    setCarregando(true);

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: {
          nomeUsuario: nomeUsuario.trim(),
          senha,
        },
      });

      if (!data?.token) {
        throw new Error("Token não recebido.");
      }

      const perfilData = await apiRequest("/auth/me", {
        token: data.token,
      });

      const perfil = perfilData?.usuario?.perfil;

      if (!perfil) {
        throw new Error("Perfil não identificado.");
      }

      onLogin({
        token: data.token,
        usuario: perfilData.usuario,
      });
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Marca />

      <View style={styles.hero}>
        <Text style={styles.heroEtiqueta}>TEASAUDE · CUIDADO EM REDE</Text>
        <Text style={styles.heroTitulo}>Cuidado em cada etapa.</Text>
        <Text style={styles.heroTexto}>
          Um espaço para famílias e profissionais organizarem o atendimento de
          crianças e adolescentes neurodivergentes.
        </Text>
      </View>

      <View style={styles.formulario}>
        <Text style={styles.etiqueta}>ÁREA DE ACESSO</Text>
        <Text style={styles.titulo}>Entrar no TeaSaude</Text>
        <Text style={styles.subtitulo}>
          Use os dados da sua conta para acessar o portal.
        </Text>

        <TextInput
          label="Nome de usuário"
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

        {erro ? <Text style={styles.erro}>{erro}</Text> : null}

        <Button
          mode="contained"
          onPress={entrar}
          loading={carregando}
          disabled={carregando}
        >
          Entrar
        </Button>

        <Button
          mode="text"
          onPress={() => navigation.navigate("Cadastro")}
          disabled={carregando}
        >
          Primeiro acesso da família? Criar conta
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
    gap: 16,
  },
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
  heroTitulo: { color: "#FFFFFF", fontSize: 28, fontWeight: "bold" },
  heroTexto: { color: "#FFFFFF" },
  formulario: { gap: 12 },
  etiqueta: {
    color: cores.botao,
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  titulo: { color: cores.titulo, fontSize: 26, fontWeight: "bold" },
  subtitulo: { marginBottom: 4 },
  erro: {
    color: "#B00020",
  },
});