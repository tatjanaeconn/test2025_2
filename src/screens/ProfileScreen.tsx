import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { User } from '../types';

export default function ProfileScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState('');
  const [handicap, setHandicap] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    try {
      const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data() as User;
        setUser({ ...userData, id: userDoc.id });
        setName(userData.name);
        setHandicap(userData.handicap.toString());
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const handleSave = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser || !user) return;

    const newHandicap = parseFloat(handicap);
    if (isNaN(newHandicap) || newHandicap < -4.0 || newHandicap > 54.0) {
      Alert.alert('Fehler', 'Bitte gib ein gültiges Handicap zwischen -4.0 und 54.0 ein.');
      return;
    }

    try {
      const updates: any = {
        name,
      };

      // Only update handicap if changed
      if (newHandicap !== user.handicap) {
        updates.handicap = newHandicap;
        updates.handicapHistory = [
          ...user.handicapHistory,
          {
            date: new Date(),
            handicap: newHandicap,
          },
        ];
      }

      await updateDoc(doc(db, 'users', currentUser.uid), updates);
      setIsEditing(false);
      loadUserData();
      Alert.alert('Erfolg', 'Profil erfolgreich aktualisiert!');
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Fehler', 'Profil konnte nicht aktualisiert werden.');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error signing out:', error);
      Alert.alert('Fehler', 'Abmeldung fehlgeschlagen.');
    }
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profil</Text>
        </View>
        <View style={styles.loadingContainer}>
          <Text>Lädt...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profil</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={60} color="#2e7d32" />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Name</Text>
          {isEditing ? (
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Dein Name"
            />
          ) : (
            <Text style={styles.value}>{user.name}</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>E-Mail</Text>
          <Text style={styles.value}>{user.email}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Aktuelles Handicap</Text>
          {isEditing ? (
            <TextInput
              style={styles.input}
              value={handicap}
              onChangeText={setHandicap}
              placeholder="Handicap"
              keyboardType="decimal-pad"
            />
          ) : (
            <Text style={styles.handicapValue}>{user.handicap.toFixed(1)}</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Handicap-Verlauf</Text>
          <View style={styles.historyContainer}>
            {user.handicapHistory
              .slice()
              .reverse()
              .slice(0, 5)
              .map((entry, index) => (
                <View key={index} style={styles.historyItem}>
                  <Text style={styles.historyDate}>
                    {new Date(entry.date).toLocaleDateString('de-DE')}
                  </Text>
                  <Text style={styles.historyHandicap}>
                    {entry.handicap.toFixed(1)}
                  </Text>
                </View>
              ))}
          </View>
        </View>

        {isEditing ? (
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => {
                setIsEditing(false);
                setName(user.name);
                setHandicap(user.handicap.toString());
              }}
            >
              <Text style={styles.cancelButtonText}>Abbrechen</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.saveButton]}
              onPress={handleSave}
            >
              <Text style={styles.buttonText}>Speichern</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.button, styles.editButton]}
            onPress={() => setIsEditing(true)}
          >
            <Ionicons name="create-outline" size={20} color="white" />
            <Text style={styles.buttonText}>Profil bearbeiten</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  avatarContainer: {
    alignItems: 'center',
    paddingVertical: 30,
    backgroundColor: 'white',
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#e8f5e9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    backgroundColor: 'white',
    padding: 20,
    marginTop: 1,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  value: {
    fontSize: 16,
    color: '#333',
  },
  handicapValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  input: {
    fontSize: 16,
    color: '#333',
    borderBottomWidth: 1,
    borderBottomColor: '#2e7d32',
    paddingVertical: 5,
  },
  historyContainer: {
    marginTop: 10,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  historyDate: {
    fontSize: 14,
    color: '#666',
  },
  historyHandicap: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2e7d32',
  },
  buttonContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 10,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 8,
    marginHorizontal: 20,
    marginTop: 20,
  },
  editButton: {
    backgroundColor: '#2e7d32',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#2e7d32',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#999',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  cancelButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
