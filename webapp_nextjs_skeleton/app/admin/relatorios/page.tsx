"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Logo } from '@/components/Logo'

export default function RelatoriosPage() {
  const [stats, setStats] = useState({
    totalFuncionarios: 0,
    locaisAtivos: 0,
    escalasAtivas: 0,
    confirmacoesHoje: 0
  })
  const [relatorio, setRelatorio] = useState([])
  const [loading, setLoading] = useState(false)
  const [filtro, setFiltro] = useState('todos')

  const fetchStats = async () => {
    const [funcs, locais, escalasHoje] = await Promise.all([
      supabase.from('profiles').select('count').eq('active', true),
      supabase.from('work_locations').select('count').eq('active', true),
      supabase.from('shift_assignments')
        .select('count')
        .eq('response', 'Confirmada')
        .gte('response_at', new Date().toISOString().split('T')[0])
    ])

    setStats({
      totalFuncionarios: funcs.data?.[0].count || 0,
      locaisAtivos: locais.data?.[0].count || 0,
      escalasAtivas: 0, // calculate later
      confirmacoesHoje: escalasHoje.data?.[0].count || 0
    })
  }

  const fetchRelatorio = async () => {
    setLoading(true)
    let query = supabase
      .from('shift_schedules')
      .select(`
        *,
        work_locations(name),
        supervisor_store:supervisor_store_id(full_name, cargo),
        support_responsible:support_responsible_id(full_name, cargo),
        shift_turns (
          *,
          shift_assignments (
            *,
            profiles(full_name)
          )
        )
      `)
      .eq('status', 'ativo')
      .order('work_date', { ascending: false })

    if (filtro !== 'todos') {
      query = query.eq('work_locations.name', filtro)
    }

    const { data } = await query.limit(100)
    setRelatorio(data || [])
    setLoading(false)
  }

  const exportCSV = () => {
    const headers = ['Data', 'Local', 'Supervisor Loja', 'Suporte Resp.', 'Turnos', 'Status']
    const rows = relatorio.map(escala => [
      escala.work_date,
      escala.work_locations?.name || '',
      escala.supervisor_store?.full_name || '',
      escala.support_responsible?.full_name || '',
      escala.shift_turns.map(t => `${t.label} (${t.start_time})`).join(', '),
      'Ver detalhes'
    ])

    const csv = [headers, ...rows].map(row => row.join(';')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `relatorio_escalas_${new Date().toISOString().slice(0,10)}.csv`
    link.click()
  }

  useEffect(() => {
    fetchStats()
    fetchRelatorio()
  }, [filtro])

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
        <div className="mb-12">
          <h1 className="text-3xl font-bold text-slate-900 mb-4">Relatórios</h1>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-8 rounded-2xl shadow-lg text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">{stats.totalFuncionarios}</div>
              <div className="text-sm text-slate-600 uppercase tracking-wide">Funcionários</div>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-lg text-center">
              <div className="text-3xl font-bold text-emerald-600 mb-2">{stats.locaisAtivos}</div>
              <div className="text-sm text-slate-600 uppercase tracking-wide">Locais ativos</div>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-lg text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">{stats.escalasAtivas}</div>
              <div className="text-sm text-slate-600 uppercase tracking-wide">Escalas ativas</div>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-lg text-center">
              <div className="text-3xl font-bold text-orange-600 mb-2">{stats.confirmacoesHoje}</div>
              <div className="text-sm text-slate-600 uppercase tracking-wide">Confirmações hoje</div>
            </div>
          </div>

          {/* Filtros e Export */}
          <div className="bg-white p-8 rounded-2xl shadow-lg border mb-8 flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
            <div className="flex gap-4 flex-1">
              <select 
                value={filtro} 
                onChange={(e) => setFiltro(e.target.value)}
                className="px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 flex-1"
              >
                <option value="todos">Todas as lojas</option>
                {/* locais list will be dynamic */}
              </select>
              <button 
                onClick={fetchRelatorio}
                disabled={loading}
                className="px-8 py-3 bg-slate-200 hover:bg-slate-300 disabled:opacity-50 text-slate-900 rounded-xl font-semibold"
              >
                {loading ? 'Carregando...' : 'Atualizar'}
              </button>
            </div>
            <button 
              onClick={exportCSV}
              className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all whitespace-nowrap"
            >
              📥 Exportar CSV
            </button>
          </div>
        </div>

        {/* Tabela Relatório */}
        <div className="bg-white rounded-3xl shadow-2xl border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-slate-50 to-slate-100">
                <tr>
                  <th className="text-left p-6 font-semibold text-slate-900 border-b">Data</th>
                  <th className="text-left p-6 font-semibold text-slate-900 border-b">Local</th>
                  <th className="text-left p-6 font-semibold text-slate-900 border-b">Supervisor Loja</th>
                  <th className="text-left p-6 font-semibold text-slate-900 border-b">Suporte Resp.</th>
                  <th className="text-left p-6 font-semibold text-slate-900 border-b">Turnos</th>
                  <th className="text-left p-6 font-semibold text-slate-900 border-b">Confirmações</th>
                  <th className="text-right p-6 font-semibold text-slate-900 border-b">Ações</th>
                </tr>
              </thead>
              <tbody>
                {relatorio.map((escala) => (
                  <tr key={escala.id} className="border-b hover:bg-slate-50">
                    <td className="p-6 font-medium">{escala.work_date}</td>
                    <td className="p-6">{escala.work_locations?.name}</td>
                    <td className="p-6">{escala.supervisor_store?.full_name || '-'}</td>
                    <td className="p-6">{escala.support_responsible?.full_name || '-'}</td>
                    <td className="p-6">
                      {escala.shift_turns.map(turno => (
                        <div key={turno.id} className="mb-1">
                          <span className="font-semibold">{turno.label}</span> {turno.start_time}
                        </div>
                      ))}
                    </td>
                    <td className="p-6">
                      {escala.shift_turns.reduce((acc, turno) => {
                        const confirmados = turno.shift_assignments?.filter(a => a.response === 'Confirmada') || []
                        return acc + confirmados.length
                      }, 0)} / {escala.shift_turns.reduce((acc, turno) => acc + (turno.shift_assignments?.length || 0), 0)}
                    </td>
                    <td className="p-6">
                      <a href={`/admin/escalas/${escala.id}`} className="text-blue-600 hover:text-blue-800 font-semibold">
                        Ver detalhes
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  )
}
