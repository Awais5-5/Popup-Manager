/**
 * MAIN WEBSITE - POPUP DISPLAY HELPER
 * ===================================
 * 
 * Use this code on your main website to fetch and display popups
 * from the Firebase Firestore database.
 */

import { db } from "@/lib/firebase"; // Your Firebase config
import { collection, getDocs, query, where } from "firebase/firestore";

/**
 * Type definitions for popup data
 */
export interface PopupConfig {
  popupId: string;
  popupName: string;
  enabled: boolean;
  pages: {
    [key: string]: number; // appearance time in seconds
  };
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface PopupForPage {
  popupId: string;
  popupName: string;
  appearanceTime: number; // in seconds
  userId: string;
}

/**
 * Fetch all enabled popups for a specific page
 * 
 * @param pageSlug - The page identifier (e.g., "home-1", "about", "pricing")
 * @returns Array of enabled popups for that page with appearance time
 */
export async function getEnabledPopupsForPage(pageSlug: string): Promise<PopupForPage[]> {
  try {
    // Query all popups from the popups collection
    const q = query(collection(db, "popups"), where("enabled", "==", true));

    const querySnapshot = await getDocs(q);
    const enabledPopups: PopupForPage[] = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data() as PopupConfig;
      const appearanceTime = data.pages[pageSlug] || 0;

      // Only include if this popup is configured for this page
      if (appearanceTime > 0) {
        enabledPopups.push({
          popupId: data.popupId,
          popupName: data.popupName,
          appearanceTime,
          userId: data.userId,
        });
      }
    });

    return enabledPopups;
  } catch (error) {
    console.error("Error fetching popups for page:", error);
    return [];
  }
}

/**
 * Fetch a specific popup configuration
 * 
 * @param popupId - The popup ID (e.g., "popup1")
 * @param userId - The user ID (Clerk user ID)
 * @returns The popup configuration or null if not found
 */
export async function getPopupConfig(popupId: string, userId: string): Promise<PopupConfig | null> {
  try {
    const { doc, getDoc } = await import("firebase/firestore");
    const docRef = doc(db, "popups", `${popupId}-${userId}`);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data() as PopupConfig;
    }
    return null;
  } catch (error) {
    console.error("Error fetching popup config:", error);
    return null;
  }
}

/**
 * Fetch all popups for a user
 * 
 * @param userId - The user ID (Clerk user ID)
 * @returns Array of all popup configurations for the user
 */
export async function getAllUserPopups(userId: string): Promise<PopupConfig[]> {
  try {
    const q = query(collection(db, "popups"), where("userId", "==", userId));
    const querySnapshot = await getDocs(q);
    const popups: PopupConfig[] = [];

    querySnapshot.forEach((doc) => {
      popups.push(doc.data() as PopupConfig);
    });

    return popups;
  } catch (error) {
    console.error("Error fetching user popups:", error);
    return [];
  }
}

/**
 * EXAMPLE USAGE IN YOUR MAIN WEBSITE
 * ==================================
 * 
 * // In a React component for the home-1 page
 * import { useEffect, useState } from 'react';
 * import { getEnabledPopupsForPage } from '@/lib/popupHelper';
 * 
 * export default function HomePage() {
 *   const [popups, setPopups] = useState<PopupForPage[]>([]);
 *   const [loading, setLoading] = useState(true);
 * 
 *   useEffect(() => {
 *     async function fetchPopups() {
 *       const enabledPopups = await getEnabledPopupsForPage('home-1');
 *       setPopups(enabledPopups);
 *       setLoading(false);
 *     }
 * 
 *     fetchPopups();
 *   }, []);
 * 
 *   if (loading) return <div>Loading...</div>;
 * 
 *   return (
 *     <div>
 *       <h1>Home Page</h1>
 *       
 *       {popups.map((popup) => (
 *         <div key={popup.popupId}>
 *           // Show your popup component here
 *           // Use popup.appearanceTime to set duration
 *           // <YourPopupComponent
 *           //   title={popup.popupName}
 *           //   displayTime={popup.appearanceTime}
 *           // />
 *         </div>
 *       ))}
 *     </div>
 *   );
 * }
 */

/**
 * FIREBASE SECURITY RULES
 * ======================
 * 
 * Add these rules to your Firestore rules to allow public read access
 * to the popup data (users can see all popups, not just their own):
 * 
 * rules_version = '2';
 * service cloud.firestore {
 *   match /databases/{database}/documents {
 *     match /popups/{document=**} {
 *       // Allow anyone to read popup data
 *       allow read: if true;
 *       // Only allow users to write their own popup data
 *       allow write: if request.auth.uid == resource.data.userId;
 *     }
 *   }
 * }
 */
