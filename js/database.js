import { db } from './firebase.js';
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

export async function getCompanies() {
    try {
        const snap = await getDocs(collection(db, "companies"));
        let results = [];
        snap.forEach(doc => results.push({ uid: doc.id, ...doc.data() }));
        return results;
    } catch (e) {
        console.error("Error fetching companies:", e);
        return [];
    }
}

export async function getCandidates() {
    try {
        const snap = await getDocs(collection(db, "candidates"));
        let results = [];
        snap.forEach(doc => results.push({ uid: doc.id, ...doc.data() }));
        return results;
    } catch (e) {
        console.error("Error fetching candidates:", e);
        return [];
    }
}
