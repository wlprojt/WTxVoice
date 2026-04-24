"use client";

import { useEffect, useState } from "react";
import { Upload, Play, Pause, Sparkles, Volume2 } from "lucide-react";

export default function HomePage() {
  const API = process.env.NEXT_PUBLIC_API_URL;

  const [text, setText] = useState(
    "Turn your text into a natural voice. Paste your script here and generate audio."
  );
  const [voices, setVoices] = useState<string[]>([]);
  const [voice, setVoice] = useState("af_heart");
  const [tone, setTone] = useState("Professional");
  const [mode, setMode] = useState("Standard");
  const [speed, setSpeed] = useState(1);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!API) {
      setError("API URL not found");
      return;
    }

    fetch(`${API}/api/voices`)
      .then((res) => res.json())
      .then((data) => {
        setVoices(data.voices || []);
        if (data.voices?.length) setVoice(data.voices[0]);
      })
      .catch(() => setError("Failed to load voices"));
  }, [API]);

  const generateSpeech = async () => {
    if (!API) return setError("API URL not found");
    if (!text.trim()) return setError("Please enter text");

    try {
      setLoading(true);
      setError("");

      if (audioUrl) URL.revokeObjectURL(audioUrl);

      const res = await fetch(`${API}/api/text-to-speech`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, voice, speed, tone, mode, format: "wav" }),
      });

      if (!res.ok) throw new Error("TTS failed");

      const blob = await res.blob();
      setAudioUrl(URL.createObjectURL(blob));
    } catch {
      setError("Error generating speech");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f7f3ec] text-[#1f2a1f]">

      <section className="max-w-6xl mx-auto px-4 py-10">
        <div className="text-center mb-8">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
            AI Text to Voice
          </h1>
          <p className="mt-4 text-xl text-black/60">
            Turn your text into a natural voice
          </p>
        </div>

        <div className="bg-white rounded-[32px] shadow-xl border border-black/10 overflow-hidden">
          

          <div className="grid lg:grid-cols-2 gap-0">
            <div className="p-6 border-r border-black/10">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={13}
                className="w-full resize-none outline-none text-lg leading-relaxed"
                placeholder="Enter your text here..."
              />

              
            </div>

            <div className="p-6 bg-[#fbfaf7]">
              <div className="flex items-center gap-2 mb-5">
                <Volume2 className="text-[#00a82d]" />
                <h2 className="text-xl font-bold">Customize voice</h2>
              </div>

              <label className="text-sm font-medium">Voice</label>
              <select
                value={voice}
                onChange={(e) => setVoice(e.target.value)}
                className="mt-2 w-full p-4 rounded-2xl bg-white border border-black/10 outline-none"
              >
                {voices.length === 0 ? (
                  <option>No voices found</option>
                ) : (
                  voices.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))
                )}
              </select>

            

              <div className="mt-5">
                <p className="text-sm font-medium mb-2">Speed: {speed}x</p>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <button
                onClick={generateSpeech}
                disabled={loading}
                className="mt-6 w-full bg-[#00a82d] hover:bg-[#008f26] disabled:bg-gray-400 text-white rounded-2xl p-4 font-bold flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Pause size={20} /> Generating...
                  </>
                ) : (
                  <>
                    <Play size={20} /> Generate audio
                  </>
                )}
              </button>

              

              {error && <p className="text-red-500 mt-4 text-sm">{error}</p>}

              {audioUrl && (
                <div className="mt-6 bg-white rounded-2xl p-4 border border-black/10">
                  <audio controls src={audioUrl} className="w-full" />

                  <a
                    href={audioUrl}
                    download="speech.wav"
                    className="block mt-4 text-center bg-black text-white rounded-xl p-3 font-semibold"
                  >
                    Download WAV
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        
      </section>
    </main>
  );
}