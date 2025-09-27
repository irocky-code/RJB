import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Redirect } from "expo-router";
import { useAuth } from "@/utils/auth/useAuth";
import { useTheme } from "@/components/theme";
import { Building2, TrendingUp, Shield } from "lucide-react-native";

export default function Index() {
  const { signIn, isReady, auth } = useAuth();
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  if (!isReady) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text
          style={{
            fontFamily: "Montserrat_600SemiBold",
            fontSize: 18,
            color: colors.primary,
          }}
        >
          Loading RJB TRANZ...
        </Text>
      </View>
    );
  }

  if (auth) {
    return <Redirect href="/(tabs)" />;
  }

  return (
    <LinearGradient
      colors={["#1e293b", "#334155", "#0f172a"]}
      style={{ flex: 1 }}
      locations={[0, 0.6, 1]}
    >
      <StatusBar style="light" />

      <View
        style={{
          flex: 1,
          paddingTop: insets.top + 40,
          paddingHorizontal: 24,
          justifyContent: "space-between",
        }}
      >
        {/* Header */}
        <View style={{ alignItems: "center", marginTop: 60 }}>
          <View
            style={{
              width: 120,
              height: 120,
              borderRadius: 60,
              backgroundColor: "rgba(59, 130, 246, 0.2)",
              justifyContent: "center",
              alignItems: "center",
              marginBottom: 24,
              borderWidth: 2,
              borderColor: "rgba(59, 130, 246, 0.3)",
            }}
          >
            <Building2 size={48} color="#3B82F6" />
          </View>

          <Text
            style={{
              fontFamily: "Montserrat_800ExtraBold",
              fontSize: 36,
              color: "#FFFFFF",
              textAlign: "center",
              marginBottom: 8,
            }}
          >
            RJB TRANZ
          </Text>

          <Text
            style={{
              fontFamily: "Montserrat_600SemiBold",
              fontSize: 18,
              color: "#94A3B8",
              textAlign: "center",
              marginBottom: 12,
            }}
          >
            Remittance Management System
          </Text>

          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 14,
              color: "#CBD5E1",
              textAlign: "center",
              lineHeight: 20,
            }}
          >
            Streamline your international money transfers and transaction
            management
          </Text>
        </View>

        {/* Features */}
        <View style={{ marginVertical: 40 }}>
          <FeatureItem
            icon={<TrendingUp size={24} color="#10B981" />}
            title="Real-time Exchange Rates"
            subtitle="Live currency conversion with instant updates"
          />
          <FeatureItem
            icon={<Building2 size={24} color="#3B82F6" />}
            title="Invoice Management"
            subtitle="Create, track and manage transaction records"
          />
          <FeatureItem
            icon={<Shield size={24} color="#8B5CF6" />}
            title="Secure Transactions"
            subtitle="Enterprise-grade security for all operations"
          />
        </View>

        {/* Sign In Button */}
        <View style={{ marginBottom: insets.bottom + 40 }}>
          <TouchableOpacity
            onPress={signIn}
            style={{
              backgroundColor: "#3B82F6",
              paddingVertical: 16,
              borderRadius: 16,
              alignItems: "center",
              shadowColor: "#3B82F6",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.3,
              shadowRadius: 16,
              elevation: 8,
            }}
          >
            <Text
              style={{
                fontFamily: "Montserrat_700Bold",
                fontSize: 18,
                color: "#FFFFFF",
              }}
            >
              Sign In to Continue
            </Text>
          </TouchableOpacity>

          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 12,
              color: "#64748B",
              textAlign: "center",
              marginTop: 16,
            }}
          >
            Secure authentication required for access
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
}

function FeatureItem({ icon, title, subtitle }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: "rgba(255, 255, 255, 0.05)",
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.1)",
      }}
    >
      <View
        style={{
          width: 48,
          height: 48,
          borderRadius: 24,
          backgroundColor: "rgba(255, 255, 255, 0.1)",
          justifyContent: "center",
          alignItems: "center",
          marginRight: 16,
        }}
      >
        {icon}
      </View>

      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontFamily: "Montserrat_600SemiBold",
            fontSize: 16,
            color: "#FFFFFF",
            marginBottom: 4,
          }}
        >
          {title}
        </Text>
        <Text
          style={{
            fontFamily: "Montserrat_400Regular",
            fontSize: 13,
            color: "#94A3B8",
            lineHeight: 18,
          }}
        >
          {subtitle}
        </Text>
      </View>
    </View>
  );
}
