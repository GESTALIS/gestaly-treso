import { Shield, AlertTriangle } from 'lucide-react'
import { fmt } from '../lib/utils'

export default function PaiementsDirects({ chantiers }) {
  // Collecter tous les PD avec leurs infos
  const allPD = []
  chantiers?.forEach(ch => {
    ch.paiements_directs?.forEach(pd => {
      const plafond = (pd.montant_initial || 0) + (pd.avenants_pd?.reduce((s, a) => s + (a.montant || 0), 0) || 0)
      let consomme = 0
      ch.situations?.forEach(sit => {
        sit.situation_pd?.forEach(sp => {
          if (sp.paiement_direct_id === pd.id) consomme += sp.montant || 0
        })
      })
      const reste = plafond - consomme
      const pct = plafond > 0 ? (consomme / plafond) * 100 : 0
      allPD.push({
        ...pd,
        chantier: ch,
        plafond,
        consomme,
        reste,
        pct
      })
    })
  })

  const totalPlafond = allPD.reduce((s, pd) => s + pd.plafond, 0)
  const totalConsomme = allPD.reduce((s, pd) => s + pd.consomme, 0)
  const alertes = allPD.filter(pd => pd.pct >= 80)

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Paiements directs</h1>
          <p>Suivi DC4 / Cessions</p>
        </div>
      </div>

      <div className="grid grid-3" style={{ marginBottom: '1.5rem' }}>
        <div className="card stat-card">
          <div className="stat-card-icon" style={{ background: '#ede9fe' }}>
            <Shield size={20} color="#7c3aed" />
          </div>
          <span className="stat-card-label">Total plafonds</span>
          <span className="stat-card-value">{fmt(totalPlafond)}</span>
        </div>
        <div className="card stat-card">
          <span className="stat-card-label">Total consommé</span>
          <span className="stat-card-value" style={{ color: '#f59e0b' }}>{fmt(totalConsomme)}</span>
        </div>
        <div className="card stat-card">
          <div className="stat-card-icon" style={{ background: '#fee2e2' }}>
            <AlertTriangle size={20} color="#dc2626" />
          </div>
          <span className="stat-card-label">Alertes (&gt;80%)</span>
          <span className="stat-card-value" style={{ color: '#dc2626' }}>{alertes.length}</span>
        </div>
      </div>

      <div className="card">
        {allPD.length === 0 ? (
          <div className="empty-state">
            <Shield size={48} />
            <p>Aucun paiement direct</p>
            <p className="text-sm text-slate">Ajoutez des paiements directs depuis la fiche chantier</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Bénéficiaire</th>
                <th>Chantier</th>
                <th style={{ textAlign: 'center' }}>Type</th>
                <th style={{ textAlign: 'right' }}>Plafond</th>
                <th style={{ textAlign: 'right' }}>Consommé</th>
                <th style={{ textAlign: 'right' }}>Reste</th>
                <th style={{ textAlign: 'center' }}>%</th>
                <th style={{ width: 100 }}>Progression</th>
              </tr>
            </thead>
            <tbody>
              {allPD.map((pd, i) => (
                <tr key={i}>
                  <td className="font-semibold">{pd.beneficiaire}</td>
                  <td className="text-slate">{pd.chantier.nom}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={`badge ${pd.type === 'Sous-traitant' ? 'badge-purple' : 'badge-blue'}`}>
                      {pd.type}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }} className="font-semibold">{fmt(pd.plafond)}</td>
                  <td style={{ textAlign: 'right' }}>{fmt(pd.consomme)}</td>
                  <td style={{ textAlign: 'right', color: '#0891b2' }} className="font-semibold">{fmt(pd.reste)}</td>
                  <td style={{ textAlign: 'center', fontWeight: 600, color: pd.pct >= 80 ? '#dc2626' : pd.pct >= 50 ? '#f59e0b' : '#059669' }}>
                    {pd.pct.toFixed(0)}%
                  </td>
                  <td>
                    <div className="progress-bar">
                      <div 
                        className="progress-bar-fill" 
                        style={{ 
                          width: `${Math.min(100, pd.pct)}%`,
                          background: pd.pct >= 80 ? '#dc2626' : pd.pct >= 50 ? '#f59e0b' : '#059669'
                        }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
