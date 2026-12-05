import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';

export default function OAuthRedirect() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F5F4F1',
      }}
    >
      <ActivityIndicator size="large" color="#0B1B3F" />
      <Text style={{ marginTop: 12, color: '#0B1B3F' }}>Menyelesaikan login Google...</Text>
    </View>
  );
}
