import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Login from './src/screens/auth/Login';
import ResponsavelInicio from './src/screens/responsavel/ResponsavelInicio';
import MedicoInicio from './src/screens/medico/MedicoInicio';
import GestorInicio from './src/screens/gestor/GestorInicio';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider>
        <NavigationContainer>
          <Stack.Navigator initialRouteName="Login">

            <Stack.Screen
              name="Login"
              component={Login}
              options={{ headerShown: false }}
            />

            <Stack.Screen
              name="ResponsavelInicio"
              component={ResponsavelInicio}
              options={{ title: 'Responsável' }}
            />

            <Stack.Screen
              name="MedicoInicio"
              component={MedicoInicio}
              options={{ title: 'Médico' }}
            />

            <Stack.Screen
              name="GestorInicio"
              component={GestorInicio}
              options={{ title: 'Gestor' }}
            />

          </Stack.Navigator>
        </NavigationContainer>
      </PaperProvider>
    </SafeAreaProvider>
  );
}