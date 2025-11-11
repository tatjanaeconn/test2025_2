# Firebase Setup Anleitung

Diese Anleitung hilft Ihnen, Firebase für Ihre Golf-Gruppen-App einzurichten.

## Schritt 1: Firebase-Projekt erstellen

1. Besuchen Sie [Firebase Console](https://console.firebase.google.com/)
2. Klicken Sie auf "Projekt hinzufügen"
3. Geben Sie einen Projektnamen ein (z.B. "Golf-Gruppe-App")
4. Deaktivieren Sie Google Analytics (optional, aber nicht notwendig)
5. Klicken Sie auf "Projekt erstellen"

## Schritt 2: Firebase Authentication einrichten

1. Klicken Sie in der linken Sidebar auf "Authentication"
2. Klicken Sie auf "Erste Schritte"
3. Wählen Sie "E-Mail/Passwort" als Anmeldemethode
4. Aktivieren Sie "E-Mail/Passwort"
5. Klicken Sie auf "Speichern"

## Schritt 3: Firestore Database einrichten

1. Klicken Sie in der linken Sidebar auf "Firestore Database"
2. Klicken Sie auf "Datenbank erstellen"
3. Wählen Sie "Im Testmodus starten" (wichtig für die Entwicklung)
4. Wählen Sie einen Standort (z.B. "europe-west3" für Frankfurt)
5. Klicken Sie auf "Aktivieren"

### Firestore-Sicherheitsregeln aktualisieren

Nach der Einrichtung sollten Sie die Sicherheitsregeln aktualisieren:

1. Gehen Sie zu "Firestore Database" → "Regeln"
2. Ersetzen Sie die vorhandenen Regeln mit:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Benutzer können ihr eigenes Profil lesen und schreiben
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }

    // Gruppenchat: Alle authentifizierten Benutzer können lesen und schreiben
    match /messages/{messageId} {
      allow read, write: if request.auth != null;
    }

    // Runden: Alle authentifizierten Benutzer können lesen und schreiben
    match /rounds/{roundId} {
      allow read, write: if request.auth != null;
    }

    // Scorekarten: Spezielle Regeln für Verifikation
    match /scorecards/{scorecardId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null &&
        (
          // Eigene Scorecard bearbeiten
          request.auth.uid == resource.data.userId ||
          // Oder nur verifiedBy und verified Felder ändern (für Verifikation)
          request.resource.data.diff(resource.data).affectedKeys().hasOnly(['verifiedBy', 'verified'])
        );
    }
  }
}
```

3. Klicken Sie auf "Veröffentlichen"

## Schritt 4: Storage einrichten (optional für zukünftige Features)

1. Klicken Sie in der linken Sidebar auf "Storage"
2. Klicken Sie auf "Erste Schritte"
3. Wählen Sie "Im Testmodus starten"
4. Klicken Sie auf "Fertig"

## Schritt 5: Web-App hinzufügen und Konfiguration abrufen

1. Klicken Sie auf das Zahnrad-Symbol (⚙️) oben links neben "Projektübersicht"
2. Klicken Sie auf "Projekteinstellungen"
3. Scrollen Sie nach unten zu "Ihre Apps"
4. Klicken Sie auf das Web-Symbol (</>) "Web-App hinzufügen"
5. Geben Sie einen App-Spitznamen ein (z.B. "Golf App")
6. **Aktivieren Sie NICHT** "Auch Firebase Hosting einrichten"
7. Klicken Sie auf "App registrieren"

### Konfiguration kopieren

Nach der Registrierung sehen Sie einen Code-Block wie diesen:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890abcdef"
};
```

**Kopieren Sie diese Werte!**

## Schritt 6: Konfiguration in die App einfügen

1. Öffnen Sie die Datei `src/config/firebase.ts` in Ihrer App
2. Ersetzen Sie die Platzhalter mit Ihren echten Werten:

```typescript
const firebaseConfig = {
  apiKey: "IHR_API_KEY",
  authDomain: "IHR_AUTH_DOMAIN",
  projectId: "IHR_PROJECT_ID",
  storageBucket: "IHR_STORAGE_BUCKET",
  messagingSenderId: "IHR_MESSAGING_SENDER_ID",
  appId: "IHR_APP_ID"
};
```

## Schritt 7: Testen

1. Starten Sie die App: `npm start`
2. Registrieren Sie sich mit einer Test-E-Mail
3. Überprüfen Sie in der Firebase Console unter "Authentication" → "Users", ob der Benutzer erstellt wurde
4. Überprüfen Sie unter "Firestore Database", ob eine "users"-Collection erstellt wurde

## Wichtige Hinweise

### Sicherheit

- Die aktuellen Regeln sind für die Entwicklung gedacht
- Für die Produktion sollten Sie strengere Regeln implementieren
- Speichern Sie niemals Ihre `firebase.ts` mit echten Credentials in einem öffentlichen Repository
- Verwenden Sie Umgebungsvariablen für sensible Daten

### Kosten

- Firebase hat einen großzügigen kostenlosen Plan (Spark Plan)
- Für eine Gruppe von 15 Personen sollten Sie innerhalb der kostenlosen Grenzen bleiben
- Überwachen Sie Ihre Nutzung in der Firebase Console

### Testmodus vs. Produktionsmodus

**Testmodus** (aktuell):
- Sicherheitsregeln erlauben Zugriff für authentifizierte Benutzer
- Gut für Entwicklung und kleine Gruppen
- Läuft nach 30 Tagen ab (kann verlängert werden)

**Produktionsmodus** (empfohlen für später):
- Strengere Sicherheitsregeln
- Bessere Zugriffskontrolle
- Audit-Logs

## Troubleshooting

### Problem: "Permission denied" Fehler

**Lösung**:
- Überprüfen Sie die Firestore-Sicherheitsregeln
- Stellen Sie sicher, dass der Benutzer authentifiziert ist
- Überprüfen Sie, ob die Collection-Namen korrekt sind

### Problem: "Network request failed"

**Lösung**:
- Überprüfen Sie Ihre Internetverbindung
- Überprüfen Sie, ob die Firebase-Konfiguration korrekt ist
- Stellen Sie sicher, dass alle Firebase-Services aktiviert sind

### Problem: Kann keine Daten schreiben

**Lösung**:
- Überprüfen Sie die Firestore-Regeln
- Stellen Sie sicher, dass Sie authentifiziert sind
- Überprüfen Sie die Browser-Konsole auf Fehler

### Problem: Testmodus abgelaufen

**Lösung**:
- Gehen Sie zu Firestore Database → Regeln
- Ändern Sie das Ablaufdatum in den Regeln
- Oder implementieren Sie die Produktionsregeln (siehe oben)

## Weitere Ressourcen

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Firebase Authentication](https://firebase.google.com/docs/auth)
- [Firebase Console](https://console.firebase.google.com/)

## Support

Bei Problemen:
1. Überprüfen Sie die Firebase Console auf Fehlermeldungen
2. Schauen Sie in die Browser-Konsole (F12) für Client-Fehler
3. Überprüfen Sie die App-Logs in Expo

---

Viel Erfolg bei der Einrichtung! 🔥
