import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { Wallet, TrendingUp, TrendingDown, Save, ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react'
import { fmt, MDATA } from '../lib/utils'

export default function Tresorerie({ entreprise, setEntreprise, chantiers, charges, chargesMensuelles, encaissementsDivers }) {
  const [soldeInitial, setSoldeInitial] = useState(entreprise?.solde_initial || 0)
  const [seuilAlerte, setSeuilAlerte] = useState(entreprise?.seuil_alerte || 20000)
  const [saving, setSaving] = useState(false)
  const [viewStart, setViewStart] = useState(12) // Janvier 2026

  const vm = MDATA.slice(viewStart, viewStart + 6) // 6 mois visibles

  // Sauvegarder paramètres
  const saveParams = async () => {
    setSaving(true)
    await supabase.from('entreprise').update({
      solde_initial: Number(soldeInitial),
      seuil_alerte: Number(seuilAlerte)
    }).eq('id', entreprise.id)
    setEntreprise({ ...entreprise, solde_initial: Number(soldeInitial), seuil_alerte: Number(seuilAlerte) })
    setSaving(false)
    alert('Paramètres sauvegardés !')
  }

  // Calculer encaissements par mois
  const getEncaissements = (mois) => {
    let prevu = 0, reel = 0

    // Avances
    chantiers?.forEach(ch => {
      const avance = ch.avances?.[0]
      if (avance?.date_encaissement?.startsWith(mois)) {
        prevu += avance.montant || 0
        reel += avance.montant || 0
      }
    })

    // Situations
    chantiers?.forEach(ch => {
      ch.situations?.forEach(sit => {
        // Prévu
        if (sit.mois_enc_prevu === mois) {
          prevu += sit.prevu || 0
        }
        // Réel
        if (sit.date_enc_reelle?.startsWith(mois)) {
          reel += sit.net || 0
        }
      })
    })

    // Encaissements divers
    encaissementsDivers?.forEach(ed => {
      if (ed.mois === mois) {
        prevu += ed.prevu || 0
        if (ed.reel != null) reel += ed.reel
      }
    })

    return { prevu, reel }
  }

  // Calculer décaissements par mois
  const getDecaissements = (mois) => {
    let prevu = 0, reel = 0

    charges?.forEach(c => {
      const cm = chargesMensuelles?.find(m => m.charge_id === c.id && m.mois === mois)
      prevu += (cm?.prevu ?? (c.type === 'fixe' ? c.montant_defaut : 0)) || 0
      if (cm?.reel != null) reel += cm.reel
    })

    return { prevu, reel }
  }

  // Calculer trésorerie cumulée
  const getTresorerie = () => {
    const result = {}
    let soldePrev = Number(soldeInitial)

    MDATA.forEach(m => {
      const enc = getEncaissements(m.key)
      const dec = getDecaissements(m.key)
      const varP = enc.prevu - dec.prevu
      const hasReel = enc.reel > 0 || dec.reel > 0
      
      result[m.key] = {
        encPrevu: enc.prevu,
        encReel: enc.reel,
        decPrevu: dec.prevu,
        decReel: dec.reel,
        varPrevu: varP,
        varReel: hasReel ? enc.reel - dec.reel : null,
        soldeDebut: soldePrev,
        soldeFin: soldePrev + varP
      }
      soldePrev = result[m.key].soldeFin
    })

    return result
  }

  const treso = getTresorerie()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Trésorerie</h1>
          <p>Solde prévisionnel mensuel</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: '0.5rem', padding: '0.25rem' }}>
          <button 
            onClick={() => setViewStart(Math.max(0, viewStart - 1))} 
            className="btn btn-sm"
            disabled={viewStart === 0}
            style={{ padding: '0.5rem' }}
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm" style={{ minWidth: '100px', textAlign: 'center' }}>{vm[0]?.full}</span>
          <button 
            onClick={() => setViewStart(Math.min(18, viewStart + 1))} 
            className="btn btn-sm"
            style={{ padding: '0.5rem' }}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Tableau trésorerie */}
      <div className="card" style={{ marginBottom: '1.5rem', overflow: 'auto' }}>
        <table>
          <thead>
            <tr>
              <th style={{ minWidth: 160 }}>Libellé</th>
              {vm.map(m => (
                <th key={m.key} style={{ textAlign: 'center', minWidth: 100 }}>{m.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* Encaissements */}
            <tr style={{ background: '#f0fdf4' }}>
              <td style={{ fontWeight: 600, color: '#059669' }}>
                <TrendingDown size={16} style={{ display: 'inline', marginRight: 8, verticalAlign: 'middle' }} />
                Encaissements
              </td>
              {vm.map(m => (
                <td key={m.key} style={{ textAlign: 'center', color: '#059669', fontWeight: 500 }}>
                  {fmt(treso[m.key]?.encPrevu)}
                </td>
              ))}
            </tr>

            {/* Décaissements */}
            <tr style={{ background: '#fef2f2' }}>
              <td style={{ fontWeight: 600, color: '#dc2626' }}>
                <TrendingUp size={16} style={{ display: 'inline', marginRight: 8, verticalAlign: 'middle' }} />
                Décaissements
              </td>
              {vm.map(m => (
                <td key={m.key} style={{ textAlign: 'center', color: '#dc2626', fontWeight: 500 }}>
                  {fmt(treso[m.key]?.decPrevu)}
                </td>
              ))}
            </tr>

            {/* Variation */}
            <tr>
              <td style={{ fontWeight: 500 }}>Variation</td>
              {vm.map(m => {
                const v = treso[m.key]?.varPrevu
                return (
                  <td key={m.key} style={{ textAlign: 'center', fontWeight: 500, color: v >= 0 ? '#059669' : '#dc2626' }}>
                    {v >= 0 ? '+' : ''}{fmt(v)}
                  </td>
                )
              })}
            </tr>

            {/* Solde fin */}
            <tr style={{ background: '#ecfeff' }}>
              <td style={{ fontWeight: 700, color: '#0891b2' }}>Solde fin de mois</td>
              {vm.map(m => {
                const s = treso[m.key]?.soldeFin
                const isAlert = s < seuilAlerte
                return (
                  <td key={m.key} style={{ textAlign: 'center', fontWeight: 700, color: isAlert ? '#dc2626' : '#0891b2' }}>
                    {fmt(s)}
                    {isAlert && <AlertTriangle size={14} style={{ marginLeft: 4, verticalAlign: 'middle' }} />}
                  </td>
                )
              })}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Paramètres et résumé */}
      <div className="grid grid-2">
        <div className="card">
          <h3 style={{ fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Wallet size={20} color="#0891b2" /> Paramètres
          </h3>
          <div className="form-group">
            <label>Solde initial (€)</label>
            <input 
              type="number" 
              value={soldeInitial} 
              onChange={e => setSoldeInitial(e.target.value)} 
            />
          </div>
          <div className="form-group">
            <label>Seuil d'alerte (€)</label>
            <input 
              type="number" 
              value={seuilAlerte} 
              onChange={e => setSeuilAlerte(e.target.value)} 
            />
          </div>
          <button className="btn btn-primary" onClick={saveParams} disabled={saving}>
            <Save size={16} /> {saving ? 'Sauvegarde...' : 'Sauvegarder'}
          </button>
        </div>

        <div className="card">
          <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Résumé période</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid #e2e8f0' }}>
            <span style={{ color: '#64748b' }}>Total encaissements</span>
            <span style={{ fontWeight: 600, color: '#059669' }}>
              {fmt(vm.reduce((s, m) => s + (treso[m.key]?.encPrevu || 0), 0))}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid #e2e8f0' }}>
            <span style={{ color: '#64748b' }}>Total décaissements</span>
            <span style={{ fontWeight: 600, color: '#dc2626' }}>
              {fmt(vm.reduce((s, m) => s + (treso[m.key]?.decPrevu || 0), 0))}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid #e2e8f0' }}>
            <span style={{ color: '#64748b' }}>Variation période</span>
            <span style={{ fontWeight: 600, color: vm.reduce((s, m) => s + (treso[m.key]?.varPrevu || 0), 0) >= 0 ? '#059669' : '#dc2626' }}>
              {fmt(vm.reduce((s, m) => s + (treso[m.key]?.varPrevu || 0), 0))}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0' }}>
            <span style={{ fontWeight: 500 }}>Solde fin période</span>
            <span style={{ fontWeight: 700, color: '#0891b2', fontSize: '1.25rem' }}>
              {fmt(treso[vm[vm.length - 1]?.key]?.soldeFin)}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
