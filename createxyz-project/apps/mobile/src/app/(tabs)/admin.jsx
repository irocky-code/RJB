import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  RefreshControl,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  DollarSign,
  Users,
  TrendingUp,
  Clock,
  Eye,
  CheckCircle,
  XCircle,
  MoreVertical,
  AlertCircle,
  Printer,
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

export default function AdminDashboard() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const [fontsLoaded] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });

  // Fetch admin dashboard data from API
  const { data: dashboardData = {}, refetch } = useQuery({
    queryKey: ["adminDashboard"],
    queryFn: async () => {
      const response = await fetch("/api/admin/dashboard");
      if (!response.ok) {
        throw new Error(
          `Failed to fetch dashboard data: ${response.status} ${response.statusText}`,
        );
      }
      return response.json();
    },
    staleTime: 60000, // 1 minute
  });

  if (!fontsLoaded) {
    return null;
  }

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return colors.brand.success;
      case "pending":
        return colors.brand.warning;
      case "failed":
        return colors.brand.error;
      case "in_progress":
        return colors.brand.secondary;
      default:
        return colors.tertiary;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return CheckCircle;
      case "pending":
        return Clock;
      case "failed":
        return XCircle;
      case "in_progress":
        return AlertCircle;
      default:
        return Clock;
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const renderStatsCard = (title, value, Icon, color) => (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: 16,
        padding: 20,
        flex: 1,
        marginHorizontal: 4,
        borderWidth: 1,
        borderColor: colors.cardBorder,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: isDark ? 0.3 : 0.1,
        shadowRadius: 4,
        elevation: 3,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: color + "20",
            justifyContent: "center",
            alignItems: "center",
            marginRight: 8,
          }}
        >
          <Icon size={16} color={color} />
        </View>
      </View>
      <Text
        style={{
          fontFamily: "Montserrat_700Bold",
          fontSize: 20,
          color: colors.primary,
          marginBottom: 4,
        }}
      >
        {value}
      </Text>
      <Text
        style={{
          fontFamily: "Montserrat_400Regular",
          fontSize: 12,
          color: colors.secondary,
        }}
      >
        {title}
      </Text>
    </View>
  );

  const renderTransactionItem = ({ item }) => {
    const StatusIcon = getStatusIcon(item.status);
    const statusColor = getStatusColor(item.status);

    return (
      <TouchableOpacity
        style={{
          backgroundColor: colors.surface,
          borderRadius: 12,
          padding: 16,
          marginBottom: 12,
          borderWidth: 1,
          borderColor: colors.cardBorder,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: 8,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: "Montserrat_600SemiBold",
                fontSize: 16,
                color: colors.primary,
                marginBottom: 4,
              }}
            >
              {item.clientName}
            </Text>
            <Text
              style={{
                fontFamily: "Montserrat_400Regular",
                fontSize: 14,
                color: colors.secondary,
              }}
            >
              {item.fromCurrency} → {item.toCurrency}
            </Text>
          </View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: statusColor + "20",
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 12,
            }}
          >
            <StatusIcon size={12} color={statusColor} />
            <Text
              style={{
                fontFamily: "Montserrat_500Medium",
                fontSize: 11,
                color: statusColor,
                marginLeft: 4,
                textTransform: "capitalize",
              }}
            >
              {item.status}
            </Text>
          </View>
        </View>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontFamily: "Montserrat_700Bold",
              fontSize: 18,
              color: colors.primary,
            }}
          >
            {formatCurrency(item.amount)}
          </Text>

          <TouchableOpacity>
            <MoreVertical size={16} color={colors.tertiary} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderVisitItem = ({ item }) => {
    const StatusIcon = getStatusIcon(item.status);
    const statusColor = getStatusColor(item.status);

    return (
      <View
        style={{
          backgroundColor: colors.surface,
          borderRadius: 12,
          padding: 16,
          marginBottom: 12,
          borderWidth: 1,
          borderColor: colors.cardBorder,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: "Montserrat_600SemiBold",
                fontSize: 16,
                color: colors.primary,
                marginBottom: 4,
              }}
            >
              {item.clientName}
            </Text>
            <Text
              style={{
                fontFamily: "Montserrat_400Regular",
                fontSize: 14,
                color: colors.secondary,
              }}
            >
              {item.purpose}
            </Text>
          </View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: statusColor + "20",
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 12,
            }}
          >
            <StatusIcon size={12} color={statusColor} />
            <Text
              style={{
                fontFamily: "Montserrat_500Medium",
                fontSize: 11,
                color: statusColor,
                marginLeft: 4,
                textTransform: "capitalize",
              }}
            >
              {item.status.replace("_", " ")}
            </Text>
          </View>
        </View>
      </View>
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
              Welcome, Yassin
            </Text>
            <Text
              style={{
                fontFamily: "Montserrat_400Regular",
                fontSize: 14,
                color: colors.secondary,
                marginTop: 4,
              }}
            >
              Admin Dashboard
            </Text>
          </View>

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
            <Printer size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Stats Cards */}
        <View
          style={{
            padding: 20,
            paddingBottom: 0,
          }}
        >
          <Text
            style={{
              fontFamily: "Montserrat_600SemiBold",
              fontSize: 12,
              color: colors.secondary,
              letterSpacing: 1,
              marginBottom: 16,
            }}
          >
            TODAY'S OVERVIEW
          </Text>

          <View
            style={{
              flexDirection: "row",
              marginBottom: 20,
              marginHorizontal: -4,
            }}
          >
            {renderStatsCard(
              "Daily Transactions",
              dashboardData.stats?.dailyTransactions || "0",
              DollarSign,
              colors.brand.success,
            )}
            {renderStatsCard(
              "Active Clients",
              dashboardData.stats?.activeClients || "0",
              Users,
              colors.brand.secondary,
            )}
          </View>

          <View
            style={{
              flexDirection: "row",
              marginBottom: 32,
              marginHorizontal: -4,
            }}
          >
            {renderStatsCard(
              "Total Volume",
              formatCurrency(dashboardData.stats?.totalVolume || 0),
              TrendingUp,
              colors.brand.primary,
            )}
            {renderStatsCard(
              "All Transactions",
              dashboardData.stats?.totalTransactions || "0",
              Clock,
              colors.brand.warning,
            )}
          </View>
        </View>

        {/* Tab Navigation */}
        <View
          style={{
            flexDirection: "row",
            paddingHorizontal: 20,
            marginBottom: 20,
          }}
        >
          <TouchableOpacity
            onPress={() => setActiveTab("transactions")}
            style={{
              backgroundColor:
                activeTab === "transactions" ? colors.buttonBg : colors.surface,
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: 20,
              marginRight: 12,
            }}
          >
            <Text
              style={{
                fontFamily: "Montserrat_600SemiBold",
                fontSize: 14,
                color:
                  activeTab === "transactions" ? "#FFFFFF" : colors.primary,
              }}
            >
              Transactions
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab("visits")}
            style={{
              backgroundColor:
                activeTab === "visits" ? colors.buttonBg : colors.surface,
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: 20,
            }}
          >
            <Text
              style={{
                fontFamily: "Montserrat_600SemiBold",
                fontSize: 14,
                color: activeTab === "visits" ? "#FFFFFF" : colors.primary,
              }}
            >
              Client Visits
            </Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View
          style={{
            paddingHorizontal: 20,
            paddingBottom: insets.bottom + 20,
          }}
        >
          {activeTab === "transactions" ? (
            <FlatList
              data={dashboardData.recentTransactions || []}
              renderItem={renderTransactionItem}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
            />
          ) : (
            <FlatList
              data={dashboardData.clientVisits || []}
              renderItem={renderVisitItem}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}
