import { useEffect, useLayoutEffect, useRef } from 'react'
import { Application, Assets, Container, Graphics, Sprite, Texture } from 'pixi.js'
import { useAppStore } from '../state/store'

export function Board() {
    const canvasRef = useRef<HTMLDivElement | null>(null)
    const map = useAppStore((s) => s.map)
    const grid = useAppStore((s) => s.grid)
    const view = useAppStore((s) => s.view)

    const appRef = useRef<Application | null>(null)
    const stageRef = useRef<Container | null>(null)
    const mapSpriteRef = useRef<Sprite | null>(null)
    const gridGfxRef = useRef<Graphics | null>(null)
    const roRef = useRef<ResizeObserver | null>(null)
    const mountedRef = useRef(true)
    const loadTokenRef = useRef(0)

    // Create Pixi application
    useLayoutEffect(() => {
        mountedRef.current = true
        if (!canvasRef.current) return
        const app = new Application()
        appRef.current = app

        // init with container size
        const rect = canvasRef.current.getBoundingClientRect()
        app
            .init({ width: rect.width || 1, height: rect.height || 1, background: '#000000' })
            .then(() => {
                if (!mountedRef.current) {
                    try { app.destroy(true, { children: true }) } catch { }
                    return
                }
                if (!canvasRef.current) return
                canvasRef.current.appendChild(app.canvas)

                // Stage container for panning/zooming
                const stage = new Container()
                if (!app.stage) return
                app.stage.addChild(stage)
                stageRef.current = stage

                // Grid graphics on top of map
                const gridGfx = new Graphics()
                stage.addChild(gridGfx)
                gridGfxRef.current = gridGfx

                // Handle resize
                const onResize = () => {
                    if (!canvasRef.current) return
                    const r = canvasRef.current.getBoundingClientRect()
                    app.renderer.resize(Math.max(1, r.width), Math.max(1, r.height))
                }
                const ro = new ResizeObserver(onResize)
                ro.observe(canvasRef.current)
                roRef.current = ro

                // Prevent context menu on right-click (used for panning)
                app.canvas.addEventListener('contextmenu', (e) => e.preventDefault())

                // Basic mouse wheel zoom/pan
                const dom = app.canvas as HTMLCanvasElement
                let isPanning = false
                let lastX = 0
                let lastY = 0
                dom.addEventListener('pointerdown', (e) => {
                    if (e.button === 1 || e.button === 2) { // middle or right click
                        isPanning = true
                        lastX = e.clientX
                        lastY = e.clientY
                        dom.setPointerCapture(e.pointerId)
                    }
                })
                dom.addEventListener('pointermove', (e) => {
                    if (!isPanning) return
                    const dx = e.clientX - lastX
                    const dy = e.clientY - lastY
                    lastX = e.clientX
                    lastY = e.clientY
                    const s = useAppStore.getState().view
                    useAppStore.getState().setView({ x: s.x + dx, y: s.y + dy })
                })
                dom.addEventListener('pointerup', (e) => {
                    isPanning = false
                    dom.releasePointerCapture?.(e.pointerId)
                })
                dom.addEventListener('wheel', (e) => {
                    e.preventDefault()
                    const s = useAppStore.getState().view.scale
                    const next = Math.min(8, Math.max(0.1, s * (e.deltaY < 0 ? 1.1 : 0.9)))
                    useAppStore.getState().setView({ scale: next })
                }, { passive: false })
            })

        return () => {
            mountedRef.current = false
            try {
                roRef.current?.disconnect()
                roRef.current = null
                app.destroy(true, { children: true })
            } catch { }
            appRef.current = null
            stageRef.current = null
            mapSpriteRef.current = null
            gridGfxRef.current = null
        }
    }, [])

    // Load map texture when URL changes
    useEffect(() => {
        const stage = stageRef.current
        if (!stage) return

        // Remove previous sprite
        if (mapSpriteRef.current) {
            const prev = mapSpriteRef.current
            stage.removeChild(prev)
            prev.destroy()
            mapSpriteRef.current = null
        }

        if (map.url) {
            const token = ++loadTokenRef.current
            Assets.load<Texture>(map.url).then((texture) => {
                if (!stageRef.current || loadTokenRef.current !== token) {
                    texture.destroy(true)
                    return
                }
                const sprite = new Sprite({ texture })
                sprite.eventMode = 'none'
                stageRef.current.addChildAt(sprite, 0)
                mapSpriteRef.current = sprite
            }).catch(() => {/* ignore load errors */ })
        }
    }, [map.url])

    // Apply view transform (pan/zoom)
    useEffect(() => {
        if (!stageRef.current) return
        stageRef.current.scale.set(view.scale)
        stageRef.current.position.set(view.x, view.y)
    }, [view.scale, view.x, view.y])

    // Draw grid when props change
    useEffect(() => {
        const gfx = gridGfxRef.current
        if (!gfx || !mapSpriteRef.current) return

        gfx.clear()
        if (!grid.visible || grid.cellSize <= 0) return

        const w = map.width
        const h = map.height
        const cs = grid.cellSize
        const offX = grid.offsetX
        const offY = grid.offsetY

        const color = 0xffffff
        const alpha = 0.15

        // vertical lines
        for (let x = offX; x <= w; x += cs) {
            gfx.moveTo(x, 0)
            gfx.lineTo(x, h)
        }
        // horizontal
        for (let y = offY; y <= h; y += cs) {
            gfx.moveTo(0, y)
            gfx.lineTo(w, y)
        }

        gfx.stroke({ color, alpha, width: 1 })
    }, [grid.visible, grid.cellSize, grid.offsetX, grid.offsetY, map.width, map.height])

    return <div ref={canvasRef} className="absolute inset-0 w-full h-full select-none" />
}
