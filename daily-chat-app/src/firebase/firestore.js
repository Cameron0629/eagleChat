
/** Daily pairing */
import { addDoc, serverTimestamp, query, orderBy, onSnapshot, collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { db } from "./firebase"; // adjust path if needed

export async function assignDailyPartner(userId) {
  const usersSnap = await getDocs(collection(db, "users"));
  const users = usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  const currentUser = users.find(u => u.id === userId);
  if (!currentUser) throw new Error("User not found");

  const today = new Date().toISOString().split("T")[0];

  // Already paired today
  if (currentUser.lastPaired === today && currentUser.pairedUserId) {
    return currentUser.pairedUserId;
  }

  // Filter eligible users: not self, not paired today
  const eligibleUsers = users.filter(
    u => u.id !== userId && (!u.lastPaired || u.lastPaired !== today) && !u.pairedUserId
  );

  if (eligibleUsers.length === 0) {
    // No available partner
    return null;
  }

  // Pick random partner
  const randomPartner = eligibleUsers[Math.floor(Math.random() * eligibleUsers.length)];

  // Update both users
  await updateDoc(doc(db, "users", userId), {
    pairedUserId: randomPartner.id,
    lastPaired: today
  });
  await updateDoc(doc(db, "users", randomPartner.id), {
    pairedUserId: userId,
    lastPaired: today
  });

  return randomPartner.id;
}



/** Send a chat message */
export async function sendMessage(chatId, senderId, text) {
  await addDoc(collection(db, "chats", chatId, "messages"), {
    sender: senderId,
    text,
    timestamp: serverTimestamp()
  });
}

/** Listen to chat messages in real-time */
export function listenMessages(chatId, callback) {
  const q = query(collection(db, "chats", chatId, "messages"), orderBy("timestamp"));
  return onSnapshot(q, snapshot => {
    const messages = snapshot.docs.map(doc => doc.data());
    callback(messages);
  });
}
