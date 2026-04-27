/**
 * FIREBASE FIRESTORE STRUCTURE
 * ============================
 * 
 * This document describes the Firebase Firestore database structure for storing popup configurations.
 * Use this structure for your main website to fetch and display popups.
 */

export const FIRESTORE_STRUCTURE = `
Collection: popups
├── Document: popup1-{userId}
│   ├── popupId: string ("popup1")
│   ├── popupName: string ("Popup 1")
│   ├── enabled: boolean
│   ├── pages: {
│   │   "home-1": number (appearance time in seconds),
│   │   "home-2": number,
│   │   "about": number,
│   │   "successstories": number,
│   │   "mediamatchmaker": number,
│   │   "howitworks": number,
│   │   "pricing": number
│   }
│   ├── userId: string (Clerk user ID)
│   ├── createdAt: timestamp
│   └── updatedAt: timestamp
│
├── Document: popup2-{userId}
│   └── (same structure as popup1)
│
├── Document: popup3-{userId}
│   └── (same structure as popup1)
│
└── Document: popup4-{userId}
    └── (same structure as popup1)
`;

/**
 * EXAMPLE FIRESTORE DOCUMENT
 * ==========================
 */
export const EXAMPLE_POPUP_DOCUMENT = {
  popupId: "popup1",
  popupName: "Popup 1",
  enabled: true,
  pages: {
    "home-1": 5,
    "home-2": 10,
    "about": 8,
    "successstories": 0,
    "mediamatchmaker": 0,
    "howitworks": 12,
    "pricing": 15
  },
  userId: "user_2abc123xyz",
  createdAt: "2024-04-27T10:30:00Z",
  updatedAt: "2024-04-27T15:45:00Z"
};

/**
 * QUERIES FOR MAIN WEBSITE
 * ========================
 */

/**
 * Query 1: Get all enabled popups for a specific page
 * Usage on main website:
 * 
 * const popupsForPage = await getDocs(query(
 *   collection(db, 'popups'),
 *   where('enabled', '==', true),
 *   where('pages.{pageName}', '>', 0)
 * ));
 * 
 * Better approach (simpler):
 * Fetch all popups and filter client-side by page
 */

/**
 * Query 2: Get all popups for a user
 * Usage on main website:
 * 
 * const userPopups = await getDocs(query(
 *   collection(db, 'popups'),
 *   where('userId', '==', userId)
 * ));
 */

/**
 * Query 3: Get a specific popup
 * Usage on main website:
 * 
 * const docRef = doc(db, 'popups', `popup1-${userId}`);
 * const popup = await getDoc(docRef);
 */

/**
 * USAGE ON MAIN WEBSITE
 * ====================
 * 
 * 1. Install Firebase SDK:
 *    npm install firebase
 * 
 * 2. Initialize Firebase with your config
 * 
 * 3. Fetch popups for a page:
 *    
 *    import { collection, query, where, getDocs } from 'firebase/firestore';
 *    
 *    async function getEnabledPopups(pageSlug) {
 *      const q = query(
 *        collection(db, 'popups'),
 *        where('enabled', '==', true)
 *      );
 *      
 *      const querySnapshot = await getDocs(q);
 *      const enabledPopups = [];
 *      
 *      querySnapshot.forEach((doc) => {
 *        const data = doc.data();
 *        const appearanceTime = data.pages[pageSlug] || 0;
 *        
 *        if (appearanceTime > 0) {
 *          enabledPopups.push({
 *            popupId: data.popupId,
 *            popupName: data.popupName,
 *            appearanceTime: appearanceTime,
 *            userId: data.userId
 *          });
 *        }
 *      });
 *      
 *      return enabledPopups;
 *    }
 * 
 * 4. Example: Display popup on home-1 page with 5 second appearance
 *    - Check if 'popup1' is enabled
 *    - Check if pages['home-1'] > 0
 *    - Show popup for pages['home-1'] seconds
 */
