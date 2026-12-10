// PASTE YOUR FIREBASE WEB CONFIG HERE (Firebase console > Project settings > Your apps > Web app).
// These values are public identifiers, not secrets. Security comes from database.rules.json.
import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getDatabase} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import {getAuth} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
export const firebaseConfig={
  apiKey:"PASTE_API_KEY",
  authDomain:"PASTE_PROJECT_ID.firebaseapp.com",
  databaseURL:"PASTE_DATABASE_URL",
  projectId:"PASTE_PROJECT_ID",
  appId:"PASTE_APP_ID"
};
export const app=initializeApp(firebaseConfig);
export const db=getDatabase(app);
export const auth=getAuth(app);
