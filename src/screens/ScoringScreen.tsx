import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
} from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { Scorecard } from '../types';

export default function ScoringScreen({ navigation }: any) {
  const [scorecards, setScorecards] = useState<Scorecard[]>([]);
  const [filter, setFilter] = useState<'all' | 'my' | 'pending'>('all');

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    let q;
    if (filter === 'my') {
      q = query(
        collection(db, 'scorecards'),
        where('userId', '==', user.uid),
        orderBy('date', 'desc')
      );
    } else if (filter === 'pending') {
      q = query(
        collection(db, 'scorecards'),
        where('verified', '==', false),
        orderBy('date', 'desc')
      );
    } else {
      q = query(collection(db, 'scorecards'), orderBy('date', 'desc'));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newScorecards: Scorecard[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        newScorecards.push({
          id: doc.id,
          roundId: data.roundId,
          userId: data.userId,
          userName: data.userName,
          course: data.course,
          date: data.date?.toDate() || new Date(),
          holes: data.holes || [],
          totalScore: data.totalScore,
          verified: data.verified || false,
          verifiedBy: data.verifiedBy || [],
          createdAt: data.createdAt?.toDate() || new Date(),
        });
      });
      setScorecards(newScorecards);
    });

    return () => unsubscribe();
  }, [filter]);

  const renderScorecard = ({ item }: { item: Scorecard }) => {
    const totalPar = item.holes.reduce((sum, hole) => sum + hole.par, 0);
    const scoreToPar = item.totalScore - totalPar;
    const scoreToParText =
      scoreToPar === 0 ? 'Par' : scoreToPar > 0 ? `+${scoreToPar}` : `${scoreToPar}`;

    return (
      <TouchableOpacity
        style={styles.scorecardCard}
        onPress={() =>
          navigation.navigate('LiveScorecard', { scorecardId: item.id })
        }
      >
        <View style={styles.scorecardHeader}>
          <View>
            <Text style={styles.userName}>{item.userName}</Text>
            <Text style={styles.courseText}>{item.course}</Text>
          </View>
          {item.verified ? (
            <View style={styles.verifiedBadge}>
              <Ionicons name="checkmark-circle" size={20} color="#2e7d32" />
              <Text style={styles.verifiedText}>Verifiziert</Text>
            </View>
          ) : (
            <View style={styles.pendingBadge}>
              <Ionicons name="time" size={20} color="#ff9800" />
              <Text style={styles.pendingText}>Ausstehend</Text>
            </View>
          )}
        </View>

        <View style={styles.scoreDetails}>
          <Text style={styles.dateText}>
            {item.date.toLocaleDateString('de-DE')}
          </Text>
          <View style={styles.scoreContainer}>
            <Text style={styles.totalScore}>{item.totalScore}</Text>
            <Text style={styles.scoreToPar}>{scoreToParText}</Text>
          </View>
        </View>

        {item.verifiedBy && item.verifiedBy.length > 0 && (
          <Text style={styles.verifiedByText}>
            Verifiziert von {item.verifiedBy.length} Spieler(n)
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Scoring</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('LiveScorecard', { new: true })}
        >
          <Ionicons name="add" size={28} color="white" />
        </TouchableOpacity>
      </View>

      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'all' && styles.activeFilter]}
          onPress={() => setFilter('all')}
        >
          <Text
            style={[
              styles.filterText,
              filter === 'all' && styles.activeFilterText,
            ]}
          >
            Alle
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'my' && styles.activeFilter]}
          onPress={() => setFilter('my')}
        >
          <Text
            style={[
              styles.filterText,
              filter === 'my' && styles.activeFilterText,
            ]}
          >
            Meine
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === 'pending' && styles.activeFilter,
          ]}
          onPress={() => setFilter('pending')}
        >
          <Text
            style={[
              styles.filterText,
              filter === 'pending' && styles.activeFilterText,
            ]}
          >
            Ausstehend
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={scorecards}
        renderItem={renderScorecard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            Noch keine Scorekarten vorhanden. Starte eine neue Runde!
          </Text>
        }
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterContainer: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    marginHorizontal: 5,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  activeFilter: {
    backgroundColor: '#2e7d32',
  },
  filterText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  activeFilterText: {
    color: 'white',
  },
  list: {
    padding: 15,
  },
  scorecardCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  scorecardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  courseText: {
    fontSize: 14,
    color: '#666',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8f5e9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  verifiedText: {
    marginLeft: 4,
    fontSize: 12,
    color: '#2e7d32',
    fontWeight: '600',
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff3e0',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  pendingText: {
    marginLeft: 4,
    fontSize: 12,
    color: '#ff9800',
    fontWeight: '600',
  },
  scoreDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 14,
    color: '#666',
  },
  scoreContainer: {
    alignItems: 'flex-end',
  },
  totalScore: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  scoreToPar: {
    fontSize: 14,
    color: '#666',
  },
  verifiedByText: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 16,
    marginTop: 50,
  },
});
