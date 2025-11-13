import React, { useEffect, useState } from "react";
import { auth } from "../firebase/firebase";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { assignDailyPartner, sendMessage, listenMessages } from "../firebase/firestore";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [pairedUser, setPairedUser] = useState(null);
  const [chatId, setChatId] = useState("");
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);

        // Assign daily partner
        const pairedId = await assignDailyPartner(currentUser.uid);

        if (!pairedId) {
          setPairedUser(null);
          return;
        }

        setChatId([currentUser.uid, pairedId].sort().join("_"));

        // Fetch paired user info
        const pairedSnap = await getDoc(doc(db, "users", pairedId));
        setPairedUser(pairedSnap.data());

        // Listen to chat messages
        listenMessages([currentUser.uid, pairedId].sort().join("_"), setMessages);
      } else {
        navigate("/");
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  const handleSend = async () => {
    if (!newMessage.trim()) return;
    await sendMessage(chatId, user.uid, newMessage);
    setNewMessage("");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-6 font-serif">
      <header className="w-full max-w-4xl flex justify-between items-center py-4 mb-6 border-b border-gray-300">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard #1</h1>
        <div className="flex gap-2">
          <button
            onClick={() => window.location.reload()}
            className="btn-blue"
          >
            Refresh
          </button>
          <button onClick={handleLogout} className="btn-maroon">
            Logout
          </button>
        </div>
      </header>

      <main className="w-full max-w-4xl flex flex-col items-center">
        <p className="text-gray-700 mb-4">
          Welcome, <span className="font-medium">{user?.email}</span>!
        </p>

        {pairedUser ? (
          <div className="w-full bg-white shadow rounded p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">
              Your Daily Chat with {pairedUser.email}
            </h2>

            <div className="mt-4 h-64 overflow-y-auto border border-gray-200 rounded p-4 bg-gray-50 flex flex-col gap-2">
              {messages.length > 0 ? (
                messages.map((msg, idx) => {
                  const senderName =
                    msg.sender === user.uid ? "You" : pairedUser?.email || "Partner";
                  return (
                    <div key={idx} className={msg.sender === user.uid ? "text-right" : "text-left"}>
                      <span className="block text-xs text-gray-500 mb-1">{senderName}</span>
                      <span className="px-2 py-1 rounded bg-gray-200 inline-block">
                        {msg.text}
                      </span>
                    </div>
                  );
                })
              ) : (
                <p className="text-gray-500 italic">No messages yet.</p>
              )}
            </div>

            <div className="mt-4 flex gap-2">
              <input
                type="text"
                placeholder="Type a message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-1 border px-3 py-2 rounded"
              />
              <button onClick={handleSend} className="btn-gold px-4 py-2 font-bold">
                Send
              </button>
            </div>
          </div>
        ) : (
          <p className="text-gray-500 italic">Waiting for other users to join...</p>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default Dashboard;
