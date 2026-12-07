import { useState } from "react";
import { View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { PaperProvider, Text, Button } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Login from "./src/screens/auth/Login";
import Cadastro from "./src/screens/auth/Cadastro";
import ResponsavelInicio from "./src/screens/responsavel/ResponsavelInicio";
import MinhaFamilia from "./src/screens/responsavel/MinhaFamilia";
import BuscarProfissionais from "./src/screens/responsavel/BuscarProfissionais";
import HorariosProfissional from "./src/screens/responsavel/HorariosProfissional";
import SelecionarPaciente from "./src/screens/responsavel/SelecionarPaciente";
import RevisarSolicitacao from "./src/screens/responsavel/RevisarSolicitacao";
import MeusAgendamentos from "./src/screens/responsavel/MeusAgendamentos";
import DetalheAgendamento from "./src/screens/responsavel/DetalheAgendamento";
import MedicoInicio from "./src/screens/medico/MedicoInicio";
import GestorInicio from "./src/screens/gestor/GestorInicio";
import AgendaGestor from "./src/screens/gestor/AgendaGestor";
import ProfissionaisGestor from "./src/screens/gestor/ProfissionaisGestor";
import { tema, cores } from "./src/tema";

const Stack = createNativeStackNavigator();

export default function App() {
  const [sessao, setSessao] = useState(null);

  function sair() {
    setSessao(null);
  }

  const perfil = sessao?.usuario?.perfil;

  return (
    <SafeAreaProvider>
      <PaperProvider theme={tema}>
        <NavigationContainer>
          <Stack.Navigator
            screenOptions={{
              headerStyle: { backgroundColor: cores.cartao },
              headerTintColor: cores.titulo,
              headerTitleStyle: { fontWeight: "bold" },
              contentStyle: { backgroundColor: cores.fundo },
            }}
          >
            {!sessao ? (
              <>
                <Stack.Screen name="Login" options={{ headerShown: false }}>
                  {(props) => <Login {...props} onLogin={setSessao} />}
                </Stack.Screen>

                <Stack.Screen
                  name="Cadastro"
                  component={Cadastro}
                  options={{ title: "Cadastro" }}
                />
              </>
            ) : perfil === "responsavel" ? (
              <>
                <Stack.Screen
                  name="ResponsavelInicio"
                  options={{ title: "Responsável" }}
                >
                  {(props) => (
                    <ResponsavelInicio
                      {...props}
                      sessao={sessao}
                      onSair={sair}
                    />
                  )}
                </Stack.Screen>

                <Stack.Screen
                  name="MinhaFamilia"
                  options={{ title: "Minha família" }}
                >
                  {(props) => <MinhaFamilia {...props} sessao={sessao} />}
                </Stack.Screen>

                <Stack.Screen
                  name="BuscarProfissionais"
                  options={{ title: "Buscar profissionais" }}
                >
                  {(props) => (
                    <BuscarProfissionais {...props} sessao={sessao} />
                  )}
                </Stack.Screen>

                <Stack.Screen
                  name="HorariosProfissional"
                  options={{ title: "Horários do profissional" }}
                >
                  {(props) => (
                    <HorariosProfissional {...props} sessao={sessao} />
                  )}
                </Stack.Screen>

                <Stack.Screen
                  name="SelecionarPaciente"
                  options={{ title: "Selecionar paciente" }}
                >
                  {(props) => <SelecionarPaciente {...props} sessao={sessao} />}
                </Stack.Screen>

                <Stack.Screen
                  name="RevisarSolicitacao"
                  options={{ title: "Revisar solicitação" }}
                >
                  {(props) => <RevisarSolicitacao {...props} sessao={sessao} />}
                </Stack.Screen>

                <Stack.Screen
                  name="MeusAgendamentos"
                  options={{ title: "Meus agendamentos" }}
                >
                  {(props) => <MeusAgendamentos {...props} sessao={sessao} />}
                </Stack.Screen>

                <Stack.Screen
                  name="DetalheAgendamento"
                  options={{ title: "Detalhe do agendamento" }}
                >
                  {(props) => <DetalheAgendamento {...props} sessao={sessao} />}
                </Stack.Screen>
              </>
            ) : perfil === "medico" ? (
              <Stack.Screen name="MedicoInicio" options={{ title: "Médico" }}>
                {(props) => (
                  <MedicoInicio {...props} sessao={sessao} onSair={sair} />
                )}
              </Stack.Screen>
            ) : perfil === "gestor" ? (
              <>
                <Stack.Screen name="GestorInicio" options={{ title: "Gestor" }}>
                  {(props) => (
                    <GestorInicio {...props} sessao={sessao} onSair={sair} />
                  )}
                </Stack.Screen>

                <Stack.Screen
                  name="AgendaGestor"
                  options={{ title: "Solicitações e agenda" }}
                >
                  {(props) => <AgendaGestor {...props} sessao={sessao} />}
                </Stack.Screen>

                <Stack.Screen
                  name="ProfissionaisGestor"
                  options={{ title: "Profissionais" }}
                >
                  {(props) => <ProfissionaisGestor {...props} sessao={sessao} />}
                </Stack.Screen>
              </>
            ) : (
              <Stack.Screen name="PerfilNaoSuportado">
                {() => (
                  <View style={{ flex: 1, padding: 24, gap: 16 }}>
                    <Text>Perfil ainda não suportado.</Text>
                    <Button mode="contained" onPress={sair}>
                      Sair
                    </Button>
                  </View>
                )}
              </Stack.Screen>
            )}
          </Stack.Navigator>
        </NavigationContainer>
      </PaperProvider>
    </SafeAreaProvider>
  );
}