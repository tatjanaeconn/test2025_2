# Golf Gruppen App

Eine vollständige Golf-Management-App für Ihre Damengruppe mit 15 Mitgliedern. Die App unterstützt iOS und Android und bietet alle wichtigen Funktionen für die Organisation und Verwaltung Ihrer Golf-Aktivitäten.

## Features

### 1. Chat-Funktion
- Echtzeit-Gruppenchat für alle Mitglieder
- Nachrichtenhistorie
- Zeitstempel für alle Nachrichten
- Lesebestätigungen

### 2. Rundenplanung
- Erstellen und verwalten von Golf-Runden
- Datum, Uhrzeit und Golfplatz festlegen
- Teilnehmerverwaltung mit Zu-/Absagen
- Maximale Teilnehmerzahl definieren
- Notizen und zusätzliche Informationen

### 3. Handicap-Verwaltung
- Übersicht aller Gruppenmitglieder
- Sortierung nach Handicap
- Handicap-Verlauf für jedes Mitglied
- Farbcodierung nach Spielstärke
- Rangliste mit Medaillen für Top 3

### 4. Live-Scoring mit Überprüfung
- Scorekarten für 18 Löcher erstellen
- Echtzeit Score-Eingabe
- Automatische Berechnung von Score zu Par
- Verifizierungssystem: Andere Spielerinnen können Scores bestätigen
- Übersicht aller Scorekarten (alle, eigene, ausstehende)
- Detaillierte Loch-für-Loch Statistiken

### 5. Profilverwaltung
- Persönliche Daten verwalten
- Handicap aktualisieren
- Handicap-Historie einsehen
- Logout-Funktion

## Technologie-Stack

- **Frontend**: React Native mit Expo
- **Navigation**: React Navigation
- **Backend**: Firebase
  - Authentication (E-Mail/Passwort)
  - Firestore (Echtzeit-Datenbank)
  - Cloud Storage
- **Sprache**: TypeScript
- **Plattformen**: iOS & Android

## Installation

### Voraussetzungen

- Node.js (v14 oder höher)
- npm oder yarn
- Expo CLI (`npm install -g expo-cli`)
- Expo Go App auf Ihrem Smartphone (für Entwicklung/Testing)

### Schritt 1: Repository klonen

```bash
git clone <repository-url>
cd golf-group-app
```

### Schritt 2: Abhängigkeiten installieren

```bash
npm install
```

### Schritt 3: Firebase einrichten

1. Erstellen Sie ein neues Firebase-Projekt auf [Firebase Console](https://console.firebase.google.com/)

2. Aktivieren Sie folgende Services:
   - **Authentication** → E-Mail/Passwort aktivieren
   - **Firestore Database** → Im Test-Modus starten
   - **Storage** → Aktivieren

3. Holen Sie Ihre Firebase-Konfiguration:
   - Gehen Sie zu Projekteinstellungen
   - Scrollen Sie zu "Ihre Apps"
   - Wählen Sie Web-App oder erstellen Sie eine neue
   - Kopieren Sie die Firebase-Konfiguration

4. Öffnen Sie `src/config/firebase.ts` und ersetzen Sie die Platzhalter mit Ihren echten Firebase-Credentials:

```typescript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### Schritt 4: Firestore-Sicherheitsregeln einrichten

Gehen Sie zur Firebase Console → Firestore Database → Rules und fügen Sie folgende Regeln hinzu:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users können nur lesen
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }

    // Messages: Authentifizierte Benutzer können lesen und schreiben
    match /messages/{messageId} {
      allow read, write: if request.auth != null;
    }

    // Rounds: Authentifizierte Benutzer können lesen und schreiben
    match /rounds/{roundId} {
      allow read, write: if request.auth != null;
    }

    // Scorecards: Authentifizierte Benutzer können lesen und schreiben
    match /scorecards/{scorecardId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null &&
        (request.auth.uid == resource.data.userId ||
         request.resource.data.diff(resource.data).affectedKeys().hasOnly(['verifiedBy', 'verified']));
    }
  }
}
```

### Schritt 5: App starten

```bash
npm start
```

oder

```bash
expo start
```

Dies öffnet Expo Developer Tools in Ihrem Browser. Sie können die App jetzt auf verschiedene Arten testen:

- **iOS**: Scannen Sie den QR-Code mit der Kamera-App
- **Android**: Scannen Sie den QR-Code mit der Expo Go App
- **iOS Simulator**: Drücken Sie "i" im Terminal
- **Android Emulator**: Drücken Sie "a" im Terminal

## Projekt-Struktur

```
├── App.tsx                    # Haupt-App-Komponente
├── src/
│   ├── config/
│   │   └── firebase.ts        # Firebase-Konfiguration
│   ├── navigation/
│   │   └── AppNavigator.tsx   # Navigation Setup
│   ├── screens/
│   │   ├── LoginScreen.tsx    # Login/Registrierung
│   │   ├── ChatScreen.tsx     # Gruppenchat
│   │   ├── RoundPlanningScreen.tsx    # Rundenplanung
│   │   ├── CreateRoundScreen.tsx      # Runde erstellen
│   │   ├── HandicapScreen.tsx         # Handicap-Übersicht
│   │   ├── ScoringScreen.tsx          # Scorecard-Übersicht
│   │   ├── LiveScorecardScreen.tsx    # Live-Scoring
│   │   └── ProfileScreen.tsx          # Profil
│   └── types/
│       └── index.ts           # TypeScript Typen
├── package.json
└── README.md
```

## Verwendung

### Erste Schritte

1. **Registrierung**: Erstellen Sie ein Konto mit E-Mail und Passwort
2. **Profil einrichten**: Geben Sie Ihren Namen und Ihr Handicap ein
3. **Gruppe beitreten**: Alle registrierten Benutzer sind automatisch Teil der Gruppe

### Chat verwenden

- Öffnen Sie den "Chat"-Tab
- Schreiben Sie eine Nachricht und tippen Sie auf "Senden"
- Alle Gruppenmitglieder sehen die Nachrichten in Echtzeit

### Runde planen

1. Gehen Sie zum "Runden"-Tab
2. Tippen Sie auf das "+" Symbol
3. Füllen Sie die Details aus (Golfplatz, Datum, Tee-Time, etc.)
4. Tippen Sie auf "Runde erstellen"
5. Andere Mitglieder können zusagen oder absagen

### Score eingeben

1. Gehen Sie zum "Scoring"-Tab
2. Tippen Sie auf das "+" Symbol
3. Geben Sie den Golfplatz ein
4. Tragen Sie für jedes Loch Ihren Score ein
5. Tippen Sie auf "Speichern"
6. Andere Spielerinnen können Ihren Score verifizieren

### Handicap aktualisieren

1. Gehen Sie zum "Profil"-Tab
2. Tippen Sie auf "Profil bearbeiten"
3. Aktualisieren Sie Ihr Handicap
4. Tippen Sie auf "Speichern"
5. Der Verlauf wird automatisch gespeichert

## Firestore-Datenstruktur

### Collections

#### users
```typescript
{
  email: string
  name: string
  handicap: number
  handicapHistory: [
    { date: Timestamp, handicap: number }
  ]
  createdAt: Timestamp
}
```

#### messages
```typescript
{
  senderId: string
  senderName: string
  text: string
  timestamp: Timestamp
  read: [userId1, userId2, ...]
}
```

#### rounds
```typescript
{
  course: string
  date: Timestamp
  teeTime: string
  organizer: string
  participants: [
    {
      userId: string
      userName: string
      status: 'confirmed' | 'declined' | 'pending'
      confirmedAt: Timestamp
    }
  ]
  maxParticipants: number
  notes: string
  createdAt: Timestamp
}
```

#### scorecards
```typescript
{
  userId: string
  userName: string
  course: string
  date: Timestamp
  holes: [
    {
      holeNumber: number
      par: number
      score: number
    }
  ]
  totalScore: number
  verified: boolean
  verifiedBy: [userId1, userId2, ...]
  createdAt: Timestamp
}
```

## Erweiterungsmöglichkeiten

Die App kann in Zukunft erweitert werden mit:

- **Push-Benachrichtigungen**: Benachrichtigungen für neue Nachrichten und Runden
- **Statistiken**: Detaillierte Golf-Statistiken (Fairways Hit, GIR, Putts, etc.)
- **Foto-Sharing**: Fotos von Runden hochladen
- **Turniere**: Turniere organisieren und verwalten
- **Wetter-Integration**: Wettervorhersage für geplante Runden
- **Golfplatz-Datenbank**: Vordefinierte Golfplätze mit Lochdetails
- **Social Features**: Kommentare, Likes, etc.
- **Exportfunktion**: Scorekarten als PDF exportieren

## Troubleshooting

### Firebase-Fehler

Wenn Sie Fehler mit Firebase bekommen:
1. Überprüfen Sie, ob die Firebase-Konfiguration korrekt ist
2. Stellen Sie sicher, dass Authentication und Firestore aktiviert sind
3. Überprüfen Sie die Firestore-Sicherheitsregeln

### Expo-Fehler

Wenn die App nicht startet:
1. Löschen Sie `node_modules` und führen Sie `npm install` erneut aus
2. Löschen Sie den Expo-Cache: `expo start -c`
3. Aktualisieren Sie Expo CLI: `npm install -g expo-cli`

### Typische Probleme

**Problem**: "Network request failed" beim Login
- **Lösung**: Überprüfen Sie Ihre Internetverbindung und Firebase-Konfiguration

**Problem**: Scorekarte kann nicht verifiziert werden
- **Lösung**: Sie können nur Scorekarten von anderen Spielerinnen verifizieren, nicht Ihre eigenen

**Problem**: Chat-Nachrichten werden nicht angezeigt
- **Lösung**: Überprüfen Sie die Firestore-Regeln und stellen Sie sicher, dass der Benutzer authentifiziert ist

## Support

Bei Fragen oder Problemen:
1. Überprüfen Sie die Dokumentation
2. Schauen Sie in die Firebase Console für Backend-Fehler
3. Kontaktieren Sie den Entwickler

## Lizenz

Dieses Projekt ist für den privaten Gebrauch Ihrer Golf-Gruppe erstellt.

---

Viel Spaß beim Golfen! ⛳
