import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  FlatList,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Bell,
  Settings as SettingsIcon,
  TrendingUp,
  TrendingDown,
  Minus,
  RefreshCw,
} from "lucide-react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import {
  useFonts,
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
} from "@expo-google-fonts/montserrat";

import { useTheme } from "@/components/theme";

export default function ExchangeRates() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  const [fontsLoaded] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });

  // Fetch exchange rates from API
  const {
    data: exchangeRates = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["exchangeRates"],
    queryFn: async () => {
      const response = await fetch("/api/exchange-rates");
      if (!response.ok) {
        throw new Error(
          `Failed to fetch exchange rates: ${response.status} ${response.statusText}`,
        );
      }
      return response.json();
    },
    staleTime: 30000, // 30 seconds
  });

  if (!fontsLoaded) {
    return null;
  }

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const getChangeColor = (change) => {
    if (change > 0) return colors.rateUp;
    if (change < 0) return colors.rateDown;
    return colors.rateNeutral;
  };

  const getChangeIcon = (change) => {
    if (change > 0) return TrendingUp;
    if (change < 0) return TrendingDown;
    return Minus;
  };

  const formatChange = (change) => {
    const sign = change > 0 ? "+" : "";
    return `${sign}${change.toFixed(3)}`;
  };

  const renderRateCard = ({ item }) => {
    const ChangeIcon = getChangeIcon(item.change_amount);
    const changeColor = getChangeColor(item.change_amount);

    return (
      <TouchableOpacity
        style={{
          backgroundColor: colors.surface,
          borderRadius: 16,
          padding: 20,
          marginBottom: 16,
          borderWidth: 1,
          borderColor: colors.cardBorder,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: isDark ? 0.3 : 0.1,
          shadowRadius: 4,
          elevation: 3,
        }}
      >
        {/* Header with currency pair */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <Text
            style={{
              fontFamily: "Montserrat_700Bold",
              fontSize: 18,
              color: colors.primary,
            }}
          >
            {item.from_currency}/{item.to_currency}
          </Text>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: changeColor + "20",
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 12,
            }}
          >
            <ChangeIcon size={12} color={changeColor} />
            <Text
              style={{
                fontFamily: "Montserrat_600SemiBold",
                fontSize: 12,
                color: changeColor,
                marginLeft: 4,
              }}
            >
              {formatChange(item.change_amount)}
            </Text>
          </View>
        </View>

        {/* Exchange rate */}
        <Text
          style={{
            fontFamily: "Montserrat_600SemiBold",
            fontSize: 24,
            color: colors.primary,
            marginBottom: 8,
          }}
        >
          {parseFloat(item.rate).toFixed(4)}
        </Text>

        {/* Fee information */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 14,
              color: colors.secondary,
            }}
          >
            Fee: {parseFloat(item.fee_percent).toFixed(4)}% + $
            {parseFloat(item.fixed_fee).toFixed(2)}
          </Text>

          <TouchableOpacity>
            <Bell size={16} color={colors.tertiary} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 20,
          paddingBottom: 20,
          backgroundColor: colors.headerBg,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View>
            <Text
              style={{
                fontFamily: "Montserrat_700Bold",
                fontSize: 28,
                color: colors.primary,
              }}
            >
              RJB TRANZ
            </Text>
            <Text
              style={{
                fontFamily: "Montserrat_400Regular",
                fontSize: 14,
                color: colors.secondary,
                marginTop: 4,
              }}
            >
              Real-time Exchange Rates
            </Text>
          </View>

          <View style={{ flexDirection: "row", gap: 16 }}>
            <TouchableOpacity
              onPress={onRefresh}
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: colors.surfaceElevated,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <RefreshCw size={20} color={colors.primary} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push("/(tabs)/settings")}
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: colors.surfaceElevated,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <SettingsIcon size={20} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Exchange Rates List */}
      <FlatList
        data={exchangeRates}
        renderItem={renderRateCard}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 20,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
        ListFooterComponent={() => (
          <View
            style={{
              backgroundColor: colors.surface,
              borderRadius: 16,
              padding: 20,
              marginTop: 8,
              borderWidth: 1,
              borderColor: colors.cardBorder,
            }}
          >
            <Text
              style={{
                fontFamily: "Montserrat_600SemiBold",
                fontSize: 16,
                color: colors.primary,
                marginBottom: 8,
              }}
            >
              Set Rate Alerts
            </Text>
            <Text
              style={{
                fontFamily: "Montserrat_400Regular",
                fontSize: 14,
                color: colors.secondary,
                marginBottom: 16,
              }}
            >
              Get notified when exchange rates reach your target levels
            </Text>
            <TouchableOpacity
              style={{
                backgroundColor: colors.buttonBg,
                paddingHorizontal: 20,
                paddingVertical: 12,
                borderRadius: 24,
                alignSelf: "flex-start",
              }}
            >
              <Text
                style={{
                  fontFamily: "Montserrat_600SemiBold",
                  fontSize: 14,
                  color: "#FFFFFF",
                }}
              >
                Setup Alerts
              </Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}
