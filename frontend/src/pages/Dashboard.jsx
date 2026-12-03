import { useState } from "react";

import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";
import UploadPanel from "../components/UploadPanel";

const API_BASE_URL = "http://10.42.0.254:8000";

function Dashboard() {
  const [documents, setDocuments] = useState([
    {
      id: 1,
      name: "CV_2025060511005026.pdf",
      type: "pdf",
    },
    {
      id: 2,
      name: "IoT Mid Term 2 Notes.pdf",
      type: "pdf",
    },
    {
      id: 3,
      name: "voicedocs_test_audio.mp3",
      type: "audio",
    },
  ]);

  const [selectedDocument, setSelectedDocument] = useState(null);

  const [showUpload, setShowUpload] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  const [messages, setMessages] = useState([]);

  function handleUpload(file) {
    const extension =
      file.name.split(".").pop()?.toLowerCase();

    let type = "pdf";

    if (["mp3", "wav", "m4a"].includes(extension)) {
      type = "audio";
    }

    if (
      ["mp4", "mov", "avi", "mkv"].includes(extension)
    ) {
      type = "video";
    }

    const newDocument = {
      id: Date.now(),
      name: file.name,
      type,
    };

    setDocuments((previous) => [
      ...previous,
      newDocument,
    ]);
  }

  async function handleSendMessage(question) {
    const userMessage = {
      role: "user",
      content: question,
    };

    setMessages((previous) => [
      ...previous,
      userMessage,
    ]);

    setIsLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question: question,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Backend returned ${response.status}`
        );
      }

      const data = await response.json();

      const assistantMessage = {
        role: "assistant",
        content:
          data.answer ||
          "I couldn't generate an answer.",
        sources: data.sources || [],
      };

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ]);
    } catch (error) {
      console.error("Chat API error:", error);

      const errorMessage = {
        role: "assistant",
        content:
          "Sorry, I couldn't connect to the VoiceDocs AI backend. Please make sure the backend is running.",
        sources: [],
      };

      setMessages((previous) => [
        ...previous,
        errorMessage,
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <Sidebar
        documents={documents}
        selectedDocument={selectedDocument}
        onSelectDocument={setSelectedDocument}
        onUploadClick={() => setShowUpload(true)}
      />

      <ChatWindow
        messages={messages}
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
      />

      {showUpload && (
        <UploadPanel
          onClose={() => setShowUpload(false)}
          onUpload={handleUpload}
        />
      )}
    </div>
  );
}

export default Dashboard;