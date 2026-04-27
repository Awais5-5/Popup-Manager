# Popup Automation - Firebase Database Documentation

## Database Overview

Your popup configuration system stores data in **Firebase Firestore** with a clean, queryable structure that allows your main website to easily fetch and display popups.

---

## Collection Structure

### Collection: `popups`

This is the main collection storing all popup configurations.

#### Document ID Format:
```
{popupId}-{userId}
```

Example:
- `popup1-user_2abc123xyz`
- `popup2-user_2abc123xyz`
- `popup3-user_2abc123xyz`
- `popup4-user_2abc123xyz`

#### Document Fields:

```typescript
{
  popupId: string;              // "popup1", "popup2", "popup3", or "popup4"
  popupName: string;            // "Popup 1", "Popup 2", "Popup 3", "Popup 4"
  enabled: boolean;             // true/false - whether this popup is active
  pages: {                       // Appearance time for each page
    "home-1": number;           // seconds (0 = disabled for this page)
    "home-2": number;
    "about": number;
    "successstories": number;
    "mediamatchmaker": number;
    "howitworks": number;
    "pricing": number;
  };
  userId: string;               // Clerk user ID who created this popup
  createdAt: string;            // ISO timestamp
  updatedAt: string;            // ISO timestamp
}
```

---

## Example Documents

### Popup 1 Configuration
```json
{
  "popupId": "popup1",
  "popupName": "Popup 1",
  "enabled": true,
  "pages": {
    "home-1": 5,
    "home-2": 10,
    "about": 0,
    "successstories": 0,
    "mediamatchmaker": 0,
    "howitworks": 8,
    "pricing": 15
  },
  "userId": "user_2abc123xyz",
  "createdAt": "2024-04-27T10:30:00Z",
  "updatedAt": "2024-04-27T15:45:00Z"
}
```

### Popup 4 Configuration
```json
{
  "popupId": "popup4",
  "popupName": "Popup 4",
  "enabled": true,
  "pages": {
    "home-1": 3,
    "home-2": 7,
    "about": 0,
    "successstories": 12,
    "mediamatchmaker": 0,
    "howitworks": 5,
    "pricing": 10
  },
  "userId": "user_2abc123xyz",
  "createdAt": "2024-04-27T10:30:00Z",
  "updatedAt": "2024-04-27T15:45:00Z"
}
```

---

## How to Query Data

### 1. Get All Enabled Popups for a Specific Page

**Main Website Code:**
```javascript
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

async function getPopupsForPage(pageSlug) {
  const q = query(
    collection(db, 'popups'),
    where('enabled', '==', true)
  );
  
  const querySnapshot = await getDocs(q);
  const pagePopups = [];
  
  querySnapshot.forEach((doc) => {
    const data = doc.data();
    const appearanceTime = data.pages[pageSlug] || 0;
    
    if (appearanceTime > 0) {
      pagePopups.push({
        popupId: data.popupId,
        popupName: data.popupName,
        displayTime: appearanceTime,
        userId: data.userId
      });
    }
  });
  
  return pagePopups;
}

// Usage
const homePopups = await getPopupsForPage('home-1');
// Result: Array of popups that should appear on home-1 page
```

### 2. Get All Popups for a User

```javascript
const q = query(
  collection(db, 'popups'),
  where('userId', '==', userId)
);

const userPopups = await getDocs(q);
```

### 3. Get a Specific Popup

```javascript
const docRef = doc(db, 'popups', `popup4-${userId}`);
const popup = await getDoc(docRef);
```

---

## Pages Available

The system supports popups on these pages:

1. **home-1**
2. **home-2**
3. **about**
4. **successstories**
5. **mediamatchmaker**
6. **howitworks**
7. **pricing**

---

## How Your Main Website Uses This

### Step 1: Install Firebase
```bash
npm install firebase
```

### Step 2: Initialize Firebase
```typescript
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBets2TzxN-Mk4D3hWdJRRtbayrF-qsIFY",
  authDomain: "popup-76328.firebaseapp.com",
  projectId: "popup-76328",
  storageBucket: "popup-76328.firebasestorage.app",
  messagingSenderId: "333208621234",
  appId: "1:333208621234:web:dd403785b9314ec71939ab"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
```

### Step 3: Fetch and Display Popups

**Example: React Component for Home Page**

```typescript
import { useEffect, useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function HomePage() {
  const [popups, setPopups] = useState([]);

  useEffect(() => {
    async function loadPopups() {
      const q = query(
        collection(db, 'popups'),
        where('enabled', '==', true)
      );

      const snapshot = await getDocs(q);
      const pagePopups = [];

      snapshot.forEach((doc) => {
        const data = doc.data();
        const displayTime = data.pages['home-1'] || 0;

        if (displayTime > 0) {
          pagePopups.push({
            ...data,
            displayTime
          });
        }
      });

      setPopups(pagePopups);
    }

    loadPopups();
  }, []);

  return (
    <div>
      <h1>Welcome Home</h1>
      
      {/* Display each popup */}
      {popups.map((popup) => (
        <div
          key={popup.popupId}
          className="popup"
          style={{
            animation: `fadeOut ${popup.displayTime}s ease-in-out forwards`,
            animationDelay: '1s'
          }}
        >
          <h2>{popup.popupName}</h2>
          <p>Displays for {popup.displayTime} seconds</p>
        </div>
      ))}
    </div>
  );
}
```

---

## Security Rules for Firestore

Add these rules to allow your main website to read popup data:

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /popups/{document=**} {
      // Allow anyone to read popup configurations
      allow read: if true;
      
      // Only allow users to write their own popup data
      allow write: if request.auth.uid == resource.data.userId;
    }
  }
}
```

---

## Data Flow Summary

```
┌─────────────────────────────────────────────────────────┐
│         Your Popup Dashboard Admin (This App)           │
│   - Manage popups (enable/disable)                       │
│   - Set appearance times per page                        │
│   - Save to Firebase Firestore                           │
└──────────────────────┬──────────────────────────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │   Firebase Firestore DB      │
        │   Collection: popups         │
        │   (Shared Database)          │
        └──────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────┐
│         Your Main Website (Another App)                 │
│   - Query enabled popups for current page               │
│   - Display popups with correct duration                │
│   - Fetch real-time updates from Firestore              │
└─────────────────────────────────────────────────────────┘
```

---

## Helper Functions Available

Use the `lib/popupHelper.ts` file for ready-made functions:

```typescript
import { 
  getEnabledPopupsForPage,
  getPopupConfig,
  getAllUserPopups
} from '@/lib/popupHelper';

// Get all enabled popups for a page
const popups = await getEnabledPopupsForPage('home-1');

// Get specific popup
const popup = await getPopupConfig('popup1', userId);

// Get all user popups
const allPopups = await getAllUserPopups(userId);
```

---

## What to Share with Your Main Website Developer

Share these files/info:
1. ✅ This documentation file
2. ✅ Firebase credentials (already in code)
3. ✅ The `lib/popupHelper.ts` file
4. ✅ Database structure (collection: `popups`, fields as documented above)
5. ✅ Security rules for Firestore
6. ✅ Example usage code (see Step 3 above)

---

## Summary

- **Storage**: Firebase Firestore
- **Collection**: `popups`
- **Documents**: One per popup per user (`popup1-userId`, `popup2-userId`, `popup3-userId`, `popup4-userId`)
- **Query**: Get all enabled popups and filter by page slug
- **Display**: Use appearance time (in seconds) to control popup duration
- **Real-time**: Changes save immediately and are available to your main website

