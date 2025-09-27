import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Receipt,
  DollarSign,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Printer,
  MoreVertical,
  Search,
} from 'lucide-react-native';
import { useTheme } from '@/components/theme';
import { useAuth } from '@/utils/auth/useAuth';

export default function InvoicesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { auth } = useAuth();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all'); // all, pending, completed, failed

  // Fetch transactions/invoices
  const { data: transactions = [], refetch, isLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: async () => {
      const response = await fetch('/api/transactions');
      if (!response.ok) {
        throw new Error('Failed to fetch transactions');
      }
      return response.json();
    },
    staleTime: 60000,
  });

  // Print receipt mutation
  const printMutation = useMutation({
    mutationFn: async (transactionId) => {
      const response = await fetch('/api/printer/test-print', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactionId }),
      });
      if (!response.ok) {
        throw new Error('Failed to print receipt');
      }
      return response.json();
    },
    onSuccess: () => {
      Alert.alert('Success', 'Receipt sent to printer');
      queryClient.invalidateQueries(['transactions']);
    },
    onError: () => {
      Alert.alert('Error', 'Failed to print receipt');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const filteredTransactions = transactions.filter((transaction) => {
    if (filter === 'all') return true;
    return transaction.status === filter;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return colors.brand.success;
      case 'pending':
        return colors.brand.warning;
      case 'failed':
        return colors.brand.error;
      default:
        return colors.tertiary;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return CheckCircle;
      case 'pending':
        return Clock;
      case 'failed':
        return XCircle;
      default:
        return Clock;
    }
  };

  const formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  };

  const handlePrint = (transactionId) => {
    Alert.alert(
      'Print Receipt',
      'Send this transaction receipt to the thermal printer?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Print', onPress: () => printMutation.mutate(transactionId) },
      ]
    );
  };

  const renderTransactionItem = ({ item }) => {
    const StatusIcon = getStatusIcon(item.status);
    const statusColor = getStatusColor(item.status);

    return (
      <TouchableOpacity
        style={{
          backgroundColor: colors.surface,
          borderRadius: 16,
          padding: 20,
          marginBottom: 16,
          borderWidth: 1,
          borderColor: colors.cardBorder,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: isDark ? 0.3 : 0.1,
          shadowRadius: 4,
          elevation: 3,
        }}
        onPress={() => router.push(`/transaction/${item.id}`)}
      >
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 12,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: 'Montserrat_700Bold',
                fontSize: 18,
                color: colors.primary,
                marginBottom: 4,
              }}
            >
              {item.client_name || item.clientName}
            </Text>
            <Text
              style={{
                fontFamily: 'Montserrat_500Medium',
                fontSize: 14,
                color: colors.secondary,
                marginBottom: 2,
              }}
            >
              {item.from_currency || item.fromCurrency} → {item.to_currency || item.toCurrency}
            </Text>
            <Text
              style={{
                fontFamily: 'Montserrat_400Regular',
                fontSize: 12,
                color: colors.tertiary,
              }}
            >
              {new Date(item.created_at).toLocaleDateString()}
            </Text>
          </View>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: statusColor + '20',
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 16,
            }}
          >
            <StatusIcon size={14} color={statusColor} />
            <Text
              style={{
                fontFamily: 'Montserrat_600SemiBold',
                fontSize: 12,
                color: statusColor,
                marginLeft: 6,
                textTransform: 'capitalize',
              }}
            >
              {item.status}
            </Text>
          </View>
        </View>

        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <View>
            <Text
              style={{
                fontFamily: 'Montserrat_800ExtraBold',
                fontSize: 24,
                color: colors.primary,
              }}
            >
              {formatCurrency(item.amount)}
            </Text>
            <Text
              style={{
                fontFamily: 'Montserrat_500Medium',
                fontSize: 14,
                color: colors.secondary,
                marginTop: 2,
              }}
            >
              Fee: {formatCurrency(item.total_fee || item.totalFee)}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => handlePrint(item.id)}
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: colors.brand.primary + '20',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Printer size={20} color={colors.brand.primary} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderFilterButton = (filterType, title) => (
    <TouchableOpacity
      onPress={() => setFilter(filterType)}
      style={{
        backgroundColor: filter === filterType ? colors.buttonBg : colors.surface,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 12,
        borderWidth: 1,
        borderColor: filter === filterType ? colors.buttonBg : colors.border,
      }}
    >
      <Text
        style={{
          fontFamily: 'Montserrat_600SemiBold',
          fontSize: 14,
          color: filter === filterType ? '#FFFFFF' : colors.primary,
        }}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );

  const getStatsForFilter = (statusFilter) => {
    if (statusFilter === 'all') return transactions.length;
    return transactions.filter(t => t.status === statusFilter).length;
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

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
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <View>
            <Text
              style={{
                fontFamily: 'Montserrat_800ExtraBold',
                fontSize: 32,
                color: colors.primary,
              }}
            >
              Invoices
            </Text>
            <Text
              style={{
                fontFamily: 'Montserrat_500Medium',
                fontSize: 16,
                color: colors.secondary,
                marginTop: 4,
              }}
            >
              Manage transactions & receipts
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => router.push('/invoice/create')}
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              backgroundColor: colors.brand.primary,
              justifyContent: 'center',
              alignItems: 'center',
              shadowColor: colors.brand.primary,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 6,
            }}
          >
            <Plus size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Filter Buttons */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginBottom: 8 }}
        >
          {renderFilterButton('all', `All (${getStatsForFilter('all')})`)}
          {renderFilterButton('pending', `Pending (${getStatsForFilter('pending')})`)}
          {renderFilterButton('completed', `Completed (${getStatsForFilter('completed')})`)}
          {renderFilterButton('failed', `Failed (${getStatsForFilter('failed')})`)}
        </ScrollView>
      </View>

      {/* Transactions List */}
      <FlatList
        data={filteredTransactions}
        renderItem={renderTransactionItem}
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
        ListEmptyComponent={
          <View
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 60,
            }}
          >
            <View
              style={{
                width: 120,
                height: 120,
                borderRadius: 60,
                backgroundColor: colors.emptyStateBg,
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: 24,
              }}
            >
              <Receipt size={48} color={colors.tertiary} />
            </View>
            <Text
              style={{
                fontFamily: 'Montserrat_700Bold',
                fontSize: 20,
                color: colors.primary,
                marginBottom: 8,
                textAlign: 'center',
              }}
            >
              No {filter === 'all' ? '' : filter} transactions
            </Text>
            <Text
              style={{
                fontFamily: 'Montserrat_400Regular',
                fontSize: 16,
                color: colors.secondary,
                textAlign: 'center',
                lineHeight: 22,
              }}
            >
              {filter === 'all' 
                ? 'Create your first invoice to get started'
                : `No ${filter} transactions found`
              }
            </Text>
          </View>
        }
      />
    </View>
  );
}