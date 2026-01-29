import { Banknote, RefreshCw, Clock } from 'lucide-react'
import { fmt, fmtDate } from '../lib/utils'

export default function Avances({ chantiers }) {
  // Collecter toutes les avances
  const allAvances = []
  chantiers?.forEach(ch => {
    const avance = ch.avances?.[0]
    if (avance) {
      let resorbe = 0
      ch.situations?.forEach(sit => {
        if (sit.resorption) resorbe += sit.resorption
      })
      const reste = (avance.montant || 0) - resorbe
      const pct = avance.montant > 0 ? (resorbe / avance.montant) * 100 : 0
      allAvances.push({
        ...avance,
        chantier: ch,
        resorbe,
        reste,
        pct
      })
    }
  })

  const totalMontant = allAvances.reduce((s, a) => s + (a.montant || 0), 0)
  const totalResorbe = allAvances.reduce((s, a) => s + a.resorbe, 0)
  const totalReste = allAvances.reduce((s, a) => s + a.reste, 0)

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Avances chantiers</h1>
          <p>Suivi résorption</p>
        </div>
      </div>

      <div className="grid grid-3" style={{ marginBottom: '1.5rem' }}>
        <div className="card stat-card">
          <div className="stat-card-icon" style={{ background: '#dbeafe' }}>
            <Banknote size={20} color="#3b82f6" />
          </div>
          <span className="stat-card-label">Total avances</span>
          <span className="stat-card-value">{fmt(totalMontant)}</span>
        </div>
        <div className="card stat-card">
          <div className="stat-card-icon" style={{ background: '#d1fae5' }}>
            <RefreshCw size={20} color="#059669" />
          </div>
          <span className="stat-card-label">Total résorbé</span>
          <span className="stat-card-value" style={{ color: '#059669' }}>{fmt(totalResorbe)}</span>
        </div>
        <div className="card stat-card">
          <div className="stat-card-icon" style={{ background: '#ffedd5' }}>
            <Clock size={20} color="#f59e0b" />
          </div>
          <span className="stat-card-label">Reste à résorber</span>
          <span className="stat-card-value" style={{ color: '#f59e0b' }}>{fmt(totalReste)}</span>
        </div>
      </div>

      <div className="card">
        {allAvances.length === 0 ? (
          <div className="empty-state">
            <Banknote size={48} />
            <p>Aucune avance</p>
            <p className="text-sm text-slate">Ajoutez des avances depuis la fiche chantier</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Chantier</th>
                <th style={{ textAlign: 'right' }}>Montant</th>
                <th style={{ textAlign: 'center' }}>Taux</th>
                <th style={{ textAlign: 'right' }}>Résorbé</th>
                <th style={{ textAlign: 'right' }}>Reste</th>
                <th style={{ textAlign: 'center' }}>Encaissé le</th>
                <th style={{ width: 150 }}>Progression</th>
              </tr>
            </thead>
            <tbody>
              {allAvances.map((av, i) => (
                <tr key={i}>
                  <td className="font-semibold">{av.chantier.nom}</td>
                  <td style={{ textAlign: 'right' }} className="font-semibold">{fmt(av.montant)}</td>
                  <td style={{ textAlign: 'center' }}>{av.taux_resorption}%</td>
                  <td style={{ textAlign: 'right', color: '#059669' }}>{fmt(av.resorbe)}</td>
                  <td style={{ textAlign: 'right', color: '#f59e0b' }} className="font-semibold">{fmt(av.reste)}</td>
                  <td style={{ textAlign: 'center' }} className="text-slate">{fmtDate(av.date_encaissement)}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div className="progress-bar" style={{ flex: 1 }}>
                        <div 
                          className="progress-bar-fill" 
                          style={{ width: `${Math.min(100, av.pct)}%`, background: '#059669' }}
                        />
                      </div>
                      <span className="text-xs font-semibold" style={{ width: 40 }}>{av.pct.toFixed(0)}%</span>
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
