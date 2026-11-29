import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { GarageProvider } from './src/context/GarageContext';
import { DriveSessionProvider } from './src/context/DriveSessionContext';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <GarageProvider>
          <DriveSessionProvider>
            <RootNavigator />
            <StatusBar style="dark" />
          </DriveSessionProvider>
        </GarageProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
