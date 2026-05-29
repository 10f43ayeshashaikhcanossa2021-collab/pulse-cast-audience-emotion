import { useEffect, useRef, useState, useCallback } from "react";
import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:3001";

export function useSocket() {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [analysisResults, setAnalysisResults] = useState([]);
  const [report, setReport] = useState(null);
  const [distressAlerts, setDistressAlerts] = useState([]);

  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ["websocket"] });
    socketRef.current = socket;

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));
    socket.on("stats:update", (data) => setStats(data));
    socket.on("analysis:result", (result) => {
      setAnalysisResults(prev => [...prev, { ...result, receivedAt: Date.now() }].slice(-200));
    });
    socket.on("alert:triggered", (alert) => {
      setAlerts(prev => [alert, ...prev].slice(0, 20));
    });
    socket.on("alert:distress", (alert) => {
      setDistressAlerts(prev => [alert, ...prev].slice(0, 10));
    });
    socket.on("report:ready", (data) => setReport(data));

    return () => socket.disconnect();
  }, []);

  const sendMessage = useCallback((msg) => {
    socketRef.current?.emit("message:incoming", msg);
  }, []);

  const resolveAlert = useCallback((alertId) => {
    socketRef.current?.emit("alert:resolve", { alertId });
    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, resolved: true } : a));
  }, []);

  const endSession = useCallback(() => {
    socketRef.current?.emit("session:end");
  }, []);

  return { connected, stats, alerts, analysisResults, report, distressAlerts, sendMessage, resolveAlert, endSession };
}