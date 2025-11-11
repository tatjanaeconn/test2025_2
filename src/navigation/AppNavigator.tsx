import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';

// Screens
import LoginScreen from '../screens/LoginScreen';
import ChatScreen from '../screens/ChatScreen';
import RoundPlanningScreen from '../screens/RoundPlanningScreen';
import HandicapScreen from '../screens/HandicapScreen';
import ScoringScreen from '../screens/ScoringScreen';
import ProfileScreen from '../screens/ProfileScreen';
import CreateRoundScreen from '../screens/CreateRoundScreen';
import LiveScorecardScreen from '../screens/LiveScorecardScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Main Tab Navigator
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';

          if (route.name === 'Chat') {
            iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
          } else if (route.name === 'Runden') {
            iconName = focused ? 'calendar' : 'calendar-outline';
          } else if (route.name === 'Handicap') {
            iconName = focused ? 'stats-chart' : 'stats-chart-outline';
          } else if (route.name === 'Scoring') {
            iconName = focused ? 'golf' : 'golf-outline';
          } else if (route.name === 'Profil') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2e7d32',
        tabBarInactiveTintColor: 'gray',
      })}
    >
      <Tab.Screen name="Chat" component={ChatScreen} />
      <Tab.Screen name="Runden" component={RoundPlanningScreen} />
      <Tab.Screen name="Handicap" component={HandicapScreen} />
      <Tab.Screen name="Scoring" component={ScoringScreen} />
      <Tab.Screen name="Profil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// Root Stack Navigator
export default function AppNavigator() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsAuthenticated(!!user);
    });

    return unsubscribe;
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen
              name="CreateRound"
              component={CreateRoundScreen}
              options={{
                headerShown: true,
                title: 'Neue Runde planen',
                presentation: 'modal'
              }}
            />
            <Stack.Screen
              name="LiveScorecard"
              component={LiveScorecardScreen}
              options={{
                headerShown: true,
                title: 'Live Scoring',
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
