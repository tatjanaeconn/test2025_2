import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { User } from '../types';

interface UserWithRanking extends User {
  rank: number;
}

export default function HandicapScreen() {
  const [users, setUsers] = useState<UserWithRanking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('handicap', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newUsers: User[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        newUsers.push({
          id: doc.id,
          email: data.email,
          name: data.name,
          handicap: data.handicap,
          handicapHistory: data.handicapHistory || [],
          createdAt: data.createdAt?.toDate() || new Date(),
        });
      });

      // Add rankings
      const usersWithRanking: UserWithRanking[] = newUsers.map((user, index) => ({
        ...user,
        rank: index + 1,
      }));

      setUsers(usersWithRanking);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const getHandicapColor = (handicap: number) => {
    if (handicap <= 4.4) return '#FFD700'; // Gold
    if (handicap <= 11.4) return '#C0C0C0'; // Silver
    if (handicap <= 18.4) return '#CD7F32'; // Bronze
    if (handicap <= 26.4) return '#4169E1'; // Royal Blue
    if (handicap <= 36.0) return '#32CD32'; // Lime Green
    return '#FF6347'; // Tomato
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return null;
  };

  const renderUser = ({ item }: { item: UserWithRanking }) => {
    const handicapColor = getHandicapColor(item.handicap);
    const rankIcon = getRankIcon(item.rank);

    return (
      <View style={styles.userCard}>
        <View style={styles.rankContainer}>
          {rankIcon ? (
            <Text style={styles.rankIcon}>{rankIcon}</Text>
          ) : (
            <Text style={styles.rankNumber}>{item.rank}</Text>
          )}
        </View>

        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.name}</Text>
          <Text style={styles.userEmail}>{item.email}</Text>
        </View>

        <View
          style={[
            styles.handicapBadge,
            { backgroundColor: handicapColor },
          ]}
        >
          <Text style={styles.handicapText}>{item.handicap.toFixed(1)}</Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Handicap Übersicht</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2e7d32" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Handicap Übersicht</Text>
      </View>

      <View style={styles.infoCard}>
        <Ionicons name="information-circle" size={24} color="#2e7d32" />
        <Text style={styles.infoText}>
          Hier siehst du die Handicaps aller Gruppenmitglieder sortiert nach Spielstärke.
        </Text>
      </View>

      <FlatList
        data={users}
        renderItem={renderUser}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#2e7d32',
    padding: 15,
    alignItems: 'center',
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoCard: {
    backgroundColor: '#e8f5e9',
    margin: 15,
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: '#1b5e20',
  },
  list: {
    padding: 15,
  },
  userCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  rankContainer: {
    width: 50,
    alignItems: 'center',
  },
  rankIcon: {
    fontSize: 32,
  },
  rankNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#666',
  },
  userInfo: {
    flex: 1,
    marginLeft: 12,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 13,
    color: '#666',
  },
  handicapBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  handicapText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
});
