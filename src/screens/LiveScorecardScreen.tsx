import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  doc,
  getDoc,
  addDoc,
  updateDoc,
  collection,
  arrayUnion,
} from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { HoleScore, Scorecard } from '../types';

export default function LiveScorecardScreen({ route, navigation }: any) {
  const { scorecardId, new: isNew } = route.params || {};

  const [course, setCourse] = useState('');
  const [holes, setHoles] = useState<HoleScore[]>([]);
  const [scorecard, setScorecard] = useState<Scorecard | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (scorecardId && !isNew) {
      loadScorecard();
    } else {
      // Initialize 18 holes with default values
      const defaultHoles: HoleScore[] = Array.from({ length: 18 }, (_, i) => ({
        holeNumber: i + 1,
        par: i < 10 ? (i % 2 === 0 ? 4 : 3) : (i % 3 === 0 ? 5 : 4), // Simple par distribution
        score: 0,
      }));
      setHoles(defaultHoles);
    }
  }, [scorecardId, isNew]);

  const loadScorecard = async () => {
    if (!scorecardId) return;

    try {
      const scorecardDoc = await getDoc(doc(db, 'scorecards', scorecardId));
      if (scorecardDoc.exists()) {
        const data = scorecardDoc.data();
        const loadedScorecard: Scorecard = {
          id: scorecardDoc.id,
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
        };
        setScorecard(loadedScorecard);
        setHoles(loadedScorecard.holes);
        setCourse(loadedScorecard.course);
      }
    } catch (error) {
      console.error('Error loading scorecard:', error);
      Alert.alert('Fehler', 'Scorecard konnte nicht geladen werden.');
    }
  };

  const updateScore = (holeIndex: number, newScore: number) => {
    const updatedHoles = [...holes];
    updatedHoles[holeIndex].score = newScore;
    setHoles(updatedHoles);
  };

  const calculateTotal = () => {
    return holes.reduce((sum, hole) => sum + (hole.score || 0), 0);
  };

  const calculateTotalPar = () => {
    return holes.reduce((sum, hole) => sum + hole.par, 0);
  };

  const handleSave = async () => {
    if (!course.trim()) {
      Alert.alert('Fehler', 'Bitte gib einen Golfplatz an.');
      return;
    }

    const totalScore = calculateTotal();
    if (totalScore === 0) {
      Alert.alert('Fehler', 'Bitte gib mindestens einen Score ein.');
      return;
    }

    const user = auth.currentUser;
    if (!user) {
      Alert.alert('Fehler', 'Du musst angemeldet sein.');
      return;
    }

    setLoading(true);

    try {
      if (scorecardId && !isNew) {
        // Update existing scorecard
        await updateDoc(doc(db, 'scorecards', scorecardId), {
          holes,
          totalScore,
        });
        Alert.alert('Erfolg', 'Scorecard aktualisiert!');
      } else {
        // Create new scorecard
        await addDoc(collection(db, 'scorecards'), {
          userId: user.uid,
          userName: user.displayName || user.email,
          course: course.trim(),
          date: new Date(),
          holes,
          totalScore,
          verified: false,
          verifiedBy: [],
          createdAt: new Date(),
        });
        Alert.alert('Erfolg', 'Scorecard erstellt!');
      }
      navigation.goBack();
    } catch (error) {
      console.error('Error saving scorecard:', error);
      Alert.alert('Fehler', 'Scorecard konnte nicht gespeichert werden.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!scorecardId || !scorecard) return;

    const user = auth.currentUser;
    if (!user) {
      Alert.alert('Fehler', 'Du musst angemeldet sein.');
      return;
    }

    if (scorecard.userId === user.uid) {
      Alert.alert('Hinweis', 'Du kannst deine eigene Scorecard nicht verifizieren.');
      return;
    }

    if (scorecard.verifiedBy?.includes(user.uid)) {
      Alert.alert('Hinweis', 'Du hast diese Scorecard bereits verifiziert.');
      return;
    }

    try {
      await updateDoc(doc(db, 'scorecards', scorecardId), {
        verifiedBy: arrayUnion(user.uid),
        verified: true,
      });
      Alert.alert('Erfolg', 'Scorecard verifiziert!');
      loadScorecard();
    } catch (error) {
      console.error('Error verifying scorecard:', error);
      Alert.alert('Fehler', 'Scorecard konnte nicht verifiziert werden.');
    }
  };

  const renderHole = (hole: HoleScore, index: number) => {
    const isEditable = !scorecard || scorecard.userId === auth.currentUser?.uid;

    return (
      <View key={index} style={styles.holeRow}>
        <Text style={styles.holeNumber}>{hole.holeNumber}</Text>
        <View style={styles.parContainer}>
          <Text style={styles.parLabel}>Par</Text>
          <Text style={styles.parValue}>{hole.par}</Text>
        </View>
        <View style={styles.scoreContainer}>
          {isEditable ? (
            <>
              <TouchableOpacity
                style={styles.scoreButton}
                onPress={() => updateScore(index, Math.max(0, hole.score - 1))}
              >
                <Ionicons name="remove" size={20} color="#666" />
              </TouchableOpacity>
              <Text style={styles.scoreValue}>{hole.score || 0}</Text>
              <TouchableOpacity
                style={styles.scoreButton}
                onPress={() => updateScore(index, hole.score + 1)}
              >
                <Ionicons name="add" size={20} color="#666" />
              </TouchableOpacity>
            </>
          ) : (
            <Text style={styles.scoreValue}>{hole.score || 0}</Text>
          )}
        </View>
        <Text
          style={[
            styles.scoreToPar,
            hole.score > hole.par && styles.overPar,
            hole.score < hole.par && styles.underPar,
            hole.score === hole.par && styles.evenPar,
          ]}
        >
          {hole.score > 0
            ? hole.score === hole.par
              ? 'E'
              : hole.score > hole.par
              ? `+${hole.score - hole.par}`
              : `${hole.score - hole.par}`
            : '-'}
        </Text>
      </View>
    );
  };

  const totalScore = calculateTotal();
  const totalPar = calculateTotalPar();
  const scoreToPar = totalScore - totalPar;
  const isEditable = !scorecard || scorecard?.userId === auth.currentUser?.uid;

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        {isEditable && (
          <View style={styles.courseInput}>
            <Text style={styles.label}>Golfplatz</Text>
            <TextInput
              style={styles.input}
              value={course}
              onChangeText={setCourse}
              placeholder="z.B. Golf Club München"
            />
          </View>
        )}

        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Gesamt</Text>
            <Text style={styles.summaryValue}>{totalScore}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Par</Text>
            <Text style={styles.summaryValue}>{totalPar}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Zu Par</Text>
            <Text
              style={[
                styles.summaryValue,
                scoreToPar > 0 && styles.overPar,
                scoreToPar < 0 && styles.underPar,
                scoreToPar === 0 && styles.evenPar,
              ]}
            >
              {scoreToPar === 0 ? 'E' : scoreToPar > 0 ? `+${scoreToPar}` : scoreToPar}
            </Text>
          </View>
        </View>

        <View style={styles.holesHeader}>
          <Text style={styles.headerText}>Loch</Text>
          <Text style={styles.headerText}>Par</Text>
          <Text style={styles.headerText}>Score</Text>
          <Text style={styles.headerText}>+/-</Text>
        </View>

        {holes.map((hole, index) => renderHole(hole, index))}

        {scorecard && scorecard.verifiedBy && scorecard.verifiedBy.length > 0 && (
          <View style={styles.verificationCard}>
            <Ionicons name="checkmark-circle" size={24} color="#2e7d32" />
            <Text style={styles.verificationText}>
              Verifiziert von {scorecard.verifiedBy.length} Spieler(n)
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        {isEditable ? (
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            disabled={loading}
          >
            <Ionicons name="checkmark-circle" size={24} color="white" />
            <Text style={styles.saveButtonText}>
              {loading ? 'Wird gespeichert...' : 'Speichern'}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.verifyButton} onPress={handleVerify}>
            <Ionicons name="shield-checkmark" size={24} color="white" />
            <Text style={styles.saveButtonText}>Verifizieren</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
  },
  courseInput: {
    backgroundColor: 'white',
    padding: 15,
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
  },
  summaryCard: {
    backgroundColor: 'white',
    padding: 20,
    marginBottom: 10,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 18,
    color: '#666',
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  holesHeader: {
    backgroundColor: '#2e7d32',
    flexDirection: 'row',
    padding: 12,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
    flex: 1,
    textAlign: 'center',
  },
  holeRow: {
    backgroundColor: 'white',
    flexDirection: 'row',
    padding: 15,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  holeNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  parContainer: {
    flex: 1,
    alignItems: 'center',
  },
  parLabel: {
    fontSize: 10,
    color: '#999',
  },
  parValue: {
    fontSize: 16,
    color: '#666',
  },
  scoreContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreButton: {
    padding: 5,
  },
  scoreValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginHorizontal: 15,
    minWidth: 30,
    textAlign: 'center',
  },
  scoreToPar: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  overPar: {
    color: '#d32f2f',
  },
  underPar: {
    color: '#2e7d32',
  },
  evenPar: {
    color: '#666',
  },
  verificationCard: {
    backgroundColor: '#e8f5e9',
    margin: 15,
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  verificationText: {
    marginLeft: 12,
    fontSize: 14,
    color: '#1b5e20',
    fontWeight: '600',
  },
  footer: {
    backgroundColor: 'white',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  saveButton: {
    backgroundColor: '#2e7d32',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
  },
  verifyButton: {
    backgroundColor: '#1976d2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});
