import React from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
  Switch,
} from 'react-native';
import { useWizBulbs } from './src/hooks/useWizBulbs';
import { BulbCard } from './src/components/BulbCard';

export default function App() {
  const { bulbs, loading, error, discover, toggle, toggleAll } = useWizBulbs();

  const allOn = bulbs.length > 0 && bulbs.every((b) => b.state);
  const anyOn = bulbs.some((b) => b.state);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <Text style={styles.title}>WiZ Controller</Text>
        <Text style={styles.subtitle}>
          {bulbs.length} bulb{bulbs.length !== 1 ? 's' : ''} found
        </Text>
      </View>

      {bulbs.length > 1 && (
        <View style={styles.allToggle}>
          <Text style={styles.allToggleText}>All Lights</Text>
          <Switch
            value={allOn}
            onValueChange={(value) => toggleAll(value)}
            trackColor={{ false: '#444', true: '#4CAF50' }}
            thumbColor={anyOn ? '#8BC34A' : '#888'}
            ios_backgroundColor="#444"
          />
        </View>
      )}

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <FlatList
        data={bulbs}
        keyExtractor={(item) => item.ip}
        renderItem={({ item }) => (
          <BulbCard bulb={item} onToggle={() => toggle(item.ip)} />
        )}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={discover}
            tintColor="#4CAF50"
          />
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={styles.emptyText}>No WiZ bulbs found</Text>
              <Text style={styles.emptyHint}>
                Make sure you're connected to the same WiFi network as your bulbs
              </Text>
              <TouchableOpacity style={styles.retryButton} onPress={discover}>
                <Text style={styles.retryText}>Scan Again</Text>
              </TouchableOpacity>
            </View>
          ) : null
        }
        contentContainerStyle={bulbs.length === 0 ? styles.emptyList : undefined}
      />

      <TouchableOpacity style={styles.refreshButton} onPress={discover}>
        <Text style={styles.refreshIcon}>🔄</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  title: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#888',
    fontSize: 14,
    marginTop: 4,
  },
  allToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1E1E1E',
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 12,
  },
  allToggleText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  errorContainer: {
    backgroundColor: '#FF5252',
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 12,
    borderRadius: 8,
  },
  errorText: {
    color: '#FFF',
    textAlign: 'center',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyList: {
    flex: 1,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptyHint: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  retryText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  refreshButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
  refreshIcon: {
    fontSize: 24,
  },
});
