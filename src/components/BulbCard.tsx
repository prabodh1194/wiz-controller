import React from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import { WizBulb } from '../services/wizProtocol';

interface BulbCardProps {
  bulb: WizBulb;
  onToggle: () => void;
}

export function BulbCard({ bulb, onToggle }: BulbCardProps) {
  return (
    <View style={[styles.card, bulb.state && styles.cardOn]}>
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>{bulb.state ? '💡' : '🔌'}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.ip}>{bulb.ip}</Text>
        <Text style={styles.mac}>{formatMac(bulb.mac)}</Text>
        {bulb.dimming && (
          <Text style={styles.detail}>Brightness: {bulb.dimming}%</Text>
        )}
      </View>
      <Switch
        value={bulb.state}
        onValueChange={onToggle}
        trackColor={{ false: '#444', true: '#4CAF50' }}
        thumbColor={bulb.state ? '#8BC34A' : '#888'}
        ios_backgroundColor="#444"
      />
    </View>
  );
}

function formatMac(mac: string): string {
  if (!mac) return '';
  // Format as XX:XX:XX:XX:XX:XX
  return mac.replace(/(.{2})(?=.)/g, '$1:').toUpperCase();
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  cardOn: {
    backgroundColor: '#2A2A2A',
    borderColor: '#4CAF50',
    borderWidth: 1,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  icon: {
    fontSize: 28,
  },
  info: {
    flex: 1,
  },
  ip: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '600',
  },
  mac: {
    color: '#888',
    fontSize: 12,
    marginTop: 2,
  },
  detail: {
    color: '#666',
    fontSize: 11,
    marginTop: 4,
  },
});
