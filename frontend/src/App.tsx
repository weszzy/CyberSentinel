import { useEffect, useState, useRef } from 'react';
import { DiscordSDK } from "@discord/embedded-app-sdk";
import ThreatMap, { type ThreatData } from './components/ThreatMap';

// Configuration
// In production, the fetch URL is relative to the served domain.
const API_ENDPOINT = "/api/simulation/start";
const DISCORD_CLIENT_ID = import.meta.env.VITE_DISCORD_CLIENT_ID || "1452157246451617928";

const discordSdk = new DiscordSDK(DISCORD_CLIENT_ID);

interface AuthResponse {
  access_token: string;
  user: unknown;
  scopes: string[];
  expires: string;
  application: unknown;
}

function App() {
  // Application State
  const [auth, setAuth] = useState<AuthResponse | null>(null);
  const [status, setStatus] = useState<string>("Initializing Security Protocols...");
  const [channelName, setChannelName] = useState<string>("Unknown Frequency");

  // Visual State
  const [threats, setThreats] = useState<ThreatData[]>([]);
  const [isAttacking, setIsAttacking] = useState(false);

  // React Strict Mode Guard
  const didAuth = useRef(false);

  useEffect(() => {
    const initializeSession = async () => {
      if (didAuth.current) return;
      didAuth.current = true;

      try {
        await discordSdk.ready();
        setStatus("SDK Ready. Negotiating Handshake...");

        // Authorization
        const { code } = await discordSdk.commands.authorize({
          client_id: DISCORD_CLIENT_ID,
          response_type: "code",
          state: "",
          prompt: "none",
          scope: ["identify", "guilds"],
        });

        // Authentication Strategy
        try {
          const response = await discordSdk.commands.authenticate({
            access_token: code,
          });
          setAuth(response as AuthResponse);
          setStatus("System Online (Encrypted Connection).");
        } catch (error) {
          console.warn("Authentication Bridge Failed. Reverting to Simulation Mode.", error);
          // Fallback for demo purposes or environment restrictions
          setAuth({
            access_token: "simulated_token",
            user: {},
            scopes: [],
            expires: "0",
            application: {}
          });
          setStatus("System Online (Simulation Mode).");
          setChannelName("Simulated Environment");
        }

        // Context Retrieval
        if (discordSdk.channelId && status.indexOf("Simulation") === -1) {
          const channel = await discordSdk.commands.getChannel({
            channel_id: discordSdk.channelId,
          });
          if (channel) setChannelName(channel.name || "Unknown Channel");
        }

      } catch (error) {
        console.error("Critical Initialization Failure:", error);
        setStatus("Connection Terminated.");
      }
    };

    initializeSession();
  }, []);

  const triggerSimulation = async () => {
    if (isAttacking) return;
    setIsAttacking(true);
    setStatus("⚠️ SECURITY INCIDENT DETECTED");

    try {
      // Attempt to fetch data from Rust Backend
      const response = await fetch(API_ENDPOINT, { method: "POST" });
      if (!response.ok) throw new Error("API Unreachable");

      const data = await response.json();

      if (data.status === "attack_started") {
        setThreats(data.threats);
        setStatus("⚠️ CRITICAL: MULTIPLE INCURSIONS DETECTED");
      }

    } catch (error) {
      console.warn("Backend unavailable. Generating heuristics locally.", error);

      // Local Fallback Generation
      const localThreats = Array.from({ length: 15 }).map((_, i) => ({
        lat: (Math.random() * 160) - 80,
        lng: (Math.random() * 360) - 180,
        size: 0.3 + Math.random() * 0.5,
        color: i % 2 === 0 ? '#ff0055' : '#ffaa00',
        label: `Anomaly-${Math.floor(Math.random() * 1000)}`
      }));
      setThreats(localThreats);
      setStatus("⚠️ SIMULATION ACTIVE (LOCAL)");
    }

    // Cooldown Timer
    setTimeout(() => {
      setIsAttacking(false);
      setThreats([]);
      setStatus("System Online (Secure).");
    }, 6000);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-cyber-black text-white p-4 font-mono overflow-y-auto relative">
      <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none fixed"></div>

      <div className={`z-10 border transition-all duration-500 ease-in-out ${isAttacking
          ? "border-red-500 shadow-[0_0_50px_rgba(255,0,85,0.3)] bg-red-950/30"
          : "border-cyber-primary shadow-[0_0_30px_rgba(0,255,157,0.15)] bg-cyber-dark/95"
        } p-6 rounded-lg max-w-lg w-full text-center backdrop-blur-sm my-4`}
      >
        <div className="mb-6">
          <h1 className={`text-4xl font-bold tracking-[0.2em] drop-shadow-md transition-colors ${isAttacking ? "text-red-500 animate-pulse" : "text-cyber-primary"
            }`}>
            {isAttacking ? "⚠ ALERT ⚠" : "CYBERSENTINEL"}
          </h1>
          <p className="text-xs mt-2 uppercase tracking-widest text-cyber-primary/60">
            Enterprise Security Module
          </p>
        </div>

        <div className="border border-cyber-dim p-4 rounded mb-6 font-mono text-sm text-left bg-black/50">
          <p className="mb-2">
            <span className="text-gray-500">{">"} SYSTEM_STATUS: </span>
            <span className={isAttacking ? "text-red-500 font-bold" : "text-green-400"}>{status}</span>
          </p>
          <p className="mb-2">
            <span className="text-gray-500">{">"} TARGET_CHANNEL: </span>
            <span className="text-blue-400">{channelName}</span>
          </p>
          {auth && (
            <p><span className="text-gray-500">{">"} SESSION_ID: </span> <span className="text-purple-400">ESTABLISHED</span></p>
          )}
        </div>

        {auth && (
          <div className={`mb-6 border rounded overflow-hidden shadow-lg bg-black transition-colors ${isAttacking ? "border-red-500" : "border-cyber-dim"}`}>
            <ThreatMap data={threats} />
          </div>
        )}

        {auth && (
          <div className="grid grid-cols-2 gap-4">
            <button className="bg-cyber-primary/10 border border-cyber-primary text-cyber-primary hover:bg-cyber-primary hover:text-black transition-all py-3 rounded uppercase text-xs font-bold tracking-wider">
              [ REFRESH DATA ]
            </button>
            <button
              onClick={triggerSimulation}
              disabled={isAttacking}
              className={`border transition-all py-3 rounded uppercase text-xs font-bold tracking-wider ${isAttacking ? "bg-red-500 text-white border-red-500 cursor-not-allowed" : "bg-red-500/10 border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                }`}>
              {isAttacking ? "[ MITIGATING... ]" : "[ SIMULATE ATTACK ]"}
            </button>
          </div>
        )}
      </div>
      <div className="text-[10px] text-gray-600 mt-4">DDEVS BUILDATHON 2025 - v1.0.0</div>
    </div>
  );
}

export default App;