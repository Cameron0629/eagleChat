
/**
 * Cloud Functions for Eagle Chat
 * Daily pairing of users
 */
const functions = require("firebase-functions");
const admin = require("firebase-admin");
admin.initializeApp();

const db = admin.firestore();

// Helper function to shuffle array
function shuffle(array) {
  let currentIndex = array.length; let randomIndex;
  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex], array[currentIndex],
    ];
  }
  return array;
}

// Scheduled function: runs every day at midnight ET
exports.dailyPairing = functions.pubsub
  .schedule("0 0 * * *")
  .timeZone("America/New_York")
  .onRun(async () => {
    console.log("Running daily pairing...");

    const today = new Date();
    today.setHours(0, 0, 0, 0); // midnight today

    const usersSnapshot = await db.collection("users").get();
    const usersToPair = [];

    usersSnapshot.forEach((doc) => {
      const data = doc.data();
      const lastPaired = data.lastPaired ? data.lastPaired.toDate() : null;

      if (!lastPaired || lastPaired < today) {
        usersToPair.push({ id: doc.id, ...data });
      }
    });

    if (usersToPair.length < 2) {
      console.log("Not enough users to pair.");
      return null;
    }

    const shuffled = shuffle(usersToPair);

    for (let i = 0; i < shuffled.length; i += 2) {
      const userA = shuffled[i];
      const userB = shuffled[i + 1];

      const now = admin.firestore.Timestamp.now();

      if (!userB) {
        // Odd user out
        await db.collection("users").doc(userA.id).update({
          pairedUserId: null,
          lastPaired: now,
        });
        console.log(`${userA.id} has no pair today.`);
        continue;
      }

      await db.collection("users").doc(userA.id).update({
        pairedUserId: userB.id,
        lastPaired: now,
      });
      await db.collection("users").doc(userB.id).update({
        pairedUserId: userA.id,
        lastPaired: now,
      });

      console.log(`Paired ${userA.id} with ${userB.id}`);
    }

    return null;
  });