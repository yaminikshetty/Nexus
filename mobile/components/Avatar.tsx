import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface AvatarProps {
  user: any;
  size?: 'sm' | 'md' | 'lg';
}

export default function Avatar({ user, size = 'md' }: AvatarProps) {
  const dimensions = size === 'sm' ? 26 : size === 'lg' ? 38 : 32;
  const fontSize = size === 'sm' ? 10 : size === 'lg' ? 14 : 12;

  if (!user) {
    return (
      <View style={[styles.container, { width: dimensions, height: dimensions, backgroundColor: '#CCC' }]}>
        <Text style={[styles.text, { fontSize }]}>?</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { width: dimensions, height: dimensions, backgroundColor: user.avatarColor || '#7F77DD' }]}>
      <Text style={[styles.text, { fontSize }]}>{user.avatarInitials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#fff',
    fontWeight: '600',
  },
});
