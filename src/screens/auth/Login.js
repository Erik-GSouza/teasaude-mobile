import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Text, TextInput, Button } from "react-native-paper";
import { apiRequest } from "../../services/api";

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
    <View style={styles.container}>
      <Text variant="headlineLarge" style={styles.titulo}>
        TeaSaude
      </Text>

      <Text style={styles.subtitulo}>Entre na sua conta</Text>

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
        Ainda não tem conta? Cadastre-se
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    gap: 16,
  },
  titulo: {
    textAlign: "center",
    fontWeight: "bold",
  },
  subtitulo: {
    textAlign: "center",
    marginBottom: 16,
  },
  erro: {
    color: "#B00020",
  },
});
