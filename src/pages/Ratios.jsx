import { Target, Clock, TrendingUp, PiggyBank, TrendingDown, AlertTriangle } from 'lucide-react'
import { fmt, diffJours, TODAY } from '../lib/utils'

export default function Ratios({ chantiers, charges, entreprise }) {
  // Calculs
  const solde = entreprise?.solde_initial || 0
  const chargesFixes = charges?.filter(c => c.type === 'fixe').reduce((s, c) => s + (c.montant_defaut || 0), 0) || 0

  // Total CA (marché + avenants)
  const totalCA = chantiers?.reduce((s, ch) => {
    return s + (ch.marche_ht || 0) + (ch.avenants_marche?.reduce((sa, a) => sa + (a.montant || 0), 0) || 0)
  }, 0) || 0

  // Total encaissé
  const totalEncaisse = chantiers?.reduce((s, ch) => {
    return s + (ch.situations?.reduce((ss, sit) => {
      return ss + (sit.date_enc_reelle ? (sit.net || 0) : 0)
    }, 0) || 0)
  }, 0) || 0

  // Créances en cours (BFR simplifié)
  const creances = []
  chantiers?.forEach(ch => {
    ch.situations?.forEach(sit => {
      if (sit.date_facture && !sit.date_enc_reelle) {
        creances.push({
          montant: sit.net || sit.prevu || 0,
          dateFact: sit.date_facture,
          echeance: sit.date_echeance || sit.date_facture
        })
      }
    })
  })
  const bfr = creances.reduce((s, c) => s + c.montant, 0)

  // Délai moyen encaissement
  const delaiMoyen = creances.length > 0
    ? Math.round(creances.reduce((s, c) => s + Math.max(0, diffJours(TODAY, c.dateFact)), 0) / creances.length)
    : 0

  // Taux de recouvrement
  const tauxRecouv = totalCA > 0 ? ((totalEncaisse / totalCA) * 100).toFixed(1) : 0

  // Couverture (autonomie)
  const couverture = chargesFixes > 0 ? (solde / chargesFixes).toFixed(1) : '∞'

  // Taux de charges
  const tauxCharges = totalCA > 0 ? ((chargesFixes * 12 / totalCA) * 100).toFixed(1) : 0

  // Factures en retard
  const facturesRetard = creances.filter(c => diffJours(TODAY, c.echeance) > 0)
  const nbRetard = facturesRetard.length
  const montantRetard = facturesRetard.reduce((s, c) => s + c.montant, 0)

  const ratios = [
    {
      icon: Target,
      color: '#0891b2',
      bg: '#cffafe',
      value: fmt(bfr),
      label: 'BFR simplifié',
      desc: 'Créances clients en cours'
    },
    {
      icon: Clock,
      color: '#f59e0b',
      bg: '#fef3c7',
      value: `${delaiMoyen} jours`,
      label: 'Délai moyen encaissement',
      desc: 'Sur factures en cours'
    },
    {
      icon: TrendingUp,
      color: '#059669',
      bg: '#d1fae5',
      value: `${tauxRecouv}%`,
      label: 'Taux de recouvrement',
      desc: 'Encaissé / CA total'
    },
    {
      icon: PiggyBank,
      color: '#3b82f6',
      bg: '#dbeafe',
      value: `${couverture} mois`,
      label: 'Couverture charges fixes',
      desc: 'Autonomie financière'
    },
    {
      icon: TrendingDown,
      color: '#dc2626',
      bg: '#fee2e2',
      value: `${tauxCharges}%`,
      label: 'Taux de charges',
      desc: 'Charges fixes / CA annuel'
    },
    {
      icon: AlertTriangle,
      color: '#f59e0b',
      bg: '#fef3c7',
      value: nbRetard.toString(),
      label: 'Factures en retard',
      desc: fmt(montantRetard) + ' à recouvrer'
    }
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Ratios financiers</h1>
          <p>Indicateurs clés de performance</p>
        </div>
      </div>

      <div className="grid grid-3">
        {ratios.map((r, i) => (
          <div key={i} className="card">
            <div className="stat-card-icon" style={{ background: r.bg, marginBottom: '1rem' }}>
              <r.icon size={24} color={r.color} />
            </div>
            <p style={{ fontSize: '1.875rem', fontWeight: 700, color: r.color }}>{r.value}</p>
            <p style={{ color: '#64748b', marginTop: '0.5rem' }}>{r.label}</p>
            <p style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{r.desc}</p>
          </div>
        ))}
      </div>

      {/* Explications */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Comprendre les ratios</h3>
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div>
            <p className="font-semibold">BFR (Besoin en Fonds de Roulement)</p>
            <p className="text-sm text-slate">Montant total des factures émises mais pas encore encaissées. Plus ce montant est élevé, plus vous avez besoin de trésorerie pour fonctionner.</p>
          </div>
          <div>
            <p className="font-semibold">Délai moyen d'encaissement</p>
            <p className="text-sm text-slate">Nombre de jours moyen entre l'émission d'une facture et aujourd'hui. Objectif : le plus court possible.</p>
          </div>
          <div>
            <p className="font-semibold">Taux de recouvrement</p>
            <p className="text-sm text-slate">Pourcentage du chiffre d'affaires déjà encaissé. 100% = tout est payé.</p>
          </div>
          <div>
            <p className="font-semibold">Couverture charges fixes</p>
            <p className="text-sm text-slate">Nombre de mois pendant lesquels vous pouvez payer vos charges fixes avec votre trésorerie actuelle.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
