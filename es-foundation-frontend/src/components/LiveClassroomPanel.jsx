import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import {
  Pen,
  Eraser,
  Trash2,
  Hand,
  Send,
  Radio,
  Play,
  Square,
  Users,
  MessageSquare,
  Lock,
} from "lucide-react";

const WS_BASE_URL = "http://localhost:8081/ws-live";

const SWATCH_COLORS = ["#38bdf8", "#f8fafc", "#34d399", "#f472b6", "#fbbf24"];

function parseJwtPayload(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function resolveUserInfo(currentUser) {
  let storedUser = null;
  for (const key of ["currentUser", "user", "authUser", "es_user"]) {
    try {
      const raw = localStorage.getItem(key) || sessionStorage.getItem(key);
      if (raw && raw.startsWith("{")) {
        storedUser = JSON.parse(raw);
        break;
      }
    } catch {
      // ignore storage parse error
    }
  }

  const token =
    currentUser?.token ||
    localStorage.getItem("token") ||
    localStorage.getItem("jwt") ||
    localStorage.getItem("accessToken") ||
    sessionStorage.getItem("token") ||
    "";
  const jwtData = parseJwtPayload(token);

  const src = currentUser || storedUser || {};
  const rawRoleCandidate =
    src.role ||
    (Array.isArray(src.roles) ? src.roles[0] : null) ||
    (Array.isArray(src.authorities) ? src.authorities[0] : null) ||
    jwtData?.role ||
    (Array.isArray(jwtData?.roles) ? jwtData.roles[0] : null) ||
    "STUDENT";

  const normalizedRole = String(rawRoleCandidate)
    .replace(/^ROLE_/i, "")
    .trim()
    .toUpperCase();

  const userName =
    src.name ||
    src.fullName ||
    src.username ||
    src.email ||
    jwtData?.name ||
    jwtData?.sub ||
    (normalizedRole === "ADMIN" ? "Admin" : "User");

  const userKey = src.email || src.id || jwtData?.sub || userName;

  return {
    userName: String(userName),
    userKey: String(userKey),
    rawRole: normalizedRole || "STUDENT",
    isTeacher: normalizedRole === "TEACHER" || normalizedRole === "ADMIN",
  };
}

function formatDuration(totalSec) {
  const safe = Math.max(0, totalSec);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function LiveClassroomPanel({
  currentUser,
  enrolledIds = [],
  batches = [],
}) {
  const { userName, userKey, rawRole, isTeacher } = resolveUserInfo(currentUser);

  const enrolledKey = useMemo(
    () => (Array.isArray(enrolledIds) ? enrolledIds.map(String).sort().join(",") : ""),
    [enrolledIds]
  );

  const batchesKey = useMemo(
    () =>
      Array.isArray(batches)
        ? batches.map((b) => String(b.courseId ?? b.id)).join(",")
        : "",
    [batches]
  );

  const availableBatches = useMemo(() => {
    if (!Array.isArray(batches) || batches.length === 0) return [];
    if (isTeacher) return batches;
    if (Array.isArray(enrolledIds) && enrolledIds.length > 0) {
      const enrolledSet = new Set(enrolledIds.map(String));
      return batches.filter((b) => enrolledSet.has(String(b.courseId ?? b.id)));
    }
    return [];
  }, [batches, enrolledIds, isTeacher, enrolledKey, batchesKey]);

  const defaultRoomId = useMemo(() => {
    if (availableBatches.length > 0) {
      const firstId = availableBatches[0].courseId ?? availableBatches[0].id;
      return `es-live-batch-${firstId}`;
    }
    return "es-live-batch-1";
  }, [availableBatches]);

  const [roomId, setRoomId] = useState(defaultRoomId);
  const [connected, setConnected] = useState(false);
  const [classLive, setClassLive] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [classEndedNotice, setClassEndedNotice] = useState("");
  const [statusError, setStatusError] = useState("");

  // Blackboard controls
  const [tool, setTool] = useState("pen"); // "pen" | "eraser"
  const [color, setColor] = useState("#38bdf8");
  const [lineWidth, setLineWidth] = useState(3);

  // Ephemeral in-memory state (no recording)
  const [chats, setChats] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [raisedHands, setRaisedHands] = useState([]);
  const [handRaisedByMe, setHandRaisedByMe] = useState(false);

  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef(null);
  const clientRef = useRef(null);
  const roomIdRef = useRef(roomId);
  roomIdRef.current = roomId;

  useEffect(() => {
    setRoomId((prev) => {
      if (!prev) return defaultRoomId;
      const isValidOption = availableBatches.some(
        (b) => `es-live-batch-${b.courseId ?? b.id}` === prev
      );
      if (availableBatches.length > 0 && !isValidOption) {
        return defaultRoomId;
      }
      return prev;
    });
  }, [defaultRoomId, availableBatches]);

  useEffect(() => {
    if (!connected || !classLive) return;
    const timer = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [connected, classLive]);

  const activeBatchLabel = useMemo(() => {
    const match = batches.find((b) => `es-live-batch-${b.courseId ?? b.id}` === roomId);
    if (match) {
      return `${match.title} · ${match.examCategory || "Live"}`;
    }
    return roomId;
  }, [batches, roomId]);

  const isStudentLocked =
    !isTeacher &&
    Array.isArray(batches) &&
    batches.length > 0 &&
    availableBatches.length === 0;

  const drawSegmentOnCanvas = useCallback((stroke) => {
    const canvas = canvasRef.current;
    if (!canvas || !stroke) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (stroke.tool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = stroke.lineWidth || 16;
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = stroke.color || "#38bdf8";
      ctx.lineWidth = stroke.lineWidth || 3;
    }

    ctx.beginPath();
    ctx.moveTo(stroke.x0, stroke.y0);
    ctx.lineTo(stroke.x1, stroke.y1);
    ctx.stroke();
    ctx.restore();
  }, []);

  const clearCanvasLocal = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  const handleIncomingEvent = useCallback(
    (event) => {
      if (!event || !event.type) return;

      if (event.type === "SNAPSHOT") {
        clearCanvasLocal();
        if (Array.isArray(event.strokes)) {
          event.strokes.forEach(drawSegmentOnCanvas);
        }
        setChats(Array.isArray(event.chats) ? event.chats : []);
        const hands = Array.isArray(event.raisedHands) ? event.raisedHands : [];
        setRaisedHands(hands);
        setHandRaisedByMe(
          hands.some((h) => String(h.userKey).toLowerCase() === String(userKey).toLowerCase())
        );
        setClassLive(event.active !== false);
        setClassEndedNotice("");
        return;
      }

      if (event.type === "DRAW") {
        setClassLive(true);
        if (event.sender !== userName) {
          drawSegmentOnCanvas(event);
        }
        return;
      }

      if (event.type === "CLEAR") {
        clearCanvasLocal();
        return;
      }

      if (event.type === "CHAT") {
        setChats((prev) => [...prev, event]);
        return;
      }

      if (event.type === "HAND_QUEUE") {
        const hands = Array.isArray(event.raisedHands) ? event.raisedHands : [];
        setRaisedHands(hands);
        setHandRaisedByMe(
          hands.some((h) => String(h.userKey).toLowerCase() === String(userKey).toLowerCase())
        );
        return;
      }

      if (event.type === "CLASS_ENDED") {
        clearCanvasLocal();
        setChats([]);
        setRaisedHands([]);
        setHandRaisedByMe(false);
        setClassLive(false);
        setElapsedSec(0);
        setClassEndedNotice(
          `Live class ended by ${event.endedBy || "Admin"}. No recording was saved.`
        );
        return;
      }

      if (event.type === "ERROR") {
        setStatusError(event.message || "Action not permitted");
      }
    },
    [clearCanvasLocal, drawSegmentOnCanvas, userKey, userName]
  );

  const publishEvent = useCallback((destinationSuffix, bodyObj) => {
    const client = clientRef.current;
    if (!client || !client.connected) return;
    const cleanRoom = (roomIdRef.current || "es-live-batch-1").trim();
    client.publish({
      destination: `/app/live/${cleanRoom}/${destinationSuffix}`,
      body: JSON.stringify(bodyObj),
    });
  }, []);

  const connectToRoom = useCallback(
    (targetRoom) => {
      if (isStudentLocked) return;
      const cleanRoom = (targetRoom || roomIdRef.current || "es-live-batch-1").trim();
      setStatusError("");
      setClassEndedNotice("");

      if (clientRef.current) {
        clientRef.current.deactivate();
        clientRef.current = null;
      }

      const stompClient = new Client({
        webSocketFactory: () => new SockJS(WS_BASE_URL),
        reconnectDelay: 3000,
        onConnect: () => {
          setConnected(true);
          setClassLive(true);
          stompClient.subscribe(`/topic/live/${cleanRoom}`, (message) => {
            try {
              const parsed = JSON.parse(message.body);
              handleIncomingEvent(parsed);
            } catch (e) {
              console.error("Live event parse error:", e);
            }
          });

          stompClient.publish({
            destination: `/app/live/${cleanRoom}/join`,
            body: JSON.stringify({ sender: userName, role: rawRole }),
          });
        },
        onDisconnect: () => {
          setConnected(false);
        },
        onStompError: () => {
          setStatusError("Cannot connect to WebSocket on http://localhost:8081/ws-live");
        },
      });

      stompClient.activate();
      clientRef.current = stompClient;
    },
    [handleIncomingEvent, isStudentLocked, rawRole, userName]
  );

  useEffect(() => {
    if (isStudentLocked) return;
    connectToRoom(roomId);
    return () => {
      if (clientRef.current) {
        clientRef.current.deactivate();
        clientRef.current = null;
      }
    };
  }, [roomId, isStudentLocked, connectToRoom]);

  const handleStartClass = () => {
    setClassLive(true);
    setElapsedSec(0);
    setClassEndedNotice("");
    connectToRoom(roomId);
  };

  const handleEndClass = () => {
    if (!isTeacher) return;
    publishEvent("end", { sender: userName, role: rawRole });
    clearCanvasLocal();
    setChats([]);
    setRaisedHands([]);
    setHandRaisedByMe(false);
    setClassLive(false);
    setElapsedSec(0);
    setClassEndedNotice(`Live class ended by ${userName}. No recording was saved.`);
  };

  const getCanvasCoordinates = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches && e.touches[0] ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches && e.touches[0] ? e.touches[0].clientY : e.clientY;
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e) => {
    if (!isTeacher || !classLive) return;
    drawingRef.current = true;
    lastPointRef.current = getCanvasCoordinates(e);
  };

  const handlePointerMove = (e) => {
    if (!isTeacher || !classLive || !drawingRef.current || !lastPointRef.current) return;
    const currentPoint = getCanvasCoordinates(e);
    const stroke = {
      sender: userName,
      role: rawRole,
      tool,
      color,
      lineWidth,
      x0: lastPointRef.current.x,
      y0: lastPointRef.current.y,
      x1: currentPoint.x,
      y1: currentPoint.y,
    };
    lastPointRef.current = currentPoint;
    drawSegmentOnCanvas(stroke);
    if (connected) {
      publishEvent("draw", stroke);
    }
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleClearBoard = () => {
    if (!isTeacher) return;
    publishEvent("clear", { sender: userName, role: rawRole });
    clearCanvasLocal();
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text || !connected) return;
    publishEvent("chat", {
      sender: userName,
      role: rawRole,
      text,
    });
    setChatInput("");
  };

  const handleToggleHand = () => {
    if (!connected) return;
    publishEvent("hand", {
      userKey,
      sender: userName,
      role: rawRole,
      action: handRaisedByMe ? "LOWER" : "RAISE",
    });
  };

  const handleRemoveHand = (targetUserKey, targetSender) => {
    if (!isTeacher || !connected) return;
    publishEvent("hand", {
      userKey: targetUserKey,
      sender: targetSender,
      role: rawRole,
      action: "LOWER",
    });
  };

  if (isStudentLocked) {
    return (
      <div className="bg-[#0B1221] text-slate-100 p-8 sm:p-10 rounded-2xl border border-sky-400/20 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-sky-400/10 border border-sky-400/25 flex items-center justify-center mx-auto text-sky-300">
          <Lock className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Live Classroom Locked</h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-md mx-auto">
            Enroll in an active batch first to join live blackboard sessions, raise your hand, and participate in class chat.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#070C17] text-slate-100 rounded-2xl border border-sky-400/20 p-3.5 sm:p-5 space-y-4 shadow-2xl">
      {/* Top Classroom Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#0B1221] border border-sky-400/15">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-sky-400" />
            <span className="text-sm sm:text-base font-bold text-white tracking-tight">
              E.S. live classroom
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
              connected && classLive
                ? "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                : "bg-slate-800 text-slate-400 border border-slate-700"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                connected && classLive ? "bg-rose-400 animate-pulse" : "bg-slate-500"
              }`}
            />
            {connected && classLive ? `Live · ${formatDuration(elapsedSec)}` : "Offline"}
          </span>

          <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-sky-400/10 text-sky-200 border border-sky-400/20">
            {activeBatchLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
          {availableBatches.length > 0 ? (
            <select
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              aria-label="Select Live Batch Room"
              className="es-input bg-[#070C17] text-xs py-1.5 px-3 w-full sm:w-auto"
            >
              {availableBatches.map((b) => {
                const cid = b.courseId ?? b.id;
                const val = `es-live-batch-${cid}`;
                return (
                  <option key={cid} value={val}>
                    {b.title} ({b.examCategory})
                  </option>
                );
              })}
            </select>
          ) : (
            <input
              type="text"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              placeholder="Room ID"
              className="es-input bg-[#070C17] text-xs py-1.5 px-3 w-full sm:w-44"
            />
          )}

          {isTeacher ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleStartClass}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-extrabold transition cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Start class</span>
              </button>
              <button
                type="button"
                onClick={handleEndClass}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/35 text-xs font-bold transition cursor-pointer"
              >
                <Square className="w-3.5 h-3.5" />
                <span>End class</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleToggleHand}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                handRaisedByMe
                  ? "bg-amber-400 text-slate-950"
                  : "bg-sky-400/15 hover:bg-sky-400/25 text-sky-200 border border-sky-400/30"
              }`}
            >
              <Hand className="w-3.5 h-3.5" />
              <span>{handRaisedByMe ? "Lower hand" : "Raise hand"}</span>
            </button>
          )}
        </div>
      </div>

      {classEndedNotice && (
        <div className="px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-amber-200 text-xs">
          {classEndedNotice}
        </div>
      )}

      {statusError && (
        <div className="px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
          {statusError}
        </div>
      )}

      {/* Main Responsive Workspace: Blackboard + Side Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Blackboard Panel */}
        <div className="lg:col-span-8 rounded-2xl bg-[#0B1221] border border-sky-400/15 p-3 sm:p-4 space-y-3">
          {isTeacher ? (
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-sky-400/10 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTool("pen")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold border transition cursor-pointer ${
                    tool === "pen"
                      ? "bg-sky-400/20 border-sky-400 text-sky-200"
                      : "bg-[#070C17] border-sky-400/15 text-slate-400 hover:text-white"
                  }`}
                >
                  <Pen className="w-3.5 h-3.5" />
                  <span>Pen</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTool("eraser")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold border transition cursor-pointer ${
                    tool === "eraser"
                      ? "bg-sky-400/20 border-sky-400 text-sky-200"
                      : "bg-[#070C17] border-sky-400/15 text-slate-400 hover:text-white"
                  }`}
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>Eraser</span>
                </button>

                <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#070C17] border border-sky-400/15">
                  {SWATCH_COLORS.map((swatch) => (
                    <button
                      key={swatch}
                      type="button"
                      disabled={tool === "eraser"}
                      onClick={() => {
                        setTool("pen");
                        setColor(swatch);
                      }}
                      aria-label={`Color ${swatch}`}
                      className={`w-4 h-4 rounded-full transition cursor-pointer disabled:opacity-40 ${
                        color === swatch && tool === "pen"
                          ? "ring-2 ring-white scale-110"
                          : "opacity-80 hover:opacity-100"
                      }`}
                      style={{ backgroundColor: swatch }}
                    />
                  ))}
                  <input
                    type="color"
                    value={color}
                    disabled={tool === "eraser"}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-5 h-5 rounded bg-transparent border-0 cursor-pointer disabled:opacity-40"
                  />
                </div>

                <label className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#070C17] border border-sky-400/15 text-slate-300">
                  <span>Stroke</span>
                  <input
                    type="range"
                    min="1"
                    max="20"
                    value={lineWidth}
                    onChange={(e) => setLineWidth(Number(e.target.value))}
                    className="w-20 accent-sky-400 cursor-pointer"
                  />
                </label>
              </div>

              <button
                type="button"
                onClick={handleClearBoard}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/25 font-semibold transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between text-[11px] sm:text-xs text-slate-400 pb-1">
              <span>Live Blackboard · {userName} ({rawRole})</span>
              <span className="text-sky-300/80">No recording</span>
            </div>
          )}

          <div className="relative rounded-xl overflow-hidden border border-sky-400/20 bg-[#050811]">
            <canvas
              ref={canvasRef}
              width={900}
              height={480}
              onMouseDown={handlePointerDown}
              onMouseMove={handlePointerMove}
              onMouseUp={handlePointerUp}
              onMouseLeave={handlePointerUp}
              onTouchStart={handlePointerDown}
              onTouchMove={handlePointerMove}
              onTouchEnd={handlePointerUp}
              className={`w-full h-[270px] sm:h-[380px] lg:h-[430px] block touch-none ${
                isTeacher
                  ? tool === "eraser"
                    ? "cursor-cell"
                    : "cursor-crosshair"
                  : "cursor-default"
              }`}
            />
          </div>
        </div>

        {/* Right Column: Raised Hands + Class Chat */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Raised Hands Card */}
          <div className="rounded-2xl bg-[#0B1221] border border-sky-400/15 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-white">
                <Users className="w-4 h-4 text-sky-400" />
                <span>Raised hands</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-400/15 text-sky-200">
                {raisedHands.length}
              </span>
            </div>

            {raisedHands.length === 0 ? (
              <p className="text-xs text-slate-400 py-1">No raised hands right now.</p>
            ) : (
              <ul className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {raisedHands.map((h, idx) => (
                  <li
                    key={`${h.userKey}-${idx}`}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#070C17] border border-amber-400/25 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-sky-400/15 text-sky-200 font-bold flex items-center justify-center shrink-0">
                        {String(h.sender || "U").charAt(0).toUpperCase()}
                      </span>
                      <span className="font-semibold text-white truncate">{h.sender}</span>
                    </div>

                    {isTeacher && (
                      <button
                        type="button"
                        onClick={() => handleRemoveHand(h.userKey, h.sender)}
                        className="px-2.5 py-1 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 text-amber-200 border border-amber-400/30 text-[11px] font-bold transition cursor-pointer shrink-0"
                      >
                        Lower
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Class Chat Card */}
          <div className="rounded-2xl bg-[#0B1221] border border-sky-400/15 p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-white">
                <MessageSquare className="w-4 h-4 text-sky-400" />
                <span>Class chat</span>
              </div>
              <span className="text-[10px] uppercase tracking-wider text-slate-400">Live</span>
            </div>

            <div className="h-56 sm:h-64 overflow-y-auto rounded-xl bg-[#070C17] border border-sky-400/10 p-3 space-y-2.5 text-xs">
              {chats.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-500 text-center px-2">
                  No messages yet. Ask a doubt or say hi below.
                </div>
              ) : (
                chats.map((c, idx) => {
                  const isStaff = c.role === "TEACHER" || c.role === "ADMIN";
                  return (
                    <div
                      key={idx}
                      className={`rounded-xl p-2.5 border ${
                        isStaff
                          ? "bg-sky-400/10 border-sky-400/25"
                          : "bg-[#0B1221] border-sky-400/10"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        <span
                          className={`font-bold ${
                            isStaff ? "text-sky-300" : "text-white"
                          }`}
                        >
                          {c.sender}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                          {c.role}
                        </span>
                      </div>
                      <p className="text-slate-200 leading-relaxed break-words">{c.text}</p>
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={handleSendChat} className="flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type message"
                className="es-input bg-[#070C17] text-xs flex-1"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="p-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold transition cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}