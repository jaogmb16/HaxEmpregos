import { auth, db } from './firebase.js';
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { updateUserInterface } from './main.js';

export let currentUserDoc = null; 
export let currentAuthUser = null;

export function initAuth() {
    onAuthStateChanged(auth, async (user) => {
        currentAuthUser = user;
        if (user) {
            // Fetch extra user data
            let userData = null;
            let snap = await getDoc(doc(db, "companies", user.uid));
            if (snap.exists()) {
                userData = snap.data();
            } else {
                snap = await getDoc(doc(db, "candidates", user.uid));
                if (snap.exists()) {
                    userData = snap.data();
                }
            }
            currentUserDoc = { uid: user.uid, ...userData };
            updateUserInterface(true);
        } else {
            currentUserDoc = null;
            updateUserInterface(false);
        }
    });
}

export async function loginUser(email, password) {
    try {
        await signInWithEmailAndPassword(auth, email, password);
        window.location.hash = "#home";
        return true;
    } catch (error) {
        console.error("ERRO NO LOGIN:", error);
        alert("E-mail ou senha incorretos.");
        return false;
    }
}

export async function registerUser(email, password, profileData, type) {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Save profile data into specific collection
        const collectionName = type === 'employer' ? 'companies' : 'candidates';
        await setDoc(doc(db, collectionName, user.uid), {
            ...profileData,
            createdAt: new Date().toISOString()
        });

        alert('Sua conta foi criada com sucesso! Você já está logado.');
        window.location.hash = "#home";
        return user;
    } catch (error) {
        console.error("ERRO AO CRIAR CONTA:", error);
        alert("Erro ao criar conta: " + error.message);
        return false;
    }
}

export async function logoutUser() {
    try {
        await signOut(auth);
        window.location.hash = "#home";
    } catch (error) {
        console.error("Erro ao sair", error);
    }
}
