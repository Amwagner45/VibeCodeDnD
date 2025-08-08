import { create } from 'zustand'

type MapState = {
    url: string | null
    width: number
    height: number
}

type GridState = {
    visible: boolean
    cellSize: number // in pixels of the original image
    offsetX: number // px relative to image origin
    offsetY: number // px relative to image origin
}

type ViewState = {
    scale: number
    x: number
    y: number
}

type Store = {
    map: MapState
    grid: GridState
    view: ViewState
    setGrid: (patch: Partial<GridState>) => void
    resetView: () => void
    setView: (patch: Partial<ViewState>) => void
    setMapFromFile: (file: File) => Promise<void>
}

export const useAppStore = create<Store>((set) => ({
    map: { url: null, width: 0, height: 0 },
    grid: { visible: true, cellSize: 64, offsetX: 0, offsetY: 0 },
    view: { scale: 1, x: 0, y: 0 },
    setGrid: (patch) => set((s) => ({ grid: { ...s.grid, ...patch } })),
    resetView: () => set({ view: { scale: 1, x: 0, y: 0 } }),
    setView: (patch) => set((s) => ({ view: { ...s.view, ...patch } })),
    setMapFromFile: async (file: File) => {
        const url = URL.createObjectURL(file)
        const img = new Image()
        const size = await new Promise<{ w: number; h: number }>((resolve, reject) => {
            img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight })
            img.onerror = (e) => reject(e)
            img.src = url
        })
        set({ map: { url, width: size.w, height: size.h } })
    },
}))
