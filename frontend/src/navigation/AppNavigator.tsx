import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import HomeScreen from '../screens/HomeScreen';
import InsightsScreen from '../screens/InsightsScreen';
import TransactionsScreen from '../screens/TransactionsScreen';
import AlertsScreen from '../screens/AlertsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { useAlertStore } from '../store/alertStore';
import { colors } from '../theme/colors';

export type AppTabParamList = {
  Home: undefined;
  Insights: undefined;
  Transactions: undefined;
  Alerts: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<AppTabParamList>();

type TabIconName = {
  [key in keyof AppTabParamList]: { active: string; inactive: string };
};

const TAB_ICONS: TabIconName = {
  Home:         { active: 'home',             inactive: 'home-outline' },
  Insights:     { active: 'bulb',             inactive: 'bulb-outline' },
  Transactions: { active: 'swap-horizontal',  inactive: 'swap-horizontal-outline' },
  Alerts:       { active: 'notifications',    inactive: 'notifications-outline' },
  Settings:     { active: 'settings',         inactive: 'settings-outline' },
};

// Badge shown on the Alerts tab icon when there are unread alerts
const AlertBadge: React.FC<{ count: number; color: string }> = ({ count, color }) => (
  <View style={styles.badgeWrapper}>
    <Icon name="notifications" size={24} color={color} />
    {count > 0 && (
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{count > 99 ? '99+' : count}</Text>
      </View>
    )}
  </View>
);

const AppNavigator: React.FC = () => {
  const { unreadCount, fetch: fetchAlerts } = useAlertStore();

  // Fetch alerts once on mount so the badge is populated immediately
  useEffect(() => {
    fetchAlerts();
  }, []);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.navBackground,
          borderTopColor: colors.navBorder,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: colors.navActive,
        tabBarInactiveTintColor: colors.navInactive,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        tabBarIcon: ({ focused, color, size }) => {
          // Alerts tab gets a custom badge icon
          if (route.name === 'Alerts') {
            return <AlertBadge count={unreadCount} color={color} />;
          }
          const icons = TAB_ICONS[route.name as keyof AppTabParamList];
          const iconName = focused ? icons.active : icons.inactive;
          return <Icon name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Insights" component={InsightsScreen} />
      <Tab.Screen name="Transactions" component={TransactionsScreen} />
      <Tab.Screen
        name="Alerts"
        component={AlertsScreen}
        options={{ tabBarLabel: 'Alerts' }}
      />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  badgeWrapper: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: '#FF6B6B',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '700',
  },
});

export default AppNavigator;
