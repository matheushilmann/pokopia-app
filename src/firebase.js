/* Só o que o app usa do Firebase. `npm run build` junta tudo em public/vendor/firebase.js */
export { initializeApp } from 'firebase/app';
export { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
export { getAuth, connectAuthEmulator, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signInWithCredential, onAuthStateChanged, signOut } from 'firebase/auth';
export { initializeFirestore, connectFirestoreEmulator, persistentLocalCache, persistentMultipleTabManager, doc, collection, getDoc, getDocs, setDoc, updateDoc, deleteField, onSnapshot, runTransaction, writeBatch, serverTimestamp } from 'firebase/firestore';
export { getAI, GoogleAIBackend, getTemplateGenerativeModel } from 'firebase/ai';
