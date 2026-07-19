"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Play, Pause, RotateCcw, Download } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface AnimatedSpriteProps {
  imageUrl: string
  name: string
  id: string
  onError?: () => void
}

export function AnimatedSprite({ imageUrl, name, id, onError }: AnimatedSpriteProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentFrame, setCurrentFrame] = useState(0)
  const [totalFrames, setTotalFrames] = useState(3) // Default to 3 frames
  const [frameDelay, setFrameDelay] = useState(200) // ms between frames
  const [spriteSheet, setSpriteSheet] = useState<HTMLImageElement | null>(null)
  const [frameWidth, setFrameWidth] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)
  const lastFrameTimeRef = useRef<number>(0)
  const { toast } = useToast()

  // Load sprite sheet
  useEffect(() => {
    setIsLoading(true)
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.src = imageUrl

    img.onload = () => {
      setSpriteSheet(img)

      // Estimate number of frames based on image width
      // Most NPC sprites have 3 frames in a row
      const estimatedFrames = Math.round(img.width / (img.height / 3))
      const clampedFrames = Math.max(1, Math.min(estimatedFrames, 8)) // Limit between 1-8 frames
      setTotalFrames(clampedFrames)

      setFrameWidth(img.width / clampedFrames)
      setIsLoading(false)
    }

    img.onerror = () => {
      setIsLoading(false)
      if (onError) onError()
      toast({
        title: "Erro ao carregar sprite",
        description: "Não foi possível carregar a imagem do sprite.",
        variant: "destructive",
      })
    }

    return () => {
      img.onload = null
      img.onerror = null
    }
  }, [imageUrl, onError, toast])

  // Animation loop
  useEffect(() => {
    if (!isPlaying || !spriteSheet || !canvasRef.current) return

    const animate = (timestamp: number) => {
      if (!lastFrameTimeRef.current) lastFrameTimeRef.current = timestamp

      const elapsed = timestamp - lastFrameTimeRef.current

      if (elapsed > frameDelay) {
        setCurrentFrame((prev) => (prev + 1) % totalFrames)
        lastFrameTimeRef.current = timestamp
      }

      animationRef.current = requestAnimationFrame(animate)
    }

    animationRef.current = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(animationRef.current)
    }
  }, [isPlaying, spriteSheet, frameDelay, totalFrames])

  // Draw current frame
  useEffect(() => {
    if (!spriteSheet || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Calculate source rectangle
    const sourceX = currentFrame * frameWidth
    const sourceY = 0
    const sourceWidth = frameWidth
    const sourceHeight = spriteSheet.height

    // Draw the current frame
    ctx.drawImage(spriteSheet, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, canvas.width, canvas.height)
  }, [currentFrame, spriteSheet, frameWidth])

  const togglePlayPause = () => {
    setIsPlaying((prev) => !prev)
  }

  const resetAnimation = () => {
    setIsPlaying(false)
    setCurrentFrame(0)
  }

  const handleSpeedChange = (value: number[]) => {
    setFrameDelay(500 - value[0]) // Invert: lower value = faster animation
  }

  const downloadSprite = async () => {
    if (!spriteSheet) return

    try {
      // Baixar via blob para respeitar o atributo download em imagens cross-origin
      const response = await fetch(imageUrl)
      const blob = await response.blob()
      const objectUrl = URL.createObjectURL(blob)

      const link = document.createElement("a")
      link.download = `${name || id}.gif`
      link.href = objectUrl
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(objectUrl)
    } catch (error) {
      // Fallback: abrir a imagem diretamente caso o fetch falhe
      console.error("Erro ao baixar sprite:", error)
      const link = document.createElement("a")
      link.download = `${name || id}.gif`
      link.href = imageUrl
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }

    toast({
      title: "Download iniciado",
      description: `Sprite ${name || id} está sendo baixado.`,
    })
  }

  return (
    <div className="flex flex-col items-center">
      {isLoading ? (
        <div className="w-32 h-32 bg-slate-800 rounded-md flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          width={128}
          height={128}
          className="bg-transparent border border-slate-700 rounded-md"
        />
      )}

      <div className="flex flex-col w-full gap-2 mt-4">
        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={togglePlayPause} disabled={isLoading}>
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <Button variant="outline" size="sm" onClick={resetAnimation} disabled={isLoading || currentFrame === 0}>
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
          <Button variant="outline" size="sm" onClick={downloadSprite} disabled={isLoading}>
            <Download className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2 mt-2">
          <span className="text-xs">Velocidade:</span>
          <Slider
            defaultValue={[300]}
            max={450}
            step={50}
            onValueChange={handleSpeedChange}
            disabled={isLoading}
            className="flex-1"
          />
        </div>

        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>
            Frame: {currentFrame + 1}/{totalFrames}
          </span>
        </div>
      </div>
    </div>
  )
}
