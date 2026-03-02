"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Meeting = {
    id: string;
    created_at: string;
    summary?: string;
};

function extractTitle(summary?: string): string {
    if (!summary) return "Untitled Meeting";

    try {
        const cleaned = summary
            .replace(/```json/g, "")
            .replace(/```/g, "")
            .trim();

        const parsed = JSON.parse(cleaned);

        if (!parsed.summary) return "Processed Meeting";

        const firstSentence = parsed.summary.split(".")[0];

        return firstSentence.length > 70
            ? firstSentence.slice(0, 70) + "..."
            : firstSentence;
    } catch {
        return "Processed Meeting";
    }
}

export default function Dashboard() {
    const [meetings, setMeetings] = useState<Meeting[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const fetchMeetings = async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/transcripts`,
                    { cache: "no-store" }
                );

                if (!res.ok) throw new Error("Failed to fetch");

                const data = (await res.json()) as Meeting[];

                const sorted = data.sort(
                    (a, b) =>
                        new Date(b.created_at).getTime() -
                        new Date(a.created_at).getTime()
                );

                setMeetings(sorted);
            } catch (err) {
                console.error("Dashboard fetch error:", err);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        fetchMeetings();
    }, []);

    if (loading)
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] text-white">
                <p className="text-gray-400 animate-pulse">
                    Loading meetings...
                </p>
            </div>
        );

    if (error)
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] text-red-500">
                Failed to load meetings.
            </div>
        );

    return (
        <div className="min-h-screen p-10 bg-[#0a0a0a] text-white">
            <h1 className="text-3xl font-bold mb-8">Meeting History</h1>

            {meetings.length === 0 && (
                <p className="text-gray-400">
                    No meetings processed yet.
                </p>
            )}

            <div className="space-y-4">
                {meetings.map((m) => (
                    <Link
                        key={m.id}
                        href={`/meeting/${m.id}`}
                        className="block p-6 rounded-xl border border-gray-800 bg-gray-900 hover:border-cyan-500 hover:bg-gray-800 transition-all duration-200"
                    >
                        <p className="font-semibold text-lg text-white truncate">
                            {extractTitle(m.summary)}
                        </p>

                        <p className="text-sm text-gray-400 mt-2">
                            {new Date(m.created_at).toLocaleString("en-US", {
                                dateStyle: "medium",
                                timeStyle: "short",
                            })}
                        </p>
                    </Link>
                ))}
            </div>
        </div>
    );
}