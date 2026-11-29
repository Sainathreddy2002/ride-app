import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useDriveSession } from '../context/DriveSessionContext';
import { SignInScreen } from '../screens/SignInScreen';
import { MapScreen } from '../screens/MapScreen';
import { DrivesScreen } from '../screens/DrivesScreen';
import { KeepConfirmScreen } from '../screens/KeepConfirmScreen';
import { GarageScreen } from '../screens/GarageScreen';
import { AccountScreen } from '../screens/AccountScreen';
import { colors } from '../theme';

export type RootTabParamList = {
  Map: undefined;
  Drives: undefined;
  Keep: undefined;
  Garage: undefined;
  Account: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();
const Stack = createNativeStackNavigator();

function MainTabs() {
  const { pendingKeep } = useDriveSession();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.bg },
        headerShadowVisible: false,
        headerTitleStyle: { fontWeight: '700', color: colors.ink },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.line,
        },
        tabBarIcon: ({ color, size }) => {
          const map: Record<keyof RootTabParamList, keyof typeof Ionicons.glyphMap> =
            {
              Map: 'map-outline',
              Drives: 'speedometer-outline',
              Keep: 'checkmark-circle-outline',
              Garage: 'car-outline',
              Account: 'person-outline',
            };
          return (
            <Ionicons name={map[route.name]} size={size} color={color} />
          );
        },
      })}
    >
      <Tab.Screen name="Map" component={MapScreen} />
      <Tab.Screen name="Drives" component={DrivesScreen} />
      <Tab.Screen
        name="Keep"
        component={KeepConfirmScreen}
        options={{
          title: 'Keep?',
          tabBarBadge: pendingKeep ? '!' : undefined,
        }}
      />
      <Tab.Screen name="Garage" component={GarageScreen} />
      <Tab.Screen name="Account" component={AccountScreen} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.bg,
        }}
      >
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <Stack.Screen name="Main" component={MainTabs} />
        ) : (
          <Stack.Screen name="SignIn" component={SignInScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
