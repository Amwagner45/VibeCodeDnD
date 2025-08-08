import { useState } from 'react'

export function App() {
    const [ready] = useState(true)
    return (
        <div className="min-h-screen flex flex-col">
            <header className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-gray-900">
                <h1 className="text-lg font-semibold">VibeCodeDnD</h1>
                <div className="flex gap-2">
                    <button className="px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500">Export</button>
                    <button className="px-3 py-1.5 rounded bg-slate-700 hover:bg-slate-600">Import</button>
                </div>
            </header>
            <main className="flex-1 grid grid-cols-12">
                <aside className="col-span-3 lg:col-span-2 border-r border-white/10 p-3">Assets</aside>
                <section className="col-span-6 lg:col-span-8 bg-black">Canvas (PixiJS soon)</section>
                <aside className="col-span-3 lg:col-span-2 border-l border-white/10 p-3">Inspector</aside>
            </main>
            <footer className="border-t border-white/10 p-2 text-sm text-center">MVP scaffold</footer>
        </div>
    )
}
