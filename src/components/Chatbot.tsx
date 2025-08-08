import React, { useState, useEffect } from "react";
import "./Chatbot.css";
import userAvatar from "../assets/avatars/circulo-de-usuario.png";
import botAvatar from "../assets/avatars/LOGO APPS.png";
import sendIcon from "../assets/avatars/avion-de-papel.png";
import micIcon from "../assets/avatars/microfono-circular.png";
import stopIcon from "../assets/avatars/circulo-de-parada.png";
import attachIcon from "../assets/avatars/anadir-imagen.png";

const Chatbot: React.FC = () => {
  const [messages, setMessages] = useState<
    { text?: string; sender: string; file?: string; type?: string }[]
  >([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [previewFile, setPreviewFile] = useState<string | null>(null);
  const [previewType, setPreviewType] = useState<string | undefined>(undefined);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(
    null
  );

  useEffect(() => {
    const storedMessages = localStorage.getItem("chatbotMessages");
    if (storedMessages) setMessages(JSON.parse(storedMessages));
  }, []);

  useEffect(() => {
    localStorage.setItem("chatbotMessages", JSON.stringify(messages));
  }, [messages]);

  const handleSend = () => {
    if ((!input.trim() && !previewFile) || isSending) return;
    setIsSending(true);

    const newMessage = previewFile
      ? { sender: "user", file: previewFile, type: previewType, text: input }
      : { text: input, sender: "user" };

    setMessages((prev) => [...prev, newMessage]);
    setInput("");
    setPreviewFile(null);
    setPreviewType(undefined);

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { text: "Hola! ¿Cómo puedo ayudarte?", sender: "bot" },
      ]);
      setIsSending(false);
    }, 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const file = e.target.files[0];
    const fileType = file.type.startsWith("image")
      ? "image"
      : file.type.startsWith("audio")
      ? "audio"
      : undefined;
    const fileURL = URL.createObjectURL(file);

    setPreviewFile(fileURL);
    setPreviewType(fileType);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      let chunks: Blob[] = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(chunks, { type: "audio/wav" });
        const audioURL = URL.createObjectURL(audioBlob);
        setMessages((prev) => [
          ...prev,
          { sender: "user", file: audioURL, type: "audio" },
        ]);

        setIsRecording(false);
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (error) {
      console.error("Error al iniciar la grabación:", error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="chatbot-container">
      <div className="chatbot-header">
        <img src={botAvatar} alt="Logo Pria" className="chatbot-header-logo" />
        <span className="chatbot-header-title">Pria</span>
      </div>
      <div className="chatbot-messages">
        {messages.map((msg, index) => (
          <div key={index} className={`chatbot-message ${msg.sender}`}>
            {msg.sender === "bot" && (
              <img src={botAvatar} alt="Bot" className="chatbot-avatar" />
            )}
            {msg.text && <span>{msg.text}</span>}
            {msg.file && msg.type === "image" && (
              <img src={msg.file} alt="Enviado" className="chatbot-media" />
            )}
            {msg.file && msg.type === "audio" && (
              <audio controls src={msg.file}></audio>
            )}
            {msg.sender === "user" && (
              <img src={userAvatar} alt="User" className="chatbot-avatar" />
            )}
          </div>
        ))}
      </div>
      <div className="chatbot-input-container">
        <div className="chatbot-input-with-preview">
          {previewFile && previewType === "image" && (
            <div className="chatbot-preview-wrapper">
              <img
                src={previewFile}
                alt="Vista previa"
                className="chatbot-preview"
              />
              <button
                className="chatbot-preview-remove"
                onClick={() => setPreviewFile(null)}
              >
                ×
              </button>
            </div>
          )}
        </div>

        <div className="chatbot-left-icons">
          <label className="chatbot-file-label">
            <input
              type="file"
              accept="image/*,audio/*"
              onChange={handleFileUpload}
              className="chatbot-file-input"
              hidden
            />
            <img src={attachIcon} alt="Adjuntar" className="attach-icon" />
          </label>
          <button
            onClick={isRecording ? stopRecording : startRecording}
            className={`chatbot-button ${isRecording ? "recording" : ""}`}
          >
            <img
              src={isRecording ? stopIcon : micIcon}
              alt="Grabar"
              className="mic-icon"
            />
          </button>
        </div>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Escribe un mensaje..."
          className="chatbot-input"
        />

        <button
          onClick={handleSend}
          className="chatbot-button"
          disabled={isSending}
        >
          <img src={sendIcon} alt="Enviar" className="send-icon" />
        </button>
      </div>
    </div>
  );
};

export default Chatbot;
