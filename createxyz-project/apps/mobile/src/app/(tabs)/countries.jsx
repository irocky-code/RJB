import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  TextInput,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import {
  Globe,
  Search,
  TrendingUp,
  TrendingDown,
  DollarSign,
  BarChart3,
  Filter,
  Star,
  MapPin,
} from 'lucide-react-native';
import { useTheme } from '@/components/theme';

// Sample country data with continents
const COUNTRIES_DATA = [
  // Africa
  { code: 'GH', name: 'Ghana', currency: 'GHS', continent: 'Africa', popular: true, flag: '🇬🇭' },
  { code: 'NG', name: 'Nigeria', currency: 'NGN', continent: 'Africa', popular: true, flag: '🇳🇬' },
  { code: 'KE', name: 'Kenya', currency: 'KES', continent: 'Africa', popular: false, flag: '🇰🇪' },
  { code: 'ZA', name: 'South Africa', currency: 'ZAR', continent: 'Africa', popular: false, flag: '🇿🇦' },
  
  // Asia
  { code: 'IN', name: 'India', currency: 'INR', continent: 'Asia', popular: true, flag: '🇮🇳' },
  { code: 'PH', name: 'Philippines', currency: 'PHP', continent: 'Asia', popular: true, flag: '🇵🇭' },
  { code: 'BD', name: 'Bangladesh', currency: 'BDT', continent: 'Asia', popular: false, flag: '🇧🇩' },
  { code: 'PK', name: 'Pakistan', currency: 'PKR', continent: 'Asia', popular: false, flag: '🇵🇰' },
  
  // Europe
  { code: 'GB', name: 'United Kingdom', currency: 'GBP', continent: 'Europe', popular: true, flag: '🇬🇧' },
  { code: 'EU', name: 'European Union', currency: 'EUR', continent: 'Europe', popular: true, flag: '🇪🇺' },
  
  // North America
  { code: 'US', name: 'United States', currency: 'USD', continent: 'North America', popular: true, flag: '🇺🇸' },
  { code: 'CA', name: 'Canada', currency: 'CAD', continent: 'North America', popular: false, flag: '🇨🇦' },
];

export default function CountriesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('continent'); // continent, alphabetical, popular
  const [selectedContinent, setSelectedContinent] = useState('all');

  // Fetch exchange rates
  const { data: exchangeRates = [], refetch } = useQuery({
    queryKey: ['exchangeRates'],
    queryFn: async () => {
      const response = await fetch('/api/exchange-rates');
      if (!response.ok) {
        throw new Error('Failed to fetch exchange rates');
      }
      return response.json();
    },
    staleTime: 300000, // 5 minutes
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  // Filter and sort countries
  const getFilteredCountries = () => {
    let filtered = COUNTRIES_DATA.filter(country => {
      const matchesSearch = country.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           country.currency.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesContinent = selectedContinent === 'all' || country.continent === selectedContinent;
      return matchesSearch && matchesContinent;
    });

    // Sort based on selected criteria
    switch (sortBy) {
      case 'alphabetical':
        return filtered.sort((a, b) => a.name.localeCompare(b.name));
      case 'popular':
        return filtered.sort((a, b) => {
          if (a.popular && !b.popular) return -1;
          if (!a.popular && b.popular) return 1;
          return a.name.localeCompare(b.name);
        });
      case 'continent':
      default:
        return filtered.sort((a, b) => {
          if (a.continent !== b.continent) {
            return a.continent.localeCompare(b.continent);
          }
          return a.name.localeCompare(b.name);
        });
    }
  };

  const getExchangeRateForCurrency = (currency) => {
    const rate = exchangeRates.find(r => 
      (r.from_currency === 'USD' && r.to_currency === currency) ||
      (r.fromCurrency === 'USD' && r.toCurrency === currency)
    );
    return rate || null;
  };

  const formatRate = (rate) => {
    if (!rate) return 'N/A';
    const rateValue = rate.rate || rate.exchangeRate;
    return rateValue.toFixed(4);
  };

  const formatChangePercent = (rate) => {
    if (!rate) return null;
    const change = rate.change_percent || rate.changePercent || 0;
    return change;
  };

  const getChangeColor = (changePercent) => {
    if (changePercent > 0) return colors.rateUp;
    if (changePercent < 0) return colors.rateDown;
    return colors.rateNeutral;
  };

  const getContinents = () => {
    const continents = [...new Set(COUNTRIES_DATA.map(c => c.continent))];
    return continents.sort();
  };

  const renderCountryItem = ({ item }) => {
    const rate = getExchangeRateForCurrency(item.currency);
    const changePercent = formatChangePercent(rate);
    const changeColor = getChangeColor(changePercent);

    return (
      <TouchableOpacity
        style={{
          backgroundColor: colors.surface,
          borderRadius: 16,
          padding: 16,
          marginBottom: 12,
          borderWidth: 1,
          borderColor: colors.cardBorder,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: isDark ? 0.3 : 0.1,
          shadowRadius: 4,
          elevation: 3,
        }}
        onPress={() => router.push(`/country/${item.code}`)}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 8,
          }}
        >
          <Text style={{ fontSize: 32, marginRight: 12 }}>{item.flag}</Text>
          
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text
                style={{
                  fontFamily: 'Montserrat_700Bold',
                  fontSize: 16,
                  color: colors.primary,
                  marginRight: 8,
                }}
              >
                {item.name}
              </Text>
              {item.popular && (
                <View
                  style={{
                    backgroundColor: colors.brand.warning + '20',
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                    borderRadius: 8,
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}
                >
                  <Star size={10} color={colors.brand.warning} />
                  <Text
                    style={{
                      fontFamily: 'Montserrat_600SemiBold',
                      fontSize: 10,
                      color: colors.brand.warning,
                      marginLeft: 2,
                    }}
                  >
                    Popular
                  </Text>
                </View>
              )}
            </View>
            
            <Text
              style={{
                fontFamily: 'Montserrat_400Regular',
                fontSize: 12,
                color: colors.secondary,
                marginTop: 2,
              }}
            >
              {item.continent} • {item.currency}
            </Text>
          </View>

          <View style={{ alignItems: 'flex-end' }}>
            <Text
              style={{
                fontFamily: 'Montserrat_700Bold',
                fontSize: 16,
                color: colors.primary,
              }}
            >
              {formatRate(rate)}
            </Text>
            {changePercent !== null && (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginTop: 2,
                }}
              >
                {changePercent > 0 ? (
                  <TrendingUp size={12} color={changeColor} />
                ) : changePercent < 0 ? (
                  <TrendingDown size={12} color={changeColor} />
                ) : null}
                <Text
                  style={{
                    fontFamily: 'Montserrat_600SemiBold',
                    fontSize: 12,
                    color: changeColor,
                    marginLeft: 2,
                  }}
                >
                  {changePercent > 0 ? '+' : ''}{changePercent.toFixed(2)}%
                </Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderSortButton = (sortType, title, icon) => (
    <TouchableOpacity
      onPress={() => setSortBy(sortType)}
      style={{
        backgroundColor: sortBy === sortType ? colors.buttonBg : colors.surface,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 16,
        marginRight: 8,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: sortBy === sortType ? colors.buttonBg : colors.border,
      }}
    >
      {icon}
      <Text
        style={{
          fontFamily: 'Montserrat_600SemiBold',
          fontSize: 12,
          color: sortBy === sortType ? '#FFFFFF' : colors.primary,
          marginLeft: 6,
        }}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );

  const renderContinentFilter = (continent) => (
    <TouchableOpacity
      onPress={() => setSelectedContinent(continent)}
      style={{
        backgroundColor: selectedContinent === continent ? colors.brand.secondary : colors.surface,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        marginRight: 8,
        borderWidth: 1,
        borderColor: selectedContinent === continent ? colors.brand.secondary : colors.border,
      }}
    >
      <Text
        style={{
          fontFamily: 'Montserrat_600SemiBold',
          fontSize: 12,
          color: selectedContinent === continent ? '#FFFFFF' : colors.primary,
        }}
      >
        {continent}
      </Text>
    </TouchableOpacity>
  );

  const filteredCountries = getFilteredCountries();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 20,
          paddingBottom: 16,
          backgroundColor: colors.headerBg,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        }}
      >
        <Text
          style={{
            fontFamily: 'Montserrat_800ExtraBold',
            fontSize: 32,
            color: colors.primary,
            marginBottom: 8,
          }}
        >
          Countries
        </Text>
        
        <Text
          style={{
            fontFamily: 'Montserrat_500Medium',
            fontSize: 16,
            color: colors.secondary,
            marginBottom: 16,
          }}
        >
          Exchange rates & transaction history
        </Text>

        {/* Search */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.surface,
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderWidth: 1,
            borderColor: colors.searchBorder,
            marginBottom: 16,
          }}
        >
          <Search size={20} color={colors.tertiary} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search countries or currencies..."
            placeholderTextColor={colors.placeholder}
            style={{
              flex: 1,
              fontFamily: 'Montserrat_500Medium',
              fontSize: 16,
              color: colors.primary,
              marginLeft: 12,
            }}
          />
        </View>

        {/* Sort Options */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginBottom: 12 }}
        >
          {renderSortButton('continent', 'Continent', <MapPin size={14} color={sortBy === 'continent' ? '#FFFFFF' : colors.primary} />)}
          {renderSortButton('alphabetical', 'A-Z', <Filter size={14} color={sortBy === 'alphabetical' ? '#FFFFFF' : colors.primary} />)}
          {renderSortButton('popular', 'Popular', <Star size={14} color={sortBy === 'popular' ? '#FFFFFF' : colors.primary} />)}
        </ScrollView>

        {/* Continent Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {renderContinentFilter('all')}
          {getContinents().map(continent => renderContinentFilter(continent))}
        </ScrollView>
      </View>

      {/* Countries List */}
      <FlatList
        data={filteredCountries}
        renderItem={renderCountryItem}
        keyExtractor={(item) => item.code}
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
              <Globe size={48} color={colors.tertiary} />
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
              No countries found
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
              Try adjusting your search or filters
            </Text>
          </View>
        }
      />
    </View>
  );
}