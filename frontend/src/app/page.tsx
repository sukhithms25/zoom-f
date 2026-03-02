export default function Home() {
	return (
		<div className="min-h-screen flex flex-col items-center justify-center gap-6">
			<h1 className="text-4xl font-bold">AI Meeting Analyzer</h1>
			<p className="text-gray-500">Upload your Zoom recording and get instant AI summary.</p>

			<div className="flex gap-4 mt-6">
				<a href="/upload" className="px-6 py-2 bg-black text-white rounded">
					Upload Meeting
				</a>
				<a href="/dashboard" className="px-6 py-2 border rounded">
					View Dashboard
				</a>
			</div>
		</div>
	);
}
