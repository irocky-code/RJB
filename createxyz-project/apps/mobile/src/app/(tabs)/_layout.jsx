import { Tabs } from "expo-router";
import { Receipt, Globe, Users, Settings } from "lucide-react-native";
import { useTheme } from "@/components/theme";

export default function TabLayout() {
  const { colors, isDark } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tabBarBg,
          borderTopWidth: 1,
          borderColor: colors.tabBarBorder,
          paddingTop: 4,
          paddingBottom: 8,
          height: 88,
        },
        tabBarActiveTintColor: colors.tabBarActive,
        tabBarInactiveTintColor: colors.tabBarInactive,
        tabBarLabelStyle: {
          fontSize: 12,
          fontFamily: "Montserrat_600SemiBold",
          marginBottom: 4,
        },
      }}
    >
      <Tabs.Screen
        name="invoices"
        options={{
          title: "Invoices",
          tabBarIcon: ({ color, size }) => <Receipt color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="countries"
        options={{
          title: "Countries",
          tabBarIcon: ({ color, size }) => <Globe color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="admin"
        options={{
          title: "Admin",
          tabBarIcon: ({ color, size }) => <Users color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color, size }) => <Settings color={color} size={24} />,
        }}
      />
    </Tabs>
  );
}
