import { useState } from "react";
import { ShieldCheck } from "lucide-react";

import { api, setApiKey, clearApiKey, hasApiKey } from "../services/api";

export default function Settings() {
  const [key, setKey] = useState("");
  const [message, setMessage] = useState("");
  const [connected, setConnected] = useState(hasApiKey());
  const [loading, setLoading] = useState(false);

  async function connect(event) {
    event.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      setApiKey(key);

      await api.getEC2();

      setConnected(true);
      setMessage("Backend authentication successful.");
      setKey("");
    } catch (error) {
      clearApiKey();
      setConnected(false);
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  function disconnect() {
    clearApiKey();
    setKey("");
    setConnected(false);
    setMessage("API key cleared.");
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Settings</h1>

      <p className="mt-2 text-slate-400">
        Configure your local backend connection.
      </p>

      <div
        className="mt-6 max-w-xl rounded-xl
        border border-slate-800 bg-[#111827] p-6"
      >
        <div className="flex items-center gap-3">
          <ShieldCheck className="text-blue-400" />
          <h2 className="text-lg font-semibold">API Authentication</h2>
        </div>

        <form onSubmit={connect} className="mt-5">
          <label className="text-sm text-slate-400">Backend API key</label>

          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="Enter your backend API key"
            autoComplete="off"
            required
            className="mt-2 w-full rounded-lg border
              border-slate-700 bg-slate-900 p-3
              outline-none focus:border-blue-500"
          />

          <button
            disabled={loading}
            className="mt-4 rounded-lg bg-blue-600
              px-5 py-3 font-medium hover:bg-blue-500"
          >
            {loading ? "Connecting..." : "Connect"}
          </button>
        </form>

        <p
          className={`mt-4 text-sm ${
            connected ? "text-green-400" : "text-slate-400"
          }`}
        >
          {connected ? "API key configured" : "Not connected"}
        </p>

        {message && <p className="mt-2 text-sm text-slate-300">{message}</p>}

        <button onClick={disconnect} className="mt-4 text-sm text-red-400">
          Clear API key
        </button>

        <p className="mt-5 text-xs text-slate-500">
          Development only. Your key is held temporarily in memory and cleared
          on page refresh.
        </p>
      </div>
    </div>
  );
}
