import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
} from "firebase/firestore";
import {
  getStorage,
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBPzxls51Qm5Uzs8ZmeA3Mb20y1kpjOkXs",
  authDomain: "ages-tracker.firebaseapp.com",
  projectId: "ages-tracker",
  storageBucket: "ages-tracker.firebasestorage.app",
  messagingSenderId: "375652782386",
  appId: "1:375652782386:web:cad79b95f1b9499764472b",
  measurementId: "G-FPS4L47YZG",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Use a separate collection so this app doesn't clash with the enquiry tracker's data
const SURVEYS_COLLECTION = "survey_reports";

export function subscribeToSurveys(callback) {
  const q = query(collection(db, SURVEYS_COLLECTION), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snapshot) => {
      const surveys = snapshot.docs.map((d) => ({ ...d.data(), firestoreId: d.id }));
      callback(surveys);
    },
    (error) => {
      console.error("Firestore subscription error:", error);
    }
  );
}

export async function addSurveyToDb(survey) {
  return addDoc(collection(db, SURVEYS_COLLECTION), survey);
}

export async function updateSurveyInDb(firestoreId, changes) {
  return updateDoc(doc(db, SURVEYS_COLLECTION, firestoreId), changes);
}

export async function deleteSurveyFromDb(firestoreId) {
  return deleteDoc(doc(db, SURVEYS_COLLECTION, firestoreId));
}

// Upload a single file (photo or video) to Firebase Storage, returns { url, name, type, path }
export function uploadMediaFile(surveyId, file, onProgress) {
  return new Promise((resolve, reject) => {
    const path = `survey_media/${surveyId}/${Date.now()}_${file.name}`;
    const storageRef = ref(storage, path);
    const task = uploadBytesResumable(storageRef, file);

    task.on(
      "state_changed",
      (snapshot) => {
        const pct = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        if (onProgress) onProgress(pct);
      },
      (error) => reject(error),
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        resolve({
          url,
          name: file.name,
          type: file.type.startsWith("video") ? "video" : "image",
          path,
        });
      }
    );
  });
}

export async function deleteMediaFile(path) {
  try {
    await deleteObject(ref(storage, path));
  } catch (err) {
    console.error("Error deleting media:", err);
  }
}
