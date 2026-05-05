import { db } from './firebase.js';
import { currentAuthUser, currentUserDoc } from './auth.js';
import { collection, addDoc, query, where, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

let currentChatId = null;
let currentContactName = "";
let unsubscribeChats = null;
let unsubscribeMessages = null;

export function loadUserChats() {
    if (!currentAuthUser) return;
    
    const chatListDiv = document.getElementById('chat-list');
    if(!chatListDiv) return;
    chatListDiv.innerHTML = '<div style="padding:15px; color:#666;">Carregando conversas...</div>';

    const q = query(collection(db, "messages"));

    if (unsubscribeChats) unsubscribeChats();

    unsubscribeChats = onSnapshot(q, (snapshot) => {
        let userChats = {}; 

        snapshot.forEach(doc => {
            const msg = doc.data();
            if (msg.chatId && msg.chatId.includes(currentAuthUser.uid)) {
                
                let parts = msg.chatId.split('_');
                let contactUid = parts[0] === currentAuthUser.uid ? parts[1] : parts[0];
                let contactName = msg.senderUid === contactUid ? msg.senderName : msg.receiverName || "Contato";
                
                const msgTime = msg.createdAt ? msg.createdAt.toMillis() : Date.now();

                if (!userChats[contactUid] || userChats[contactUid].time < msgTime) {
                    userChats[contactUid] = {
                        contactName: contactName || "Contato",
                        text: msg.text,
                        time: msgTime,
                        senderUid: msg.senderUid
                    };
                }
            }
        });

        let chatArray = Object.keys(userChats).map(contactUid => {
            return { contactUid: contactUid, ...userChats[contactUid] };
        });
        chatArray.sort((a, b) => b.time - a.time); 

        chatListDiv.innerHTML = '';
        if (chatArray.length === 0) {
            chatListDiv.innerHTML = '<div style="padding:15px; color:#666;">Você ainda não tem conversas.</div>';
            return;
        }

        chatArray.forEach(chat => {
            const isMe = chat.senderUid === currentAuthUser.uid ? 'Você: ' : '';
            chatListDiv.innerHTML += `
                <div class="chat-contact" onclick="window.openChat('${chat.contactUid}', '${chat.contactName}')">
                    <div style="flex:1;">
                        <div class="contact-name">${chat.contactName}</div>
                        <div class="last-msg">${isMe}${chat.text}</div>
                    </div>
                </div>
            `;
        });
    });
}

export async function sendMessage() {
    const input = document.getElementById('message-input');
    const text = input.value.trim();
    if (!text || !currentAuthUser || !currentChatId) return;

    try {
        await addDoc(collection(db, "messages"), {
            senderUid: currentAuthUser.uid,
            senderName: currentUserDoc?.name || "Usuário",
            receiverName: currentContactName,
            text: text,
            chatId: currentChatId,
            createdAt: serverTimestamp()
        });
        input.value = '';
        input.focus(); 
    } catch (error) {
        console.error("Erro ao enviar mensagem:", error);
    }
}

export function openChat(contactUid, contactName) {
    if (!currentAuthUser) return;
    
    currentContactName = contactName;
    currentChatId = [currentAuthUser.uid, contactUid].sort().join("_"); 
    
    document.getElementById('chat-header').classList.remove('hidden-view');
    document.getElementById('chat-title-name').innerText = contactName;
    document.getElementById('chat-input-area').classList.remove('hidden-view');
    
    const messagesArea = document.getElementById('messages-area');
    messagesArea.innerHTML = '<div style="padding: 20px; color: #666; text-align: center;">Carregando mensagens...</div>';

    const q = query(collection(db, "messages"), where("chatId", "==", currentChatId));
    
    if (unsubscribeMessages) unsubscribeMessages();

    unsubscribeMessages = onSnapshot(q, (snapshot) => {
        messagesArea.innerHTML = '';
        if (snapshot.empty) {
            messagesArea.innerHTML = '<div class="empty-state"><p>Envie a primeira mensagem!</p></div>';
            return;
        }
        
        let messagesArray = [];
        snapshot.forEach(doc => messagesArray.push(doc.data({ serverTimestamps: 'estimate' })));

        messagesArray.sort((a, b) => {
            const timeA = a.createdAt ? a.createdAt.toMillis() : Date.now();
            const timeB = b.createdAt ? b.createdAt.toMillis() : Date.now();
            return timeA - timeB;
        });

        messagesArray.forEach(msg => {
            const type = msg.senderUid === currentAuthUser.uid ? 'sent' : 'received';
            addBubble(msg.text, type);
        });
    }, (error) => {
        console.error("Erro ao carregar mensagens em tempo real:", error);
        messagesArea.innerHTML = '<p style="color: red; text-align: center;">Erro ao carregar o chat.</p>';
    });
}

function addBubble(text, type) {
    const area = document.getElementById('messages-area');
    if(!area) return;
    const div = document.createElement('div');
    div.className = `message ${type}`;
    div.innerHTML = `${text}`;
    area.appendChild(div);
    area.scrollTop = area.scrollHeight;
}
