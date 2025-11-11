import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { addDoc, collection } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

export default function CreateRoundScreen({ navigation }: any) {
  const [course, setCourse] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [teeTime, setTeeTime] = useState('');
  const [maxParticipants, setMaxParticipants] = useState('4');
  const [notes, setNotes] = useState('');

  const handleCreateRound = async () => {
    if (!course.trim()) {
      Alert.alert('Fehler', 'Bitte gib einen Golfplatz an.');
      return;
    }

    if (!teeTime.trim()) {
      Alert.alert('Fehler', 'Bitte gib eine Tee-Time an.');
      return;
    }

    const maxPart = parseInt(maxParticipants);
    if (isNaN(maxPart) || maxPart < 1 || maxPart > 20) {
      Alert.alert('Fehler', 'Bitte gib eine gültige Teilnehmerzahl (1-20) an.');
      return;
    }

    const user = auth.currentUser;
    if (!user) {
      Alert.alert('Fehler', 'Du musst angemeldet sein.');
      return;
    }

    try {
      await addDoc(collection(db, 'rounds'), {
        course: course.trim(),
        date,
        teeTime: teeTime.trim(),
        organizer: user.displayName || user.email,
        participants: [
          {
            userId: user.uid,
            userName: user.displayName || user.email,
            status: 'confirmed',
            confirmedAt: new Date(),
          },
        ],
        maxParticipants: maxPart,
        notes: notes.trim(),
        createdAt: new Date(),
      });

      Alert.alert('Erfolg', 'Runde erfolgreich erstellt!');
      navigation.goBack();
    } catch (error) {
      console.error('Error creating round:', error);
      Alert.alert('Fehler', 'Runde konnte nicht erstellt werden.');
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Golfplatz *</Text>
          <TextInput
            style={styles.input}
            value={course}
            onChangeText={setCourse}
            placeholder="z.B. Golf Club München"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Datum *</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar-outline" size={20} color="#666" />
            <Text style={styles.dateText}>
              {date.toLocaleDateString('de-DE', {
                weekday: 'long',
                day: '2-digit',
                month: 'long',
                year: 'numeric',
              })}
            </Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display="default"
              onChange={onDateChange}
              minimumDate={new Date()}
            />
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Tee-Time *</Text>
          <TextInput
            style={styles.input}
            value={teeTime}
            onChangeText={setTeeTime}
            placeholder="z.B. 10:30"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Max. Teilnehmer *</Text>
          <TextInput
            style={styles.input}
            value={maxParticipants}
            onChangeText={setMaxParticipants}
            placeholder="4"
            keyboardType="number-pad"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Notizen</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Zusätzliche Informationen..."
            multiline
            numberOfLines={4}
          />
        </View>

        <TouchableOpacity style={styles.createButton} onPress={handleCreateRound}>
          <Ionicons name="checkmark-circle" size={24} color="white" />
          <Text style={styles.createButtonText}>Runde erstellen</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  dateButton: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 10,
  },
  createButton: {
    backgroundColor: '#2e7d32',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
    marginTop: 20,
  },
  createButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});
