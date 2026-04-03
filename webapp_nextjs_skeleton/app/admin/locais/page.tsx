"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Logo } from '@/components/Logo'

export default function LocaisPage() {
  const [locais, setLocais] = useState([])
  const [loading, setLoading] = useState(true)
  const [nome, setNome] = useState('')

  useEffect(() => {
    fetchLocais()
  }, [])

  const fetchLocais = async () => {
    const { data } = await supabase
      .from('work_locations')
      .select('*')
      .order('name')
    setLocais(data || [])
    setLoading(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!nome.trim()) return

    const { error } = await supabase
      .from('work_locations')
      .insert({ name: nome.trim() })

    if (!error) {
      setNome('')
      fetchLocais()
    }
  }

  const toggleActive = async (id, active) => {
    const { error } = await supabase
      .from('work_locations')
      .update({ active: !active })
      .eq('id', id)
    if (!error) fetchLocais()
  }

  if (loading) return <div>Carregando...</div>

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Logo />
            <a href="/admin" className="text-sm text-slate-700 hover:text-slate-900">← Voltar</a>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="mb-12">
          <h1 className="text-3xl font-bold text-slate-900 mb-4">Locais de Trabalho</h1>
          <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-lg border border-slate-200">
            <div className="flex gap-4">
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Nome da loja ou depósito"
                className="flex-1 px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button type="submit" className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-lg">
                Adicionar
              </button>
            </div>
          </form>
        </div>

        <div className="grid gap-4">
          {locais.map((local) => (
            <div key={local.id} className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition-all border border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-slate-900">{local.name}</h3>
                  <p className="text-sm text-slate-500">ID: {local.id.slice(0,8)}...</p>
                </div>
                <button
                  onClick={() => toggleActive(local.id, local.active)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    local.active 
                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' 
                      : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  {local.active ? 'Ativo' : 'Inativo'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
