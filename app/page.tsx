'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Copy, RotateCcw, Trash2, Check } from 'lucide-react'

interface Color {
  hex: string
  name: string
  role: string
}

interface PaletteResult {
  palette: Color[]
  harmony_type: string
  palette_mood: string
  usage_tips: string
}

const SAMPLE_PALETTE: PaletteResult = {
  palette: [
    { hex: '#2D5A7B', name: 'Sunset Warmth', role: 'primary' },
    { hex: '#E8956F', name: 'Coral Glow', role: 'secondary' },
    { hex: '#F4A261', name: 'Peach Blush', role: 'accent' },
    { hex: '#D4845C', name: 'Burnt Sienna', role: 'highlight' },
    { hex: '#EAD4B8', name: 'Cream Sand', role: 'neutral' },
  ],
  harmony_type: 'analogous',
  palette_mood: 'Warm, inviting, and harmonious with natural earth tones',
  usage_tips:
    'Use Sunset Warmth as primary, Cream Sand for backgrounds, and Coral Glow for accents',
}

export default function HomePage() {
  const [description, setDescription] = useState('')
  const [colorCount, setColorCount] = useState('5')
  const [loading, setLoading] = useState(false)
  const [palette, setPalette] = useState<PaletteResult>(SAMPLE_PALETTE)
  const [showSample, setShowSample] = useState(true)
  const [copiedHex, setCopiedHex] = useState<string | null>(null)
  const [notification, setNotification] = useState<string | null>(null)

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 2000)
      return () => clearTimeout(timer)
    }
  }, [notification])

  async function generatePalette() {
    if (!description.trim()) {
      setNotification('Please describe your color vision')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Generate a color palette with ${colorCount} colors for: ${description}`,
          agent_id: '693af9fe9188cfbc911c5a35',
        }),
      })

      const data = await response.json()

      if (data.success && data.response) {
        const paletteData = data.response?.result ?? data.response
        if (
          paletteData?.palette &&
          Array.isArray(paletteData.palette) &&
          paletteData.palette.length > 0
        ) {
          setPalette(paletteData)
          setShowSample(false)
          setNotification(
            `Generated ${paletteData.palette.length}-color palette`
          )
        } else {
          setNotification('Invalid palette response. Please try again.')
        }
      } else {
        setNotification('Failed to generate palette. Please try again.')
      }
    } catch (error) {
      console.error(error)
      setNotification('Error generating palette')
    } finally {
      setLoading(false)
    }
  }

  function copyToClipboard(hex: string) {
    navigator.clipboard.writeText(hex)
    setCopiedHex(hex)
    setNotification(`Copied ${hex}`)
    setTimeout(() => setCopiedHex(null), 2000)
  }

  function regenerate() {
    if (description.trim()) {
      generatePalette()
    } else {
      setNotification('Please enter a description first')
    }
  }

  function clearPalette() {
    setDescription('')
    setColorCount('5')
    setPalette(SAMPLE_PALETTE)
    setShowSample(true)
    setCopiedHex(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white">
      {/* Header */}
      <header className="border-b border-slate-700">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="flex items-baseline gap-3 mb-2">
            <h1 className="text-4xl font-bold tracking-tight">ChromaPal</h1>
          </div>
          <p className="text-slate-400 text-lg">
            AI-Powered Color Harmony
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* Input Section */}
        <Card className="bg-slate-800 border-slate-700 mb-12">
          <CardHeader>
            <CardTitle className="text-slate-100">
              Describe Your Vision
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Project Description
              </label>
              <Textarea
                placeholder="Describe your project, mood, or brand... (e.g., 'modern tech startup, trustworthy, innovative')"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={200}
                className="bg-slate-700 border-slate-600 text-white placeholder-slate-400 min-h-24 resize-none"
              />
              <p className="text-xs text-slate-400 mt-2">
                {description.length}/200 characters
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Number of Colors
              </label>
              <Select value={colorCount} onValueChange={setColorCount}>
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600">
                  {[3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                    <SelectItem
                      key={num}
                      value={num.toString()}
                      className="text-white"
                    >
                      {num} colors
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={generatePalette}
              disabled={loading || !description.trim()}
              className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold py-6 rounded-lg transition-all duration-200"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-slate-300 border-t-transparent rounded-full animate-spin" />
                  Generating...
                </div>
              ) : (
                'Generate Palette'
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Notification */}
        {notification && (
          <div className="fixed bottom-6 left-6 right-6 max-w-sm bg-slate-700 border border-slate-600 text-slate-100 px-4 py-3 rounded-lg shadow-lg animate-in fade-in slide-in-from-bottom-4 z-50">
            {notification}
          </div>
        )}

        {/* Results Section */}
        {palette && (
          <div className="space-y-8">
            {/* Palette Info */}
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-slate-100">
                {showSample ? 'Sample Palette' : 'Your Color Palette'}
              </h2>
              <p className="text-slate-400">
                Harmony: <span className="text-cyan-400 font-medium capitalize">{palette.harmony_type}</span>
              </p>
              <p className="text-slate-300 text-sm">{palette.palette_mood}</p>
              <p className="text-slate-400 text-sm italic">
                Tip: {palette.usage_tips}
              </p>
            </div>

            {/* Color Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {palette.palette.map((color) => (
                <div
                  key={color.hex}
                  className="group cursor-pointer"
                  onClick={() => copyToClipboard(color.hex)}
                >
                  <Card className="bg-slate-800 border-slate-700 overflow-hidden hover:border-slate-500 transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
                    <div className="relative">
                      {/* Color Swatch */}
                      <div
                        className="w-full h-40 transition-opacity duration-200 group-hover:opacity-90"
                        style={{ backgroundColor: color.hex }}
                      />

                      {/* Copy Icon Overlay */}
                      <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-200">
                        <div className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          {copiedHex === color.hex ? (
                            <Check size={28} className="text-green-400" />
                          ) : (
                            <Copy size={28} />
                          )}
                        </div>
                      </div>
                    </div>

                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-slate-300 capitalize">
                          {color.name}
                        </p>
                        <div className="flex items-center justify-between">
                          <code className="text-xs font-mono bg-slate-700 text-cyan-300 px-2 py-1 rounded">
                            {color.hex}
                          </code>
                        </div>
                        <p className="text-xs text-slate-500 capitalize">
                          {color.role}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>

            {/* Action Bar */}
            <div className="flex gap-3 pt-8">
              <Button
                onClick={regenerate}
                disabled={loading || !description.trim()}
                variant="outline"
                className="flex-1 border-slate-600 text-slate-200 hover:bg-slate-700"
              >
                <RotateCcw size={18} className="mr-2" />
                Regenerate
              </Button>
              <Button
                onClick={clearPalette}
                variant="outline"
                className="flex-1 border-slate-600 text-slate-200 hover:bg-slate-700"
              >
                <Trash2 size={18} className="mr-2" />
                Clear
              </Button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-700 mt-16 py-8 text-center text-slate-400 text-sm">
        <p>
          ChromaPal generates harmonically balanced color palettes powered by AI
        </p>
      </footer>
    </div>
  )
}
