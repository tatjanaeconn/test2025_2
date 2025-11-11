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
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { GolfRound, Participant } from '../types';

export default function RoundPlanningScreen({ navigation }: any) {
  const [rounds, setRounds] = useState<GolfRound[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'rounds'), orderBy('date', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newRounds: GolfRound[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        newRounds.push({
          id: doc.id,
          date: data.date?.toDate() || new Date(),
          course: data.course,
          teeTime: data.teeTime,
          organizer: data.organizer,
          participants: data.participants || [],
          maxParticipants: data.maxParticipants,
          notes: data.notes,
          createdAt: data.createdAt?.toDate() || new Date(),
        });
      });
      setRounds(newRounds);
    });

    return () => unsubscribe();
  }, []);

  const handleParticipation = async (roundId: string, currentStatus: string) => {
    const user = auth.currentUser;
    if (!user) return;

    const roundRef = doc(db, 'rounds', roundId);
    const round = rounds.find((r) => r.id === roundId);
    if (!round) return;

    const currentParticipant = round.participants.find(
      (p) => p.userId === user.uid
    );

    try {
      if (currentParticipant) {
        // Remove current participation
        await updateDoc(roundRef, {
          participants: arrayRemove(currentParticipant),
        });
      }

      // Add new participation status
      if (currentStatus !== 'remove') {
        const newParticipant: Participant = {
          userId: user.uid,
          userName: user.displayName || user.email || 'Unbekannt',
          status: currentStatus as 'confirmed' | 'declined' | 'pending',
          confirmedAt: new Date(),
        };

        await updateDoc(roundRef, {
          participants: arrayUnion(newParticipant),
        });
      }
    } catch (error) {
      console.error('Error updating participation:', error);
    }
  };

  const renderRound = ({ item }: { item: GolfRound }) => {
    const user = auth.currentUser;
    const userParticipation = item.participants.find(
      (p) => p.userId === user?.uid
    );
    const confirmedCount = item.participants.filter(
      (p) => p.status === 'confirmed'
    ).length;

    return (
      <View style={styles.roundCard}>
        <View style={styles.roundHeader}>
          <Text style={styles.courseText}>{item.course}</Text>
          <Text style={styles.participantCount}>
            {confirmedCount}/{item.maxParticipants}
          </Text>
        </View>

        <View style={styles.roundDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={16} color="#666" />
            <Text style={styles.detailText}>
              {item.date.toLocaleDateString('de-DE', {
                weekday: 'short',
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
              })}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="time-outline" size={16} color="#666" />
            <Text style={styles.detailText}>{item.teeTime}</Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="person-outline" size={16} color="#666" />
            <Text style={styles.detailText}>Organisiert von {item.organizer}</Text>
          </View>
        </View>

        {item.notes && (
          <Text style={styles.notes}>{item.notes}</Text>
        )}

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[
              styles.actionButton,
              userParticipation?.status === 'confirmed' && styles.activeButton,
            ]}
            onPress={() =>
              handleParticipation(
                item.id,
                userParticipation?.status === 'confirmed' ? 'remove' : 'confirmed'
              )
            }
          >
            <Ionicons
              name="checkmark-circle"
              size={20}
              color={userParticipation?.status === 'confirmed' ? 'white' : '#2e7d32'}
            />
            <Text
              style={[
                styles.actionButtonText,
                userParticipation?.status === 'confirmed' && styles.activeButtonText,
              ]}
            >
              Zusagen
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionButton,
              userParticipation?.status === 'declined' && styles.declineButton,
            ]}
            onPress={() =>
              handleParticipation(
                item.id,
                userParticipation?.status === 'declined' ? 'remove' : 'declined'
              )
            }
          >
            <Ionicons
              name="close-circle"
              size={20}
              color={userParticipation?.status === 'declined' ? 'white' : '#d32f2f'}
            />
            <Text
              style={[
                styles.actionButtonText,
                userParticipation?.status === 'declined' && styles.activeButtonText,
              ]}
            >
              Absagen
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.participantsList}>
          {item.participants
            .filter((p) => p.status === 'confirmed')
            .map((p, index) => (
              <Text key={index} style={styles.participantName}>
                • {p.userName}
              </Text>
            ))}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Rundenplanung</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('CreateRound')}
        >
          <Ionicons name="add" size={28} color="white" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={rounds}
        renderItem={renderRound}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            Noch keine Runden geplant. Erstelle die erste Runde!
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
  list: {
    padding: 15,
  },
  roundCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  roundHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  courseText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  participantCount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2e7d32',
  },
  roundDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  notes: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2e7d32',
    marginRight: 8,
  },
  activeButton: {
    backgroundColor: '#2e7d32',
    borderColor: '#2e7d32',
  },
  declineButton: {
    backgroundColor: '#d32f2f',
    borderColor: '#d32f2f',
  },
  actionButtonText: {
    marginLeft: 6,
    color: '#2e7d32',
    fontWeight: '600',
  },
  activeButtonText: {
    color: 'white',
  },
  participantsList: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 12,
  },
  participantName: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 16,
    marginTop: 50,
  },
});
