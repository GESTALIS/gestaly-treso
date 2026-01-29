import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Plus, CreditCard, Trash2, ChevronLeft, ChevronRight, TrendingUp } from 'lucide-react'
import Modal from '../components/Modal'
import { fmt, MDATA } from '../lib/utils'

export default function Charges({ charges, chargesMensuelles, setChargesMensuelles, reload }) {
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ nom: '', type: 'variable', montant_defaut: 0 })
  const [viewStart, setViewStart] = useState(12) // Commence à janvier 2026

  const vm = MDATA.slice(viewStart, viewStart + 4) // 4 mois visibles
  const chargesFixes = charges.filter(c => c.type === 'fixe')
  const chargesVariables = charges.filter(c => c.type === 'variable')

  // Sauvegarder une charge mensuelle
  const saveChargeMensuelle = async (chargeId, mois, field, value) => {
    const existing = chargesMensuelles.find(cm => cm.charge_id === chargeId && cm.mois === mois)
    
    if (existing) {
      await supabase.from('charges_mensuelles').update({ [field]: value }).eq('id', existing.id)
      setChargesMensuelles(prev => prev.map(cm => 
        cm.id === existing.id ? { ...cm, [field]: value } : cm
      ))
    } else {
      const charge = charges.find(c => c.id === chargeId)
      const newData = {
        charge_id: chargeId,
        mois,
        prevu: field === 'prevu' ? value : (charge?.type === 'fixe' ? charge.montant_defaut : 0),
        reel: field === 'reel' ? value : null,
        commentaire: field === 'commentaire' ? value : null
      }
      const { data } = await supabase.from('charges_mensuelles').insert(newData).select().single()
      if (data) {
        setChargesMensuelles(prev => [...prev, data])
      }
    }
  }

  // Ajouter une nouvelle charge
  const saveCharge = async () => {
    await supabase.from('charges').insert({
      nom: form.nom,
      type: form.type,
      montant_defaut: Number(form.montant_defaut) || 0
    })
    setShowModal(false)
    setForm({ nom: '', type: 'variable', montant_defaut: 0 })
    reload()
  }

  // Supprimer une charge
  const deleteCharge = async (id) => {
    if (confirm('Supprimer cette charge ?')) {
      await supabase.from('charges').delete().eq('id', id)
      reload()
    }
  }

  // Obtenir valeur charge mensuelle
  const getCM = (chargeId, mois) => {
    const cm = chargesMensuelles.find(c => c.charge_id === chargeId && c.mois === mois)
    const charge = charges.find(c => c.id === chargeId)
    return {
      prevu: cm?.prevu ?? (charge?.type === 'fixe' ? charge.montant_defaut : 0),
      reel: cm?.reel ?? null,
      commentaire: cm?.commentaire ?? ''
    }
  }

  // Calculer totaux
  const getTotaux = (mois, type = null) => {
    let totalPrevu = 0, totalReel = 0
    const chargesList = type ? charges.filter(c => c.type === type) : charges
    chargesList.forEach(c => {
      const cm = getCM(c.id, mois)
      totalPrevu += cm.prevu || 0
      totalReel += cm.reel || 0
    })
    return { totalPrevu, totalReel, ecart: totalPrevu - totalReel }
  }

  const ChargeTable = ({ title, icon, items, color }) => (
    <div className="card">
      <div className="card-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {icon}
          <h3 style={{ fontWeight: 600 }}>{title}</h3>
          <span className="badge badge-slate">{items.length}</span>
        </div>
      </div>
      
      {/* En-tête avec navigation */}
      <div style={{ display: 'grid', gridTemplateColumns: '180px repeat(4, 1fr) 40px', gap: '0.5rem', padding: '0.75rem 1rem', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
        <div className="text-xs font-semibold text-slate">Charge</div>
        {vm.map(m => (
          <div key={m.key} style={{ textAlign: 'center' }}>
            <div className="text-xs font-semibold">{m.label}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2px', marginTop: '4px' }}>
              <span className="text-xs text-slate">P</span>
              <span className="text-xs text-slate">R</span>
              <span className="text-xs text-slate">É</span>
              <span className="text-xs text-slate">C</span>
            </div>
          </div>
        ))}
        <div></div>
      </div>

      {/* Lignes */}
      {items.length === 0 ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Aucune charge</div>
      ) : (
        items.map(c => (
          <div key={c.id} style={{ display: 'grid', gridTemplateColumns: '180px repeat(4, 1fr) 40px', gap: '0.5rem', padding: '0.5rem 1rem', borderBottom: '1px solid #f1f5f9', alignItems: 'center' }}>
            <div className="font-semibold text-sm">{c.nom}</div>
            {vm.map(m => {
              const cm = getCM(c.id, m.key)
              const ecart = cm.reel != null ? cm.prevu - cm.reel : null
              return (
                <div key={m.key} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px' }}>
                  <input
                    type="number"
                    className="input-sm"
                    value={cm.prevu || ''}
                    onChange={e => saveChargeMensuelle(c.id, m.key, 'prevu', Number(e.target.value) || 0)}
                    onFocus={e => e.target.select()}
                    style={{ padding: '4px', fontSize: '11px' }}
                  />
                  <input
                    type="number"
                    className="input-sm"
                    value={cm.reel ?? ''}
                    onChange={e => saveChargeMensuelle(c.id, m.key, 'reel', e.target.value === '' ? null : Number(e.target.value))}
                    onFocus={e => e.target.select()}
                    style={{ padding: '4px', fontSize: '11px', background: '#f8fafc' }}
                    placeholder="-"
                  />
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: '10px', color: ecart > 0 ? '#059669' : ecart < 0 ? '#dc2626' : '#94a3b8' }}>
                      {ecart != null ? (ecart > 0 ? '+' : '') + (ecart / 1000).toFixed(1) + 'k' : '-'}
                    </span>
                  </div>
                  <input
                    type="text"
                    className="input-sm"
                    value={cm.commentaire || ''}
                    onChange={e => saveChargeMensuelle(c.id, m.key, 'commentaire', e.target.value)}
                    style={{ padding: '4px', fontSize: '10px' }}
                    placeholder="..."
                  />
                </div>
              )
            })}
            <button
              onClick={() => deleteCharge(c.id)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.25rem' }}
            >
              <Trash2 size={14} color="#94a3b8" />
            </button>
          </div>
        ))
      )}

      {/* Totaux */}
      {items.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '180px repeat(4, 1fr) 40px', gap: '0.5rem', padding: '0.75rem 1rem', background: '#f1f5f9', fontWeight: 600 }}>
          <div className="text-sm">Total</div>
          {vm.map(m => {
            const tot = getTotaux(m.key, items[0]?.type)
            return (
              <div key={m.key} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px', fontSize: '11px' }}>
                <span style={{ textAlign: 'right' }}>{(tot.totalPrevu / 1000).toFixed(1)}k</span>
                <span style={{ textAlign: 'right' }}>{tot.totalReel > 0 ? (tot.totalReel / 1000).toFixed(1) + 'k' : '-'}</span>
                <span style={{ textAlign: 'center', color: tot.ecart > 0 ? '#059669' : tot.ecart < 0 ? '#dc2626' : '#64748b' }}>
                  {tot.totalReel > 0 ? (tot.ecart > 0 ? '+' : '') + (tot.ecart / 1000).toFixed(1) + 'k' : '-'}
                </span>
                <span></span>
              </div>
            )
          })}
          <div></div>
        </div>
      )}
    </div>
  )

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Charges</h1>
          <p>Gestion des décaissements • Prévu / Réel / Écart / Commentaire</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: '0.5rem', padding: '0.25rem' }}>
            <button 
              onClick={() => setViewStart(Math.max(0, viewStart - 1))} 
              className="btn btn-sm"
              disabled={viewStart === 0}
              style={{ padding: '0.5rem' }}
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm" style={{ minWidth: '80px', textAlign: 'center' }}>{vm[0]?.label} {vm[0]?.year}</span>
            <button 
              onClick={() => setViewStart(Math.min(20, viewStart + 1))} 
              className="btn btn-sm"
              style={{ padding: '0.5rem' }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={20} /> Ajouter
          </button>
        </div>
      </div>

      <ChargeTable 
        title="Charges récurrentes (fixes)" 
        icon={<CreditCard size={20} color="#3b82f6" />}
        items={chargesFixes}
        color="#3b82f6"
      />

      <ChargeTable 
        title="Charges variables" 
        icon={<TrendingUp size={20} color="#f59e0b" />}
        items={chargesVariables}
        color="#f59e0b"
      />

      {/* Modal ajout charge */}
      {showModal && (
        <Modal title="Nouvelle charge" onClose={() => setShowModal(false)}>
          <div className="modal-body">
            <div className="form-group">
              <label>Nom *</label>
              <input type="text" value={form.nom} onChange={e => setForm({...form, nom: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Type</label>
              <select value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                <option value="fixe">Récurrente (fixe)</option>
                <option value="variable">Variable</option>
              </select>
            </div>
            <div className="form-group">
              <label>Montant défaut (€)</label>
              <input type="number" value={form.montant_defaut} onChange={e => setForm({...form, montant_defaut: e.target.value})} />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
            <button className="btn btn-primary" onClick={saveCharge}>Ajouter</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
