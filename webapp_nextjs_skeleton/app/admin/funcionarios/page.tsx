"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Logo } from '@/components/Logo'

const cargos = ['Funcionário', 'Supervisor', 'Suporte', 'Conferente', 'Líder']

export default function FuncionariosPage() {
  const [funcionarios, setFuncionarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ nome: '', cpf: '', cargo: '' })
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    fetchFuncionarios()
  }, [])

  const fetchFuncionarios = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'funcionario')
      .order('full_name')
    setFuncionarios(data || [])
    setLoading(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (editingId) {
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: form.nome, cpf: form.cpf.replace(/[^0-9]/g, ''), cargo: form.cargo })
        .eq('id', editingId)
      setEditingId(null)
    } else {
      const { error } = await supabase
        .from('profiles')
        .insert({ full_name: form.nome, cpf: form.cpf.replace(/[^0-9]/g, ''), cargo: form.cargo, role: 'funcionario' })
    }

    if (!error) {
      setForm({ nome: '', cpf: '', cargo: '' })
      fetchFuncionarios()
    }
  }

  const editFuncionario = (funcionario) => {
    setForm({ nome: funcionario.full_name, cpf: funcionario.cpf, cargo: funcionario.cargo })
    setEditingId(funcionario.id)
  }

  const deleteFuncionario = async (id) => {
    if (confirm('Confirmar exclusão?')) {
      await supabase.from('profiles').delete().eq('id', id)
      fetchFuncionarios()
    }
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

      <main className="max-w-6xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-slate-900 mb-12">Cadastro de Funcionários</h1>

        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl shadow-lg border mb-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Nome completo</label>
              <input
                type="text"
                value={form.nome}
                onChange={(e) => setForm({...form, nome: e.target.value})}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">CPF</label>
              <input
                type="text"
                value={form.cpf}
                onChange={(e) => setForm({...form, cpf: e.target.value})}
                placeholder="000.000.000-00"
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Cargo</label>
              <select
                value={form.cargo}
                onChange={(e) => setForm({...form, cargo: e.target.value})}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Selecione</option>
                {cargos.map(cargo => (
                  <option key={cargo} value={cargo}>{cargo}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-4 mt-8">
            <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl font-semibold shadow-lg">
              {editingId ? 'Atualizar' : 'Cadastrar'}
            </button>
            {editingId && (
              <button 
                type="button" 
                onClick={() => {setEditingId(null); setForm({nome:'',cpf:'',cargo:''})}}
                className="px-6 py-3 bg-slate-200 hover:bg-slate-300 text-slate-900 rounded-xl font-semibold"
              >
                Cancelar
              </button>
            )}
          </div>
        </form>

        <div className="bg-white rounded-2xl shadow-lg border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b">
                <th className="text-left p-6 font-semibold text-slate-900">Nome</th>
                <th className="text-left p-6 font-semibold text-slate-900">CPF</th>
                <th className="text-left p-6 font-semibold text-slate-900">Cargo</th>
                <th className="text-right p-6 font-semibold text-slate-900">Ações</th>
              </tr>
            </thead>
            <tbody>
              {funcionarios.map((func) => (
                <tr key={func.id} className="border-t hover:bg-slate-50">
                  <td className="p-6 font-medium text-slate-900">{func.full_name}</td>
                  <td className="p-6">{func.cpf}</td>
                  <td className="p-6">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      func.cargo === 'Supervisor' ? 'bg-blue-100 text-blue-800' :
                      func.cargo === 'Suporte' ? 'bg-green-100 text-green-800' :
                      'bg-slate-100 text-slate-800'
                    }`}>
                      {func.cargo}
                    </span>
                  </td>
                  <td className="p-6">
                    <div className="flex gap-2 justify-end">
                      <button 
                        onClick={() => editFuncionario(func)}
                        className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                      >
                        Editar
                      </button>
                      <button 
                        onClick={() => deleteFuncionario(func.id)}
                        className="text-red-600 hover:text-red-800 font-medium text-sm"
                      >
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
