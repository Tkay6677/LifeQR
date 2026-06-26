'use client'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

type QRCode = { _id: string; uuid: string; shortCode: string; label: string; isActive: boolean; scanCount: number; lastScannedAt?: string; createdAt: string }

export default function QRPage() {
  const [codes, setCodes] = useState<QRCode[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [newLabel, setNewLabel] = useState('')
  const [selectedCode, setSelectedCode] = useState<QRCode | null>(null)
  const canvasRefs = useRef<Record<string, HTMLCanvasElement | null>>({})
  const appUrl = typeof window !== 'undefined' ? window.location.origin : ''

  useEffect(() => {
    fetch('/api/qr').then(r => r.json()).then(({ codes }) => {
      setCodes(codes || [])
      if (codes?.length) setSelectedCode(codes[0])
    }).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    codes.forEach(code => {
      const canvas = canvasRefs.current[code._id]
      if (!canvas) return
      const url = `${appUrl}/e/${code.shortCode}`
      // Use QRCode lib dynamically
      import('qrcode').then(QRCode => {
        QRCode.toCanvas(canvas, url, { width: 200, margin: 2, color: { dark: '#0F1B2D', light: '#FFFFFF' } }, () => {})
      })
    })
  }, [codes, appUrl])

  async function createCode() {
    setCreating(true)
    try {
      const res = await fetch('/api/qr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label: newLabel || 'My QR Code' }),
      })
      const { code } = await res.json()
      setCodes(prev => [code, ...prev])
      setSelectedCode(code)
      setNewLabel('')
      toast.success('QR code created')
    } finally {
      setCreating(false)
    }
  }

  function downloadQR(code: QRCode) {
    const canvas = canvasRefs.current[code._id]
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `lifeqr-${code.shortCode}.png`
    link.href = canvas.toDataURL()
    link.click()
    toast.success('QR code downloaded')
  }

  function copyLink(code: QRCode) {
    navigator.clipboard.writeText(`${appUrl}/e/${code.shortCode}`)
    toast.success('Link copied to clipboard')
  }

  if (loading) return <div className="bg-white rounded-2xl border border-gray-100 p-6 animate-pulse h-64" />

  return (
    <div className="space-y-6">
      {/* Create new */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Generate a new QR code</h2>
        <div className="flex gap-3">
          <input
            value={newLabel}
            onChange={e => setNewLabel(e.target.value)}
            placeholder="Label (e.g. Wallet card, Phone wallpaper)"
            className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            onKeyDown={e => e.key === 'Enter' && createCode()}
          />
          <button onClick={createCode} disabled={creating}
            className="bg-red-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-50">
            {creating ? 'Generating...' : '+ Generate'}
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-2">Each QR code links to your live emergency profile. All codes share the same profile data.</p>
      </div>

      {codes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <div className="text-4xl mb-3">📱</div>
          <h3 className="font-medium text-gray-900 mb-1">No QR codes yet</h3>
          <p className="text-sm text-gray-400">Generate your first QR code above.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {/* QR List */}
          <div className="space-y-3">
            <h3 className="font-medium text-gray-700 text-sm">Your QR codes ({codes.length})</h3>
            {codes.map(code => (
              <div key={code._id}
                onClick={() => setSelectedCode(code)}
                className={`bg-white rounded-xl border p-4 cursor-pointer transition-all ${selectedCode?._id === code._id ? 'border-red-300 bg-red-50/30' : 'border-gray-100 hover:border-gray-200'}`}>
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <div className="font-medium text-gray-900 text-sm">{code.label}</div>
                    <div className="font-mono text-xs text-gray-400 mt-0.5">/e/{code.shortCode}</div>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${code.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {code.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <span>📊 {code.scanCount} scans</span>
                  {code.lastScannedAt && <span>Last: {new Date(code.lastScannedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>}
                  <span>Created: {new Date(code.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                </div>
              </div>
            ))}
          </div>

          {/* QR Preview */}
          {selectedCode && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6 text-center sticky top-6">
              <h3 className="font-semibold text-gray-900 mb-1">{selectedCode.label}</h3>
              <p className="text-xs text-gray-400 mb-5">Scan with any camera — no app required</p>
              <div className="flex justify-center mb-5">
                <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm inline-block">
                  <canvas ref={el => { canvasRefs.current[selectedCode._id] = el }} width={200} height={200} className="block" />
                </div>
              </div>
              <div className="bg-gray-50 rounded-xl p-3 mb-5 text-xs font-mono text-gray-600 break-all">
                {appUrl}/e/{selectedCode.shortCode}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => downloadQR(selectedCode)}
                  className="flex items-center justify-center gap-2 border border-gray-200 rounded-xl py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                  ⬇ Download PNG
                </button>
                <button onClick={() => copyLink(selectedCode)}
                  className="flex items-center justify-center gap-2 border border-gray-200 rounded-xl py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                  🔗 Copy link
                </button>
                <button onClick={() => window.open(`/e/${selectedCode.shortCode}`, '_blank')}
                  className="flex items-center justify-center gap-2 bg-red-600 text-white rounded-xl py-2.5 text-sm font-medium hover:bg-red-700 transition-colors col-span-2">
                  👁 Preview emergency card
                </button>
              </div>
              <div className="mt-4 p-3 bg-blue-50 rounded-xl text-xs text-blue-700 text-left">
                💡 <strong>Tip:</strong> Print this QR code and attach it to your wallet, phone case, keyring, or medical bracelet. Anyone who scans it will instantly see your emergency profile.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
