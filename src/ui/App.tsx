import { useRef } from 'react'
import { useAppStore } from '../state/store'
import { Board } from '../components/Board'

export function App() {
    const fileRef = useRef<HTMLInputElement | null>(null)
    const map = useAppStore((s) => s.map)
    const grid = useAppStore((s) => s.grid)
    const view = useAppStore((s) => s.view)
    const setGrid = useAppStore((s) => s.setGrid)
    const setMapFromFile = useAppStore((s) => s.setMapFromFile)
    const resetView = useAppStore((s) => s.resetView)

    return (
        <div className="min-h-screen flex flex-col bg-gray-900 text-gray-100">
            <header className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                <h1 className="text-lg font-semibold">VibeCodeDnD</h1>
                <div className="flex items-center gap-2">
                    <button
                        className="px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500"
                        onClick={() => fileRef.current?.click()}
                    >Upload Map</button>
                    <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                            const input = e.currentTarget
                            const f = input.files?.[0]
                            if (f) await setMapFromFile(f)
                            // Clear file input so selecting the same file again retriggers onChange
                            if (input) input.value = ''
                        }}
                    />
                    <button
                        className="px-3 py-1.5 rounded bg-slate-700 hover:bg-slate-600"
                        onClick={() => resetView()}
                    >Reset View</button>
                </div>
            </header>
            <main className="flex-1 grid grid-cols-12 min-h-0">
                <aside className="col-span-3 lg:col-span-2 border-r border-white/10 p-3 space-y-3">
                    <div>
                        <h2 className="text-sm font-medium mb-2">Map</h2>
                        <div className="text-xs text-gray-300">
                            {map.url ? (
                                <div>Loaded: {map.width}×{map.height}px</div>
                            ) : (
                                <div>No map. Use Upload Map.</div>
                            )}
                        </div>
                    </div>

                    <div>
                        <h2 className="text-sm font-medium mb-2">Grid</h2>
                        <div className="flex items-center justify-between mb-2">
                            <label className="text-sm">Visible</label>
                            <input type="checkbox" checked={grid.visible} onChange={(e) => setGrid({ visible: e.target.checked })} />
                        </div>
                        <label className="block text-sm mb-1">Cell Size (px)</label>
                        <input
                            className="w-full bg-gray-800 border border-white/10 rounded px-2 py-1 text-sm"
                            type="number"
                            value={grid.cellSize}
                            min={8}
                            max={1024}
                            onChange={(e) => setGrid({ cellSize: Number(e.target.value) || 0 })}
                        />
                        <div className="grid grid-cols-2 gap-2 mt-2">
                            <div>
                                <label className="block text-sm mb-1">Offset X</label>
                                <input
                                    className="w-full bg-gray-800 border border-white/10 rounded px-2 py-1 text-sm"
                                    type="number"
                                    value={grid.offsetX}
                                    onChange={(e) => setGrid({ offsetX: Number(e.target.value) || 0 })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm mb-1">Offset Y</label>
                                <input
                                    className="w-full bg-gray-800 border border-white/10 rounded px-2 py-1 text-sm"
                                    type="number"
                                    value={grid.offsetY}
                                    onChange={(e) => setGrid({ offsetY: Number(e.target.value) || 0 })}
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <h2 className="text-sm font-medium mb-2">View</h2>
                        <div className="text-xs text-gray-300">Scale: {view.scale.toFixed(2)}</div>
                        <div className="text-xs text-gray-300">Pan: {Math.round(view.x)}, {Math.round(view.y)}</div>
                    </div>
                </aside>

                <section className="col-span-9 lg:col-span-10 bg-black relative min-h-0">
                    <Board />
                </section>
            </main>
        </div>
    )
}
