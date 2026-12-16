import { Tabs } from 'expo-router';
import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'react-native';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';

export default function TabLayout(){
  const colorScheme = useColorScheme();
  return(
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle:{
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
          backgroundColor: colorScheme === 'dark' ? '#1A1A1A' : '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: colorScheme === 'dark' ? '#333' : '#E0E0E0',
        },
      }}
    >

      {/* BERANDA */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Beranda",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="house.fill" color={color} />
          ),
        }}
      />

      {/* PILIH TEMPAT */}
      <Tabs.Screen
        name="pilihTempat"
        options={{
          title: "Pemesanan",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="calendar.badge.checkmark" color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="ulasan"
        options={{
          title: "Ulasan",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="star.fill" color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="komunitas"
        options={{
          title: "Komunitas",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="person.3.fill" color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="transaksi"
        options={{
          title: "Riwayat",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="clock.fill" color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="biodata"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="detail-komunitas"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="form-komunitas"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="formPemesanan"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="sewaAlat"
        options={{
          href: null,
        }}
      />
    </Tabs>
    
  );
}