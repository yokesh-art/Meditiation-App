import React, {useState, useEffect} from 'react';
import {View, ActivityIndicator} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {NavigationContainer} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {SafeAreaProvider} from 'react-native-safe-area-context';

// ✅ LUCIDE ICONS (NEW)
import {Home, Compass, Calendar, User} from 'lucide-react-native';

import OnboardingScreen from './screens/OnboardingScreen';
import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';
import SessionScreen from './screens/SessionScreen';
import ExploreScreen from './screens/ExploreScreen';
import EventsScreen from './screens/EventsScreen';
import ProfileScreen from './screens/ProfileScreen';
import PostDetailScreen from './screens/PostDetailScreen';
import RegisterScreen from './screens/RegisterScreen';

import {COLORS as C} from './constants/colors';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const ONBOARDING_KEY = '@calmspace_onboarded';

/* =========================
   HOME STACK
========================= */
function HomeStack(): React.JSX.Element {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen
        name="Session"
        component={SessionScreen}
        options={{
          presentation: 'fullScreenModal',
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
}

/* =========================
   TABS (LUCIDE ICONS)
========================= */
function Tabs({onResetOnboarding, onLogout}: any): React.JSX.Element {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: C.white,
          borderTopColor: C.border,
          borderTopWidth: 1,
          paddingBottom: 8,
          paddingTop: 8,
          height: 60,
        },
        tabBarActiveTintColor: C.blue.accent,
        tabBarInactiveTintColor: C.hint,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}>
      {/* HOME */}
      <Tab.Screen
        name="HomeTab"
        component={HomeStack}
        options={{
          title: 'Home',
          tabBarIcon: ({color, size}) => <Home size={size} color={color} />,
        }}
      />

      {/* EXPLORE */}
      <Tab.Screen
        name="Explore"
        component={ExploreScreen}
        options={{
          title: 'Explore',
          tabBarIcon: ({color, size}) => <Compass size={size} color={color} />,
        }}
      />

      {/* EVENTS */}
      <Tab.Screen
        name="Events"
        component={EventsScreen}
        options={{
          title: 'Events',
          tabBarIcon: ({color, size}) => <Calendar size={size} color={color} />,
        }}
      />

      {/* PROFILE */}
      <Tab.Screen
        name="Profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({color, size}) => <User size={size} color={color} />,
        }}>
        {props => (
          <ProfileScreen
            {...props}
            onResetOnboarding={onResetOnboarding}
            onLogout={onLogout}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

/* =========================
   ROOT NAVIGATOR
========================= */
function RootNavigator({onResetOnboarding, onLogout}: any) {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{headerShown: false}}>
        <Stack.Screen name="Main">
          {() => (
            <Tabs onResetOnboarding={onResetOnboarding} onLogout={onLogout} />
          )}
        </Stack.Screen>

        <Stack.Screen
          name="PostDetail"
          component={PostDetailScreen}
          options={{
            title: 'Article',
            headerShown: true,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

/* =========================
   APP
========================= */
export default function App(): React.JSX.Element {
  const [loading, setLoading] = useState(true);
  const [onboarded, setOnboarded] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const onboardValue = await AsyncStorage.getItem(ONBOARDING_KEY);
        const token = await AsyncStorage.getItem('token');

        console.log('📦 STORED TOKEN:', token ? 'Present' : 'Missing');

        setOnboarded(onboardValue === 'true');
        setLoggedIn(!!token);
      } catch (err) {
        console.log('❌ INIT ERROR:', err);
        setOnboarded(false);
        setLoggedIn(false);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  const finishOnboarding = async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    setOnboarded(true);
  };

  const handleLogin = () => setLoggedIn(true);

  const handleLogout = async () => {
    console.log('🚪 APP LOGOUT');
    await AsyncStorage.multiRemove(['token', '@calmspace_logged_in']);
    setLoggedIn(false);
  };

  const forceShowOnboarding = async () => {
    await AsyncStorage.multiRemove([
      ONBOARDING_KEY,
      'token',
      '@calmspace_logged_in',
    ]);
    setOnboarded(false);
    setLoggedIn(false);
  };

  if (loading) {
    return (
      <SafeAreaProvider>
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: C.bg,
          }}>
          <ActivityIndicator size="large" color={C.blue.accent} />
        </View>
      </SafeAreaProvider>
    );
  }

  if (!onboarded) {
    return (
      <SafeAreaProvider>
        <OnboardingScreen onFinish={finishOnboarding} />
      </SafeAreaProvider>
    );
  }

  if (!loggedIn) {
    return (
      <SafeAreaProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{headerShown: false}}>
            <Stack.Screen name="Login">
              {props => <LoginScreen {...props} onLogin={handleLogin} />}
            </Stack.Screen>

            <Stack.Screen name="Register">
              {props => <RegisterScreen {...props} onLogin={handleLogin} />}
            </Stack.Screen>
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <RootNavigator
        onResetOnboarding={forceShowOnboarding}
        onLogout={handleLogout}
      />
    </SafeAreaProvider>
  );
}
