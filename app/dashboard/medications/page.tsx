'use client'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

type Medication = { _id?: string; name: string; dosage: string; frequency: string; purpose?: string; instructions?: string; visibility: string }
const EMPTY: Medication = { name: '', dosage: '', frequency: '', purpose: '', instructions: '', visibility: 'public' }

export default function MedicationsPage() {
  const [meds, setMeds] = useState<Medication[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Medication | null>(null)

  useEffect(() => {
    fetch('/api/medical/medications').then(r => r.json()).then(({ medications }) => setMeds(medications || [])).finally(() => setLoading(false))
  }, [])

  async function save() {
    if (!editing?.name) return toast.error('Medication name is required')
    const isEdit = !!editing._id
    const url = isEdit ? `/api/medical/medications/${editing._id}` : '/api/medical/medications'
    const res = await fetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing),
    })
    if (!res.ok) return toast.error('Failed to save')
    const { medication } = await res.json()
    setMeds(prev => isEdit ? prev.map(m => m._id === medication._id ? medication : m) : [medication, ...prev])
    setEditing(null)
    setShowForm(false)
    toast.success(isEdit ? 'Medication updated' : 'Medication added')
  }

  async function del(id: string) {
    if (!confirm('Remove this medication?')) return
    await fetch(`/api/medical/medications/${id}`, { method: 'DELETE' })
    setMeds(prev => prev.filter(m => m._id !== id))
    toast.success('Removed')
  }

  if (loading) return <div className="space-y-3">{[1,2].map(i => <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 animate-pulse h-20" />)}</div>

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">Current medications visible to emergency responders.</p>
        <button onClick={() => { setEditing({ ...EMPTY }); setShowForm(true) }}
          className="bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-700 transition-colors">
          + Add medication
        </button>
      </div>

      {meds.length === 0 && !showForm && (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <div className="text-4xl mb-3">💊</div>
          <h3 className="font-medium text-gray-900 mb-1">No medications added</h3>
          <p className="text-sm text-gray-400 mb-4">Add current medications so responders know what you're taking.</p>
          <button onClick={() => { setEditing({ ...EMPTY }); setShowForm(true) }}
            className="bg-red-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-red-700 transition-colors">
            Add medication
          </button>
        </div>
      )}

      {showForm && editing && (
        <div className="bg-white rounded-2xl border border-red-100 p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">{editing._id ? 'Edit medication' : 'Add medication'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {[
              { key: 'name', label: 'Medication name *', placeholder: 'Metformin', type: 'text' },
              { key: 'dosage', label: 'Dosage', placeholder: '500mg', type: 'text' },
              { key: 'frequency', label: 'Frequency', placeholder: 'Twice daily', type: 'text' },
              { key: 'purpose', label: 'Purpose', placeholder: 'Blood sugar control', type: 'text' },
            ].map(({ key, label, placeholder, type }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
                <input type={type} value={(editing as any)[key] || ''} onChange={e => setEditing(m => m ? { ...m, [key]: e.target.value } : m)}
                  placeholder={placeholder}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
              </div>
            ))}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Special instructions</label>
              <textarea value={editing.instructions || ''} onChange={e => setEditing(m => m ? { ...m, instructions: e.target.value } : m)}
                rows={2} placeholder="e.g. Must not be combined with NSAIDs"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
            </div>
          </div>
          <div className="flex gap-3 justify-end">
            <button onClick={() => { setShowForm(false); setEditing(null) }} className="px-4 py-2 text-sm text-gray-600">Cancel</button>
            <button onClick={save} className="bg-red-600 text-white px-6 py-2 rounded-xl text-sm font-medium hover:bg-red-700 transition-colors">Save</button>
          </div>
        </div>
      )}

      {meds.map(med => (
        <div key={med._id} className="bg-white rounded-2xl border border-gray-100 p-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center text-xl flex-shrink-0">💊</div>
            <div>
              <h3 className="font-semibold text-gray-900">{med.name}</h3>
              <p className="text-sm text-gray-500">
                {med.dosage && `${med.dosage}`}{med.frequency && ` · ${med.frequency}`}{med.purpose && ` · ${med.purpose}`}
              </p>
              {med.instructions && <p className="text-xs text-orange-700 bg-orange-50 px-2 py-1 rounded-lg mt-1.5">⚠ {med.instructions}</p>}
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => { setEditing(med); setShowForm(true) }} className="text-xs text-gray-500 hover:text-gray-900 px-3 py-1.5 border border-gray-200 rounded-lg">Edit</button>
            <button onClick={() => del(med._id!)} className="text-xs text-red-500 hover:text-red-700 px-3 py-1.5 border border-red-100 rounded-lg">Remove</button>
          </div>
        </div>
      ))}
    </div>
  )
}
