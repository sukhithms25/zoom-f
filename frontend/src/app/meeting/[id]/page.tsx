"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function MeetingPage() {
    const params = useParams();
    const id = typeof params.id === "string" ? params.id : null;

    const [meeting, setMeeting] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (!id) return;

        const fetchMeeting = async () => {
            try {
                setLoading(true);

                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/transcript/${id}`
                );

                if (!res.ok) {
                    throw new Error("Failed to fetch meeting");
                }

                const data = await res.json();

                if (!data) {
                    throw new Error("Empty response");
                }

                setMeeting(data);
                setError(false);
            } catch (err) {
                console.error("Fetch error:", err);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        fetchMeeting();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] text-gray-400">
                Loading meeting...
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] text-red-500">
                Failed to load meeting data.
            </div>
        );
    }

    let parsed = null;

    if (meeting?.summary) {
        try {
            const cleaned = meeting.summary
                .replace(/```json/g, "")
                .replace(/```/g, "")
                .trim();

            parsed = JSON.parse(cleaned);
        } catch (err) {
            console.error("Invalid JSON summary:", err);
            parsed = null;
        }
    }

    return (
        <div className="min-h-screen p-10 space-y-10 bg-[#0a0a0a] text-white">
            <h1 className="text-3xl font-bold">Meeting Details</h1>

            {parsed && (
                <>
                    {/* Summary */}
                    <div>
                        <h2 className="text-xl font-semibold mb-3">Summary</h2>
                        <div className="bg-gray-900 border border-gray-800 p-5 rounded-lg text-gray-300 leading-relaxed">
                            {parsed.summary}
                        </div>
                    </div>

                    {/* Key Points */}
                    {parsed.key_points?.length > 0 && (
                        <div>
                            <h2 className="text-xl font-semibold mb-3">Key Points</h2>
                            <ul className="list-disc pl-6 space-y-2 text-gray-300 bg-gray-900 border border-gray-800 p-5 rounded-lg">
                                {parsed.key_points.map((point: string, i: number) => (
                                    <li key={i}>{point}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </>
            )}

            {/* Raw Transcript */}
            <div>
                <h2 className="text-xl font-semibold mb-3">Raw Transcript</h2>
                <div className="bg-gray-900 border border-gray-800 p-5 rounded-lg whitespace-pre-wrap text-gray-300 text-sm leading-relaxed">
                    {meeting?.transcript}
                </div>
            </div>
        </div>
    );
}