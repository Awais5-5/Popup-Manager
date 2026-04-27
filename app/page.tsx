
"use client";

import { useUser, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc, collection, getDocs, query, where } from "firebase/firestore";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const PAGES = ["home-1", "home-2", "about", "successstories", "mediamatchmaker", "howitworks", "pricing"];

interface PopupData {
  popupId: string;
  popupName: string;
  enabled: boolean;
  pages: {
    [key: string]: number; // page name to appearance time in seconds
  };
  userId: string;
  createdAt: string;
  updatedAt: string;
}

interface DashboardData {
  popup1: PopupData;
  popup2: PopupData;
  popup3: PopupData;
  popup4: PopupData;
}

export default function Home() {
  const { user, isLoaded } = useUser();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState<DashboardData>({
    popup1: {
      popupId: "popup1",
      popupName: "Popup 1",
      enabled: false,
      pages: {},
      userId: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    popup2: {
      popupId: "popup2",
      popupName: "Popup 2",
      enabled: false,
      pages: {},
      userId: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    popup3: {
      popupId: "popup3",
      popupName: "Popup 3",
      enabled: false,
      pages: {},
      userId: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    popup4: {
      popupId: "popup4",
      popupName: "Popup 4",
      enabled: false,
      pages: {},
      userId: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  });

  // Initialize pages with 0 seconds
  useEffect(() => {
    PAGES.forEach((page) => {
      setData((prev) => {
        const newData = {
          ...prev,
          popup1: { ...prev.popup1, pages: { ...prev.popup1.pages, [page]: prev.popup1.pages[page] ?? 0 } },
          popup2: { ...prev.popup2, pages: { ...prev.popup2.pages, [page]: prev.popup2.pages[page] ?? 0 } },
          popup3: { ...prev.popup3, pages: { ...prev.popup3.pages, [page]: prev.popup3.pages[page] ?? 0 } },
          popup4: { ...prev.popup4, pages: { ...prev.popup4.pages, [page]: prev.popup4.pages[page] ?? 0 } },
        };
        console.log(`Initialized page ${page}:`, newData.popup4);
        return newData;
      });
    });
  }, []);

  // Fetch data from Firebase
  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        // Fetch all 4 popups from the new structure
        const popupIds = ["popup1", "popup2", "popup3", "popup4"];
        const newData: Partial<DashboardData> = {};

        for (const popupId of popupIds) {
          const docRef = doc(db, "popups", `${popupId}-${user.id}`);
          const docSnap = await getDoc(docRef);

          console.log(`Fetching ${popupId}:`, docSnap.exists() ? "Found" : "Not found");
          
          if (docSnap.exists()) {
            const popupData = docSnap.data() as PopupData;
            console.log(`${popupId} data:`, popupData);
            newData[popupId as keyof DashboardData] = popupData;
          } else {
            // Initialize with default values if doesn't exist
            const defaultData = {
              popupId,
              popupName: `Popup ${popupId.replace("popup", "")}`,
              enabled: false,
              pages: PAGES.reduce((acc, page) => ({ ...acc, [page]: 0 }), {}),
              userId: user.id,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };
            console.log(`Creating default ${popupId}:`, defaultData);
            newData[popupId as keyof DashboardData] = defaultData;
          }
        }

        setData(newData as DashboardData);
      } catch (error) {
        console.error("Error fetching popup config:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const saveData = async () => {
    if (!user) return;
    setSaving(true);
    try {
      // Save all 4 popups to the new structure
      const popupIds: (keyof DashboardData)[] = ["popup1", "popup2", "popup3", "popup4"];

      for (const popupId of popupIds) {
        const popupData = data[popupId];
        console.log(`Saving ${popupId}:`, popupData);
        const docRef = doc(db, "popups", `${popupId}-${user.id}`);

        await setDoc(docRef, {
          ...popupData,
          userId: user.id,
          updatedAt: new Date().toISOString(),
        });
        console.log(`Successfully saved ${popupId}`);
      }

      toast.success("Popup configuration saved successfully!");
    } catch (error) {
      console.error("Error saving popup config:", error);
      toast.error("Error saving configuration");
    } finally {
      setSaving(false);
    }
  };

  
  const togglePage = (popupNum: keyof DashboardData, page: string) => {
    setData((prev) => ({
      ...prev,
      [popupNum]: {
        ...prev[popupNum],
        pages: {
          ...prev[popupNum].pages,
          [page]: prev[popupNum].pages[page] ? 0 : 5, // Toggle between 0 and 5 seconds
        },
      },
    }));
  };

  const updatePopupStatus = (popupNum: keyof DashboardData, status: string) => {
    setData((prev) => ({
      ...prev,
      [popupNum]: { ...prev[popupNum], enabled: status === "enabled" },
    }));
  };

  const updateTime = (popupNum: keyof DashboardData, page: string, time: number) => {
    setData((prev) => ({
      ...prev,
      [popupNum]: {
        ...prev[popupNum],
        pages: {
          ...prev[popupNum].pages,
          [page]: time,
        },
      },
    }));
  };

  if (!isLoaded) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!user) {
    window.location.href = "/sign-in";
    return null;
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen text-black">Loading dashboard...</div>;
  }

  return (
    <main className="min-h-screen bg-gray-100 py-6">
      <ToastContainer 
        position="bottom-right" 
        autoClose={3000} 
        hideProgressBar={false} 
        newestOnTop={false} 
        closeOnClick 
        rtl={false} 
        pauseOnFocusLoss 
        draggable 
        pauseOnHover 
        theme="light"
        toastClassName="mb-2 mx-2 shadow-lg rounded-lg border border-gray-100 text-xs font-medium"
        progressClassName="h-1 rounded-full"
      />
      <div className="max-w-6xl mx-auto px-4">
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm mb-6">
          <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Popup Management</h1>
              <p className="text-sm text-gray-600 mt-1">Configure popup behavior for your website pages</p>
            </div>
            <UserButton 
              appearance={{
                elements: {
                  avatarBox: "w-8 h-8",
                  userButtonBox: "shadow-sm",
                  userButtonTrigger: "hover:opacity-80 transition-opacity"
                }
              }}
            />
          </div>
        </div>

        {/* Popup Settings */}
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Popup Settings</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {["popup1", "popup2", "popup3", "popup4"].map((popupNum) => (
                <div key={popupNum} className="border border-gray-200 rounded p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium text-gray-900">{data[popupNum as keyof DashboardData].popupName}</h3>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${data[popupNum as keyof DashboardData].enabled ? "bg-green-600" : "bg-gray-400"}`}></div>
                      <span className="text-xs text-gray-600">
                        {data[popupNum as keyof DashboardData].enabled ? "On" : "Off"}
                      </span>
                    </div>
                  </div>
                  <select
                    value={data[popupNum as keyof DashboardData].enabled ? "enabled" : "disabled"}
                    onChange={(e) => updatePopupStatus(popupNum as keyof DashboardData, e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500 text-black"
                  >
                    <option value="enabled">Enabled</option>
                    <option value="disabled">Disabled</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Page Configuration */}
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Page Configuration</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-700 uppercase tracking-wider">Page</th>
                  {["popup1", "popup2", "popup3", "popup4"].map((popupNum) => (
                    <th key={popupNum} className="text-center px-6 py-3 text-xs font-medium text-gray-700 uppercase tracking-wider">
                      {data[popupNum as keyof DashboardData].popupName}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {PAGES.map((page) => (
                  <tr key={page} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 capitalize">{page.replace(/-/g, " ")}</td>
                    {["popup1", "popup2", "popup3", "popup4"].map((popupNum) => {
                      const popupData = data[popupNum as keyof DashboardData];
                      const isPageEnabled = popupData.pages[page] > 0;
                      const appearanceTime = popupData.pages[page];
                      
                      return (
                        <td key={popupNum} className="px-6 py-4 whitespace-nowrap text-center">
                          <div className="flex flex-col items-center gap-2">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={isPageEnabled}
                                onChange={() => togglePage(popupNum as keyof DashboardData, page)}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                              />
                              <span className="text-xs text-gray-600">
                                {isPageEnabled ? "Active" : "Inactive"}
                              </span>
                            </label>
                            {isPageEnabled && (
                              <select
                                value={appearanceTime}
                                onChange={(e) =>
                                  updateTime(
                                    popupNum as keyof DashboardData,
                                    page,
                                    parseInt(e.target.value)
                                  )
                                }
                                className="w-16 border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:border-blue-500 text-black"
                              >
                                {Array.from({ length: 60 }, (_, i) => i + 1).map((second) => (
                                  <option key={second} value={second}>
                                    {second}s
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-center">
          <button
            onClick={saveData}
            disabled={saving}
            className="bg-emerald-600 text-white px-8 py-3 rounded-full text-sm font-medium hover:bg-emerald-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all transform hover:scale-105 shadow-md"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </main>
  );
}
