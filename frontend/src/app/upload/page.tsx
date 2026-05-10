"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function UploadPage() {
    const router = useRouter();
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [response, setResponse] = useState<any>(null);

    const handleUpload = async () => {
        if (!file) return;

        setLoading(true);
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/meeting/upload`, {
            method: "POST",
            body: formData,
        });

        const data = (await res.json()) as Record<string, any>;
        setResponse(data);
        if (data.success && data.key) {
            // Poll the backend until the queue has processed the transcript
            const pollInterval = setInterval(async () => {
                try {
                    const checkRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/transcripts`, { cache: "no-store" });
                    if (checkRes.ok) {
                        const list = await checkRes.json() as any[];
                        const found = list.find(t => t.r2_key === data.key);
                        if (found) {
                            clearInterval(pollInterval);
                            router.push(`/meeting/${found.id}`);
                        }
                    }
                } catch (e) {
                    console.error("Polling error", e);
                }
            }, 3000);
        } else {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-[#0a0a0a] text-white">
            <h1 className="text-3xl font-bold">Upload Meeting Recording</h1>

            <input
                type="file"
                accept="audio/*,video/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-gray-800 file:text-white hover:file:bg-gray-700 cursor-pointer"
            />

            <button
                onClick={handleUpload}
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
                {loading ? "Processing..." : "Upload"}
            </button>

            {response && (
                <div className="w-full max-w-2xl bg-gray-900 border border-gray-800 rounded p-4 mt-4 overflow-auto">
                    <pre className="text-sm text-green-400">
                        {JSON.stringify(response, null, 2)}
                    </pre>
                </div>
            )}
        </div>
    );
}
