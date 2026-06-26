'use client'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { severityColor } from '@/lib/utils'

type ChecklistItem = { id: string; text: string; order: number; critical: boolean }
type Condition = { _id?: string; name: string; severity: string; diagnosisDate?: string; notes?: string; emergencyInstructions: ChecklistItem[]; visibility: string }
type Allergy = { _id?: string; name: string; type: string; severity: string; reaction?: string; treatment?: string; visibility: string }

const EMPTY_CONDITION: Condition = { name: '', severity: 'moderate', emergencyInstructions: [], visibility: 'public', notes: '' }
const EMPTY_ALLERGY: Allergy = { name: '', type: 'medicine', severity: 'moderate', visibility: 'public' }

function genId() { return Math.random().toString(36).slice(2, 10) }

export default function MedicalPage() {
  const [tab, setTab] = useState<'conditions' | 'allergies'>('conditions')
  const [conditions, setConditions] = useState<Condition[]>([])
  const [allergies, setAllergies] = useState<Allergy[]>([])
  const [loading, setLoading] = useState(true)
  const [showConditionForm, setShowConditionForm] = useState(false)
  const [showAllergyForm, setShowAllergyForm] = useState(false)
  const [editingCondition, setEditingCondition] = useState<Condition | null>(null)
  const [editingAllergy, setEditingAllergy] = useState<Allergy | null>(null)
  const [newInstruction, setNewInstruction] = useState('')

  useEffect(() => {
    Promise.all([
      fetch('/api/medical/conditions').then(r => r.json()),
      fetch('/api/medical/allergies').then(r => r.json()),
    ]).then(([c, a]) => {
      setConditions(c.conditions || [])
      setAllergies(a.allergies || [])
    }).finally(() => setLoading(false))
  }, [])

  async function saveCondition() {
    if (!editingCondition?.name) return toast.error('Condition name is required')
    const isEdit = !!editingCondition._id
    const url = isEdit ? `/api/medical/conditions/${editingCondition._id}` : '/api/medical/conditions'
    const res = await fetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingCondition),
    })
    if (!res.ok) return toast.error('Failed to save')
    const { condition } = await res.json()
    setConditions(prev => isEdit ? prev.map(c => c._id === condition._id ? condition : c) : [condition, ...prev])
    setEditingCondition(null)
    setShowConditionForm(false)
    toast.success(isEdit ? 'Condition updated' : 'Condition added')
  }

  async function deleteCondition(id: string) {
    if (!confirm('Delete this condition?')) return
    await fetch(`/api/medical/conditions/${id}`, { method: 'DELETE' })
    setConditions(prev => prev.filter(c => c._id !== id))
    toast.success('Deleted')
  }

  async function saveAllergy() {
    if (!editingAllergy?.name) return toast.error('Allergy name is required')
    const isEdit = !!editingAllergy._id
    const url = isEdit ? `/api/medical/allergies/${editingAllergy._id}` : '/api/medical/allergies'
    const res = await fetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingAllergy),
    })
    if (!res.ok) return toast.error('Failed to save')
    const { allergy } = await res.json()
    setAllergies(prev => isEdit ? prev.map(a => a._id === allergy._id ? allergy : a) : [allergy, ...prev])
    setEditingAllergy(null)
    setShowAllergyForm(false)
    toast.success(isEdit ? 'Allergy updated' : 'Allergy added')
  }

  async function deleteAllergy(id: string) {
    if (!confirm('Delete this allergy?')) return
    await fetch(`/api/medical/allergies/${id}`, { method: 'DELETE' })
    setAllergies(prev => prev.filter(a => a._id !== id))
    toast.success('Deleted')
  }

  function addInstruction() {
    if (!newInstruction.trim() || !editingCondition) return
    const item: ChecklistItem = { id: genId(), text: newInstruction.trim(), order: editingCondition.emergencyInstructions.length, critical: false }
    setEditingCondition(c => c ? { ...c, emergencyInstructions: [...c.emergencyInstructions, item] } : c)
    setNewInstruction('')
  }

  function removeInstruction(id: string) {
    setEditingCondition(c => c ? { ...c, emergencyInstructions: c.emergencyInstructions.filter(i => i.id !== id) } : c)
  }

  if (loading) return <div className="space-y-4">{[1,2].map(i => <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 animate-pulse h-24" />)}</div>

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        {(['conditions', 'allergies'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all capitalize ${tab === t ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}>
            {t} {t === 'conditions' ? `(${conditions.length})` : `(${allergies.length})`}
          </button>
        ))}
      </div>

      {/* CONDITIONS */}
      {tab === 'conditions' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-500">Add your medical conditions with emergency instructions for bystanders.</p>
            <button onClick={() => { setEditingCondition({ ...EMPTY_CONDITION }); setShowConditionForm(true) }}
              className="bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-700 transition-colors">
              + Add condition
            </button>
          </div>

          {conditions.length === 0 && !showConditionForm && (
            <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
              <div className="text-4xl mb-3">🏥</div>
              <h3 className="font-medium text-gray-900 mb-1">No conditions added yet</h3>
              <p className="text-sm text-gray-400 mb-4">Add your medical conditions with step-by-step emergency instructions.</p>
              <button onClick={() => { setEditingCondition({ ...EMPTY_CONDITION }); setShowConditionForm(true) }}
                className="bg-red-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-red-700 transition-colors">
                Add your first condition
              </button>
            </div>
          )}

          {/* Condition form */}
          {showConditionForm && editingCondition && (
            <div className="bg-white rounded-2xl border border-red-100 p-6 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-4">{editingCondition._id ? 'Edit condition' : 'Add condition'}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Condition name *</label>
                  <input value={editingCondition.name} onChange={e => setEditingCondition(c => c ? { ...c, name: e.target.value } : c)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                    placeholder="e.g. Epilepsy, Type 1 Diabetes" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Severity</label>
                  <select value={editingCondition.severity} onChange={e => setEditingCondition(c => c ? { ...c, severity: e.target.value } : c)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
                    {['mild', 'moderate', 'severe', 'critical'].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Visibility</label>
                  <select value={editingCondition.visibility} onChange={e => setEditingCondition(c => c ? { ...c, visibility: e.target.value } : c)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
                    {['public', 'emergency', 'private', 'hidden'].map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Diagnosis date</label>
                  <input type="date" value={editingCondition.diagnosisDate || ''} onChange={e => setEditingCondition(c => c ? { ...c, diagnosisDate: e.target.value } : c)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes (optional)</label>
                <textarea value={editingCondition.notes || ''} onChange={e => setEditingCondition(c => c ? { ...c, notes: e.target.value } : c)}
                  rows={2} placeholder="Additional notes..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
              </div>

              {/* Emergency instructions checklist */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Emergency instructions checklist
                  <span className="ml-2 text-xs text-gray-400 font-normal">Step-by-step for bystanders</span>
                </label>
                <div className="bg-gray-50 rounded-xl p-3 mb-2 space-y-2 min-h-[60px]">
                  {editingCondition.emergencyInstructions.length === 0 && (
                    <p className="text-xs text-gray-400 text-center py-2">No steps yet. Add instructions below.</p>
                  )}
                  {editingCondition.emergencyInstructions.map((item, idx) => (
                    <div key={item.id} className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 border border-gray-100">
                      <span className="text-xs text-gray-400 w-4 flex-shrink-0">{idx + 1}</span>
                      <span className="text-sm text-gray-900 flex-1">{item.text}</span>
                      <label className="flex items-center gap-1 text-xs text-orange-600 cursor-pointer">
                        <input type="checkbox" checked={item.critical} onChange={e => setEditingCondition(c => c ? { ...c, emergencyInstructions: c.emergencyInstructions.map(i => i.id === item.id ? { ...i, critical: e.target.checked } : i) } : c)} />
                        Critical
                      </label>
                      <button onClick={() => removeInstruction(item.id)} className="text-gray-300 hover:text-red-500 text-lg leading-none">×</button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input value={newInstruction} onChange={e => setNewInstruction(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addInstruction())}
                    placeholder="e.g. Stay calm, do not hold me down"
                    className="flex-1 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
                  <button onClick={addInstruction} className="bg-gray-900 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-800">Add</button>
                </div>
              </div>

              <div className="flex gap-3 justify-end">
                <button onClick={() => { setShowConditionForm(false); setEditingCondition(null) }} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900">Cancel</button>
                <button onClick={saveCondition} className="bg-red-600 text-white px-6 py-2 rounded-xl text-sm font-medium hover:bg-red-700 transition-colors">Save condition</button>
              </div>
            </div>
          )}

          {/* Conditions list */}
          {conditions.map(condition => (
            <div key={condition._id} className="bg-white rounded-2xl border border-gray-100 p-6">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900">{condition.name}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${severityColor(condition.severity)}`}>
                      {condition.severity}
                    </span>
                  </div>
                  {condition.notes && <p className="text-sm text-gray-500">{condition.notes}</p>}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { setEditingCondition(condition); setShowConditionForm(true) }}
                    className="text-xs text-gray-500 hover:text-gray-900 px-3 py-1.5 border border-gray-200 rounded-lg hover:border-gray-300 transition-all">Edit</button>
                  <button onClick={() => deleteCondition(condition._id!)}
                    className="text-xs text-red-500 hover:text-red-700 px-3 py-1.5 border border-red-100 rounded-lg hover:border-red-200 transition-all">Delete</button>
                </div>
              </div>
              {condition.emergencyInstructions?.length > 0 && (
                <div className="bg-red-50 rounded-xl p-3">
                  <div className="text-xs font-semibold text-red-700 mb-2">🚨 Emergency Instructions</div>
                  <ol className="space-y-1.5">
                    {condition.emergencyInstructions.map((item, idx) => (
                      <li key={item.id} className="flex items-start gap-2 text-sm">
                        <span className="text-red-400 font-mono text-xs mt-0.5 flex-shrink-0">{idx + 1}.</span>
                        <span className={`text-gray-800 ${item.critical ? 'font-semibold' : ''}`}>
                          {item.critical && <span className="text-red-600 mr-1">⚠</span>}{item.text}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ALLERGIES */}
      {tab === 'allergies' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-500">Add allergies so responders know what to avoid.</p>
            <button onClick={() => { setEditingAllergy({ ...EMPTY_ALLERGY }); setShowAllergyForm(true) }}
              className="bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-700 transition-colors">
              + Add allergy
            </button>
          </div>

          {allergies.length === 0 && !showAllergyForm && (
            <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
              <div className="text-4xl mb-3">⚠️</div>
              <h3 className="font-medium text-gray-900 mb-1">No allergies added</h3>
              <p className="text-sm text-gray-400 mb-4">Add medicine, food, or environmental allergies.</p>
              <button onClick={() => { setEditingAllergy({ ...EMPTY_ALLERGY }); setShowAllergyForm(true) }}
                className="bg-red-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-red-700 transition-colors">
                Add allergy
              </button>
            </div>
          )}

          {showAllergyForm && editingAllergy && (
            <div className="bg-white rounded-2xl border border-red-100 p-6 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-4">{editingAllergy._id ? 'Edit allergy' : 'Add allergy'}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Allergy name *</label>
                  <input value={editingAllergy.name} onChange={e => setEditingAllergy(a => a ? { ...a, name: e.target.value } : a)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                    placeholder="e.g. Penicillin, Peanuts" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Type</label>
                  <select value={editingAllergy.type} onChange={e => setEditingAllergy(a => a ? { ...a, type: e.target.value } : a)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
                    {['medicine', 'food', 'environmental', 'other'].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Severity</label>
                  <select value={editingAllergy.severity} onChange={e => setEditingAllergy(a => a ? { ...a, severity: e.target.value } : a)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
                    {['mild', 'moderate', 'severe', 'critical'].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Reaction</label>
                  <input value={editingAllergy.reaction || ''} onChange={e => setEditingAllergy(a => a ? { ...a, reaction: e.target.value } : a)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                    placeholder="e.g. Anaphylaxis, hives" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Treatment</label>
                  <input value={editingAllergy.treatment || ''} onChange={e => setEditingAllergy(a => a ? { ...a, treatment: e.target.value } : a)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                    placeholder="e.g. Use EpiPen in left jacket pocket, call ambulance immediately" />
                </div>
              </div>
              <div className="flex gap-3 justify-end">
                <button onClick={() => { setShowAllergyForm(false); setEditingAllergy(null) }} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900">Cancel</button>
                <button onClick={saveAllergy} className="bg-red-600 text-white px-6 py-2 rounded-xl text-sm font-medium hover:bg-red-700 transition-colors">Save allergy</button>
              </div>
            </div>
          )}

          {allergies.map(allergy => (
            <div key={allergy._id} className="bg-white rounded-2xl border border-gray-100 p-5 flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-900">{allergy.name}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${severityColor(allergy.severity)}`}>{allergy.severity}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{allergy.type}</span>
                </div>
                {allergy.reaction && <p className="text-sm text-gray-500">Reaction: {allergy.reaction}</p>}
                {allergy.treatment && <p className="text-sm text-orange-700 bg-orange-50 px-3 py-1.5 rounded-lg mt-2">🚨 {allergy.treatment}</p>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => { setEditingAllergy(allergy); setShowAllergyForm(true) }} className="text-xs text-gray-500 hover:text-gray-900 px-3 py-1.5 border border-gray-200 rounded-lg">Edit</button>
                <button onClick={() => deleteAllergy(allergy._id!)} className="text-xs text-red-500 hover:text-red-700 px-3 py-1.5 border border-red-100 rounded-lg">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
