import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Printer,
  Bluetooth,
  Usb,
  Settings as SettingsIcon,
  Moon,
  Sun,
  Wifi,
  Bell,
  Shield,
  HelpCircle,
  LogOut,
  CheckCircle,
  AlertCircle,
  TestTube,
} from "lucide-react-native";
import { useRouter } from "expo-router";
import {
  useFonts,
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
} from "@expo-google-fonts/montserrat";

import { useTheme } from "@/components/theme";

export default function Settings() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, isDark } = useTheme();

  // Printer connection states
  const [printerSettings, setPrinterSettings] = useState({
    bluetoothEnabled: true,
    usbEnabled: true,
    connectedPrinter: null,
    connectionStatus: "disconnected", // disconnected, connecting, connected
    paperSize: "80mm",
  });

  // App settings
  const [appSettings, setAppSettings] = useState({
    darkMode: isDark,
    notifications: true,
    offlineMode: false,
  });

  const [fontsLoaded] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });

  if (!fontsLoaded) {
    return null;
  }

  const handlePrinterScan = () => {
    Alert.alert(
      "Scan for Printers",
      "Searching for available ESC/POS thermal printers...",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Scan",
          onPress: () => {
            // Mock printer discovery
            setTimeout(() => {
              Alert.alert(
                "Printers Found",
                "Found 2 printers:\n• Epson TM-T82III (Bluetooth)\n• Star TSP143III (USB)",
                [{ text: "OK" }],
              );
            }, 2000);
          },
        },
      ],
    );
  };

  const handleTestPrint = async () => {
    Alert.alert(
      "Test Print",
      "Send a test receipt to verify printer connection?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Print Test",
          onPress: async () => {
            try {
              const response = await fetch("/api/printer/test-print", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  printerType: printerSettings.bluetoothEnabled
                    ? "bluetooth"
                    : "usb",
                  paperSize: printerSettings.paperSize,
                }),
              });

              const result = await response.json();

              if (result.success) {
                Alert.alert("Success", result.message);
                // Update printer status to connected on successful test
                setPrinterSettings((prev) => ({
                  ...prev,
                  connectionStatus: "connected",
                }));
              } else {
                Alert.alert("Error", result.error || "Test print failed");
                setPrinterSettings((prev) => ({
                  ...prev,
                  connectionStatus: "disconnected",
                }));
              }
            } catch (error) {
              console.error("Test print error:", error);
              Alert.alert("Error", "Failed to connect to printer");
              setPrinterSettings((prev) => ({
                ...prev,
                connectionStatus: "disconnected",
              }));
            }
          },
        },
      ],
    );
  };

  const renderSettingsSection = (title, children) => (
    <View style={{ marginBottom: 32 }}>
      <Text
        style={{
          fontFamily: "Montserrat_600SemiBold",
          fontSize: 12,
          color: colors.secondary,
          letterSpacing: 1,
          marginBottom: 16,
          paddingHorizontal: 20,
        }}
      >
        {title}
      </Text>
      <View
        style={{
          backgroundColor: colors.surface,
          marginHorizontal: 20,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: colors.cardBorder,
        }}
      >
        {children}
      </View>
    </View>
  );

  const renderSettingsItem = ({
    icon: IconComponent,
    title,
    subtitle,
    onPress,
    rightElement,
    showDivider = true,
  }) => (
    <TouchableOpacity
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderBottomWidth: showDivider ? 1 : 0,
        borderBottomColor: colors.divider,
      }}
      onPress={onPress}
      disabled={!onPress}
    >
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 16,
          backgroundColor: colors.emptyStateBg,
          justifyContent: "center",
          alignItems: "center",
          marginRight: 12,
        }}
      >
        <IconComponent size={16} color={colors.primary} />
      </View>

      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontFamily: "Montserrat_600SemiBold",
            fontSize: 16,
            color: colors.primary,
            marginBottom: subtitle ? 4 : 0,
          }}
        >
          {title}
        </Text>
        {subtitle && (
          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 14,
              color: colors.secondary,
            }}
          >
            {subtitle}
          </Text>
        )}
      </View>

      {rightElement && <View style={{ marginLeft: 12 }}>{rightElement}</View>}
    </TouchableOpacity>
  );

  const getConnectionStatusColor = () => {
    switch (printerSettings.connectionStatus) {
      case "connected":
        return colors.brand.success;
      case "connecting":
        return colors.brand.warning;
      default:
        return colors.brand.error;
    }
  };

  const getConnectionStatusIcon = () => {
    switch (printerSettings.connectionStatus) {
      case "connected":
        return CheckCircle;
      case "connecting":
        return AlertCircle;
      default:
        return AlertCircle;
    }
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
              Settings
            </Text>
            <Text
              style={{
                fontFamily: "Montserrat_400Regular",
                fontSize: 14,
                color: colors.secondary,
                marginTop: 4,
              }}
            >
              Configure RJB TRANZ
            </Text>
          </View>

          <TouchableOpacity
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

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: 20,
          paddingBottom: insets.bottom + 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Printer Settings */}
        {renderSettingsSection(
          "PRINTER CONFIGURATION",
          <>
            {renderSettingsItem({
              icon: Printer,
              title: "Printer Status",
              subtitle: `${printerSettings.connectionStatus.charAt(0).toUpperCase() + printerSettings.connectionStatus.slice(1)} - Paper: ${printerSettings.paperSize}`,
              rightElement: (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    backgroundColor: getConnectionStatusColor() + "20",
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 12,
                  }}
                >
                  {React.createElement(getConnectionStatusIcon(), {
                    size: 12,
                    color: getConnectionStatusColor(),
                  })}
                </View>
              ),
            })}

            {renderSettingsItem({
              icon: Bluetooth,
              title: "Bluetooth Printing",
              subtitle: "Enable BLE thermal printer support",
              rightElement: (
                <Switch
                  value={printerSettings.bluetoothEnabled}
                  onValueChange={(value) =>
                    setPrinterSettings((prev) => ({
                      ...prev,
                      bluetoothEnabled: value,
                    }))
                  }
                  trackColor={{
                    false: colors.inputBorder,
                    true: colors.buttonBg,
                  }}
                  thumbColor={colors.surface}
                />
              ),
            })}

            {renderSettingsItem({
              icon: Usb,
              title: "USB Printing",
              subtitle: "Enable USB thermal printer support",
              rightElement: (
                <Switch
                  value={printerSettings.usbEnabled}
                  onValueChange={(value) =>
                    setPrinterSettings((prev) => ({
                      ...prev,
                      usbEnabled: value,
                    }))
                  }
                  trackColor={{
                    false: colors.inputBorder,
                    true: colors.buttonBg,
                  }}
                  thumbColor={colors.surface}
                />
              ),
            })}

            {renderSettingsItem({
              icon: TestTube,
              title: "Test Print",
              subtitle: "Send a test receipt to verify connection",
              onPress: handleTestPrint,
              showDivider: false,
            })}
          </>,
        )}

        {/* Scanner and Discovery */}
        {renderSettingsSection(
          "DEVICE DISCOVERY",
          <>
            {renderSettingsItem({
              icon: Wifi,
              title: "Scan for Printers",
              subtitle: "Search for available ESC/POS thermal printers",
              onPress: handlePrinterScan,
              showDivider: false,
            })}
          </>,
        )}

        {/* App Settings */}
        {renderSettingsSection(
          "APP PREFERENCES",
          <>
            {renderSettingsItem({
              icon: isDark ? Moon : Sun,
              title: "Theme",
              subtitle: `${isDark ? "Dark" : "Light"} mode is active`,
              rightElement: (
                <Switch
                  value={appSettings.darkMode}
                  onValueChange={(value) =>
                    setAppSettings((prev) => ({ ...prev, darkMode: value }))
                  }
                  trackColor={{
                    false: colors.inputBorder,
                    true: colors.buttonBg,
                  }}
                  thumbColor={colors.surface}
                />
              ),
            })}

            {renderSettingsItem({
              icon: Bell,
              title: "Notifications",
              subtitle: "Rate alerts and transaction updates",
              rightElement: (
                <Switch
                  value={appSettings.notifications}
                  onValueChange={(value) =>
                    setAppSettings((prev) => ({
                      ...prev,
                      notifications: value,
                    }))
                  }
                  trackColor={{
                    false: colors.inputBorder,
                    true: colors.buttonBg,
                  }}
                  thumbColor={colors.surface}
                />
              ),
            })}

            {renderSettingsItem({
              icon: Shield,
              title: "Offline Mode",
              subtitle: "Basic app functions when network is unavailable",
              rightElement: (
                <Switch
                  value={appSettings.offlineMode}
                  onValueChange={(value) =>
                    setAppSettings((prev) => ({ ...prev, offlineMode: value }))
                  }
                  trackColor={{
                    false: colors.inputBorder,
                    true: colors.buttonBg,
                  }}
                  thumbColor={colors.surface}
                />
              ),
              showDivider: false,
            })}
          </>,
        )}

        {/* Support & Info */}
        {renderSettingsSection(
          "SUPPORT & INFO",
          <>
            {renderSettingsItem({
              icon: HelpCircle,
              title: "Help & Support",
              subtitle: "Get help with RJB TRANZ",
              onPress: () =>
                Alert.alert(
                  "Support",
                  "Contact support at support@rjbtranz.com",
                ),
            })}

            {renderSettingsItem({
              icon: LogOut,
              title: "Sign Out",
              subtitle: "Sign out of your admin account",
              onPress: () =>
                Alert.alert("Sign Out", "Are you sure you want to sign out?", [
                  { text: "Cancel", style: "cancel" },
                  { text: "Sign Out", style: "destructive" },
                ]),
              showDivider: false,
            })}
          </>,
        )}

        {/* App Version */}
        <Text
          style={{
            fontFamily: "Montserrat_400Regular",
            fontSize: 12,
            color: colors.tertiary,
            textAlign: "center",
            marginTop: 20,
          }}
        >
          RJB TRANZ v1.0.0
        </Text>
      </ScrollView>
    </View>
  );
}
