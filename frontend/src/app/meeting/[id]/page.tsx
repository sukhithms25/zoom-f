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
        return <p className="p-10">Loading...</p>;
    }

    if (error) {
        return (
            <div className="p-10 text-red-500">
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
        <div className="min-h-screen p-10 space-y-8 bg-[#0a0a0a] text-white">
            <h1 className="text-3xl font-bold">Meeting Details</h1>

            {parsed && (
                <>
                    <div>
                        <h2 className="text-xl font-semibold mb-2">Summary</h2>
                        <div className="bg-gray-900 border border-gray-800 p-4 rounded text-gray-300">
                            {parsed.summary}
                        </div>
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold mb-2">Key Points</h2>
                        <ul className="list-disc pl-6 space-y-2 text-gray-300 bg-gray-900 border border-gray-800 p-4 rounded">
                            {parsed.key_points?.map((point: string, i: number) => (
                                <li key={i}>{point}</li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold mb-2">Action Items</h2>
                        <ul className="list-disc pl-6 space-y-2 text-gray-300 bg-gray-900 border border-gray-800 p-4 rounded">
                            {parsed.action_items?.map((item: string, i: number) => (
                                <li key={i}>{item}</li>
                            ))}
                        </ul>
                    </div>
                </>
            )}

            <div>
                <h2 className="text-xl font-semibold mb-2">Raw Transcript</h2>
                <div className="bg-gray-900 border border-gray-800 p-4 rounded whitespace-pre-wrap text-gray-300 text-sm">
                    {meeting?.transcript}
                </div>
            </div>
        </div>
    );
}