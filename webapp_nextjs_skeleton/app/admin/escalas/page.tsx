"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Logo } from '@/components/Logo'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export default function EscalasPage() {
  const [escalas, setEscalas] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({
    data: '',
    localId: '',
    supervisorLojaId: '',
    suporteResponsavelId: '',
    turno1Label: 'Manhã',
    turno1Inicio: '08:00',
    turno1Funcionarios: [],
    turno2Label: '',
    turno2Inicio: '',
    turno2Funcionarios: []
  })
  const [locais, setLocais] = useState([])
  const [funcionarios, setFuncionarios] = useState([])
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const [locaisRes, funcsRes, escalasRes] = await Promise.all([
      supabase.from('work_locations').select('id, name').eq('active', true),
      supabase.from('profiles').select('*').eq('active', true),
      supabase.from('shift_schedules').select(`
        *,
        work_locations(name),
        supervisor_store:supervisor_store_id(full_name),
        suporte_responsible:support_responsible_id(full_name)
      `).order('work_date', { ascending: false })
    ])

    setLocais(locaisRes.data || [])
    setFuncionarios(funcsRes.data || [])
    setEscalas(escalasRes.data || [])
    setLoading(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const shifts = [{
      label: form.turno1Label,
      start_time: form.turno1Inicio,
      turn_order: 1
    }]

    if (form.turno2Label && form.turno2Inicio && form.turno2Funcionarios.length > 0) {
      shifts.push({
        label: form.turno2Label,
        start_time: form.turno2Inicio,
        turn_order: 2
      })
    }

    const payload = {
      work_date: form.data,
      location_id: form.localId,
      supervisor_store_id: form.supervisorLojaId,
      support_responsible_id: form.suporteResponsavelId,
      shifts
    }

    let result
    if (editingId) {
      result = await supabase
        .from('shift_schedules')
        .update(payload)
        .eq('id', editingId)
    } else {
      result = await supabase
        .from('shift_schedules')
        .insert(payload)
    }

    if (!result.error) {
      setForm({
        data: '', localId: '', supervisorLojaId: '', suporteResponsavelId: '',
        turno1Label: 'Manhã', turno1Inicio: '08:00', turno1Funcionarios: [],
        turno2Label: '', turno2Inicio: '', turno2Funcionarios: []
      })
      setEditingId(null)
      fetchData()
    }
  }

  const editEscala = (escala) => {
    setForm({
      data: escala.work_date,
      localId: escala.location_id,
      supervisorLojaId: escala.supervisor_store_id || '',
      suporteResponsavelId: escala.support_responsible_id || '',
      turno1Label: 'Manhã', // fetch from shifts
      turno1Inicio: '08:00',
      turno1Funcionarios: [],
      turno2Label: '',
      turno2Inicio: '',
      turno2Funcionarios: []
    })
    setEditingId(escala.id)
  }

  if (loading) return <div>Carregando escalas...</div>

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

      <main className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-slate-900 mb-12">Gerenciar Escalas</h1>

        {/* Form Nova/Editar Escala */}
        <div className="bg-white p-8 rounded-3xl shadow-lg border mb-12">
          <h2 className="text-2xl font-semibold mb-8">{editingId ? 'Editar Escala' : 'Nova Escala'}</h2>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Data</label>
                <input
                  type="date"
                  value={form.data}
                  onChange={(e) => setForm({...form, data: e.target.value})}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Local</label>
                <select
                  value={form.localId}
                  onChange={(e) => setForm({...form, localId: e.target.value})}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Selecione loja</option>
                  {locais.map(local => (
                    <option key={local.id} value={local.id}>{local.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Supervisor de loja</label>
                <select
                  value={form.supervisorLojaId}
                  onChange={(e) => setForm({...form, supervisorLojaId: e.target.value})}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Selecione</option>
                  {funcionarios.filter(f => ['Supervisor', 'Líder'].includes(f.cargo)).map(f => (
                    <option key={f.id} value={f.id}>{f.full_name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Suporte responsável</label>
                <select
                  value={form.suporteResponsavelId}
                  onChange={(e) => setForm({...form, suporteResponsavelId: e.target.value})}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Selecione</option>
                  {funcionarios.filter(f => ['Supervisor', 'Suporte'].includes(f.cargo)).map(f => (
                    <option key={f.id} value={f.id}>{f.full_name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-6">
              {/* Turno 1 */}
              <div className="p-6 bg-slate-50 rounded-2xl border">
                <h3 className="font-semibold mb-4">Turno 1 (obrigatório)</h3>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <input
                    type="text"
                    value={form.turno1Label}
                    onChange={(e) => setForm({...form, turno1Label: e.target.value})}
                    placeholder="Ex: Manhã"
                    className="px-4 py-3 border border-slate-300 rounded-xl"
                    required
                  />
                  <input
                    type="time"
                    value={form.turno1Inicio}
                    onChange={(e) => setForm({...form, turno1Inicio: e.target.value})}
                    className="px-4 py-3 border border-slate-300 rounded-xl"
                    required
                  />
                </div>
              </div>

              {/* Turno 2 opcional */}
              <div className="p-6 bg-slate-50 rounded-2xl border">
                <h3 className="font-semibold mb-4">Turno 2 (opcional)</h3>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={form.turno2Label}
                    onChange={(e) => setForm({...form, turno2Label: e.target.value})}
                    placeholder="Ex: Noite"
                    className="px-4 py-3 border border-slate-300 rounded-xl"
                  />
                  <input
                    type="time"
                    value={form.turno2Inicio}
                    onChange={(e) => setForm({...form, turno2Inicio: e.target.value})}
                    className="px-4 py-3 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>
            </div>
          </form>

          <div className="flex gap-4 mt-8">
            <button 
              type="button" 
              onClick={handleSubmit}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-4 px-8 rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all"
            >
              {editingId ? 'Atualizar Escala' : 'Criar Escala'}
            </button>
            {editingId && (
              <button 
                type="button" 
                onClick={() => setEditingId(null)}
                className="px-8 py-4 bg-slate-200 hover:bg-slate-300 text-slate-900 rounded-2xl font-semibold"
              >
                Cancelar
              </button>
            )}
          </div>
        </div>

        {/* Lista de escalas */}
        <div className="grid gap-6">
          {escalas.map((escala) => (
            <div key={escala.id} className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all border">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">{escala.work_locations.name}</h3>
                  <p className="text-slate-600 mt-1">{format(new Date(escala.work_date), 'dd/MM/yyyy', { locale: ptBR })}</p>
                </div>
                <button 
                  onClick={() => editEscala(escala)}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold"
                >
                  Editar
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                <div>
                  <span className="text-slate-500">Supervisor loja:</span>
                  <p className="font-semibold">{escala.supervisor_store?.full_name || '-'}</p>
                </div>
                <div>
                  <span className="text-slate-500">Suporte resp.:</span>
                  <p className="font-semibold">{escala.suporte_responsible?.full_name || '-'}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
