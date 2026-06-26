'use client'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

type Contact = { _id?: string; name: string; relationship: string; phone: string; email?: string; priority: number; whatsapp?: string; visibility: string }
const EMPTY: Contact = { name: '', relationship: '', phone: '', email: '', priority: 1, whatsapp: '', visibility: 'public' }

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Contact | null>(null)

  useEffect(() => {
    fetch('/api/medical/contacts').then(r => r.json()).then(({ contacts }) => setContacts(contacts || [])).finally(() => setLoading(false))
  }, [])

  async function save() {
    if (!editing?.name || !editing?.phone) return toast.error('Name and phone are required')
    const isEdit = !!editing._id
    const url = isEdit ? `/api/medical/contacts/${editing._id}` : '/api/medical/contacts'
    const res = await fetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing),
    })
    if (!res.ok) return toast.error('Failed to save')
    const { contact } = await res.json()
    setContacts(prev => isEdit ? prev.map(c => c._id === contact._id ? contact : c) : [...prev, contact].sort((a, b) => a.priority - b.priority))
    setEditing(null)
    setShowForm(false)
    toast.success(isEdit ? 'Contact updated' : 'Contact added')
  }

  async function del(id: string) {
    if (!confirm('Remove this contact?')) return
    await fetch(`/api/medical/contacts/${id}`, { method: 'DELETE' })
    setContacts(prev => prev.filter(c => c._id !== id))
    toast.success('Contact removed')
  }

  if (loading) return <div className="space-y-3">{[1,2].map(i => <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 animate-pulse h-24" />)}</div>

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">People who will be notified and shown when your QR code is scanned.</p>
        <button onClick={() => { setEditing({ ...EMPTY, priority: contacts.length + 1 }); setShowForm(true) }}
          className="bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-700 transition-colors">
          + Add contact
        </button>
      </div>

      {contacts.length === 0 && !showForm && (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <div className="text-4xl mb-3">📞</div>
          <h3 className="font-medium text-gray-900 mb-1">No emergency contacts yet</h3>
          <p className="text-sm text-gray-400 mb-4">Add someone who should be called first in an emergency.</p>
          <button onClick={() => { setEditing({ ...EMPTY }); setShowForm(true) }}
            className="bg-red-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-red-700 transition-colors">
            Add emergency contact
          </button>
        </div>
      )}

      {showForm && editing && (
        <div className="bg-white rounded-2xl border border-red-100 p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">{editing._id ? 'Edit contact' : 'Add emergency contact'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {[
              { key: 'name', label: 'Full name *', placeholder: 'Dr. Emeka Bello', type: 'text' },
              { key: 'relationship', label: 'Relationship', placeholder: 'Mother, Partner, Doctor', type: 'text' },
              { key: 'phone', label: 'Phone number *', placeholder: '+234 801 234 5678', type: 'tel' },
              { key: 'email', label: 'Email (optional)', placeholder: 'contact@email.com', type: 'email' },
              { key: 'whatsapp', label: 'WhatsApp number', placeholder: '+234 801 234 5678', type: 'tel' },
              { key: 'priority', label: 'Priority (1 = first to call)', placeholder: '1', type: 'number' },
            ].map(({ key, label, placeholder, type }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
                <input type={type} value={(editing as any)[key] || ''} onChange={e => setEditing(c => c ? { ...c, [key]: e.target.value } : c)}
                  placeholder={placeholder}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
              </div>
            ))}
          </div>
          <div className="flex gap-3 justify-end">
            <button onClick={() => { setShowForm(false); setEditing(null) }} className="px-4 py-2 text-sm text-gray-600">Cancel</button>
            <button onClick={save} className="bg-red-600 text-white px-6 py-2 rounded-xl text-sm font-medium hover:bg-red-700 transition-colors">Save contact</button>
          </div>
        </div>
      )}

      {contacts.map((contact, idx) => (
        <div key={contact._id} className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0 ${idx === 0 ? 'bg-red-600' : idx === 1 ? 'bg-orange-500' : 'bg-gray-400'}`}>
                {contact.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-gray-900">{contact.name}</h3>
                  {idx === 0 && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">Primary</span>}
                </div>
                <p className="text-sm text-gray-500">{contact.relationship}</p>
                <div className="flex items-center gap-4 mt-1.5">
                  <a href={`tel:${contact.phone}`} className="text-sm text-blue-600 hover:underline flex items-center gap-1">
                    📞 {contact.phone}
                  </a>
                  {contact.whatsapp && (
                    <a href={`https://wa.me/${contact.whatsapp.replace(/\D/g,'')}`} target="_blank" rel="noopener noreferrer"
                      className="text-sm text-green-600 hover:underline flex items-center gap-1">
                      💬 WhatsApp
                    </a>
                  )}
                </div>
                {contact.email && <p className="text-xs text-gray-400 mt-0.5">{contact.email}</p>}
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => { setEditing(contact); setShowForm(true) }} className="text-xs text-gray-500 hover:text-gray-900 px-3 py-1.5 border border-gray-200 rounded-lg">Edit</button>
              <button onClick={() => del(contact._id!)} className="text-xs text-red-500 hover:text-red-700 px-3 py-1.5 border border-red-100 rounded-lg">Remove</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
