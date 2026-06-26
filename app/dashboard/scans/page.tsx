import { auth } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { ScanLog, QRCode } from '@/models'

export default async function ScansPage() {
  const session = await auth()
  const uid = session!.user!.id
  await connectDB()

  const qrCodes = await QRCode.find({ userId: uid }).lean() as any[]
  const scans = await ScanLog.find({ userId: uid }).sort({ scannedAt: -1 }).limit(50).lean() as any[]

  const totalScans = qrCodes.reduce((s: number, q: any) => s + (q.scanCount || 0), 0)

  const byDevice = scans.reduce((acc: Record<string, number>, s: any) => {
    acc[s.device || 'unknown'] = (acc[s.device || 'unknown'] || 0) + 1
    return acc
  }, {})

  const byBrowser = scans.reduce((acc: Record<string, number>, s: any) => {
    acc[s.browser || 'unknown'] = (acc[s.browser || 'unknown'] || 0) + 1
    return acc
  }, {})

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total scans', value: totalScans, icon: '📊' },
          { label: 'Active QR codes', value: qrCodes.filter((q: any) => q.isActive).length, icon: '📱' },
          { label: 'Last 30 days', value: scans.filter((s: any) => new Date(s.scannedAt) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).length, icon: '📅' },
        ].map(({ label, value, icon }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-100 p-5 text-center">
            <div className="text-2xl mb-2">{icon}</div>
            <div className="text-3xl font-bold text-gray-900">{value}</div>
            <div className="text-sm text-gray-400 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Device breakdown */}
      {scans.length > 0 && (
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-900 mb-4">By device</h3>
            {Object.entries(byDevice).map(([device, count]) => (
              <div key={device} className="flex items-center gap-3 mb-2">
                <div className="text-sm font-medium text-gray-700 capitalize w-20">{device}</div>
                <div className="flex-1 bg-gray-100 rounded-full h-2">
                  <div className="bg-red-500 h-2 rounded-full" style={{ width: `${((count as number) / scans.length) * 100}%` }} />
                </div>
                <div className="text-sm text-gray-500 w-8 text-right">{count as number}</div>
              </div>
            ))}
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-900 mb-4">By browser</h3>
            {Object.entries(byBrowser).map(([browser, count]) => (
              <div key={browser} className="flex items-center gap-3 mb-2">
                <div className="text-sm font-medium text-gray-700 capitalize w-20">{browser}</div>
                <div className="flex-1 bg-gray-100 rounded-full h-2">
                  <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${((count as number) / scans.length) * 100}%` }} />
                </div>
                <div className="text-sm text-gray-500 w-8 text-right">{count as number}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Scan log */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Recent scans</h3>
        {scans.length === 0 ? (
          <div className="text-center py-10">
            <div className="text-3xl mb-2">📭</div>
            <p className="text-gray-400 text-sm">No scans yet. Share your QR code to start tracking.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {scans.map((scan: any) => (
              <div key={scan._id.toString()} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center text-sm">
                    {scan.device === 'mobile' ? '📱' : '💻'}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {scan.browser || 'Unknown browser'} on {scan.os || 'Unknown OS'}
                    </div>
                    <div className="text-xs text-gray-400">
                      {scan.country || 'Unknown location'} · {scan.device || 'Unknown device'} · IP: {scan.ip || 'hidden'}
                    </div>
                  </div>
                </div>
                <div className="text-xs text-gray-400 text-right">
                  <div>{new Date(scan.scannedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                  <div>{new Date(scan.scannedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
