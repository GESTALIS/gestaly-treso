import { fmt, fmtDate, MDATA, TODAY, diffJours } from '../lib/utils'
import { Wallet, TrendingDown, TrendingUp, AlertTriangle, Sun, Cloud, CloudRain, CloudLightning, PiggyBank, HardHat, Shield, Bell } from 'lucide-react'

export default function Dashboard({ entreprise, chantiers, charges, chargesMensuelles }) {
  // Calculs
  const soldeInitial = entreprise?.solde_initial || 0
  const seuil = entreprise?.seuil_alerte || 20000
  
  // Charges fixes mensuelles
  const chargesFixes = charges?.filter(c => c.type === 'fixe').reduce((s, c) => s + (c.montant_defaut || 0), 0) || 0
  
  // Autonomie
  const autonomie = chargesFixes > 0 ? (soldeInitial / chargesFixes).toFixed(1) : '∞'
  
  // Paiements directs
  const totalPD = chantiers?.reduce((acc, ch) => acc + (ch.paiements_directs?.length || 0), 0) || 0
  
  // Créances en retard
  const creancesRetard = []
  chantiers?.forEach(ch => {
    ch.situations?.forEach(sit => {
      if (sit.date_facture && !sit.date_enc_reelle) {
        const echeance = sit.date_echeance || sit.date_facture
        const retard = diffJours(TODAY, echeance)
        if (retard > 0) {
          creancesRetard.push({
            ...sit,
            chantier: ch,
            retard,
            montant: sit.net || sit.prevu || 0
          })
        }
      }
    })
  })
  const totalRetard = creancesRetard.reduce((s, c) => s + c.montant, 0)
  
  // Encaissements/Décaissements du mois en cours
  const moisCourant = TODAY.slice(0, 7)
  let encMois = 0
  let decMois = 0
  
  // Encaissements
  chantiers?.forEach(ch => {
    // Avances
    if (ch.avances?.[0]?.date_encaissement?.startsWith(moisCourant)) {
      encMois += ch.avances[0].montant || 0
    }
    // Situations
    ch.situations?.forEach(sit => {
      if (sit.mois_enc_prevu === moisCourant && !sit.date_enc_reelle) {
        encMois += sit.prevu || 0
      } else if (sit.date_enc_reelle?.startsWith(moisCourant)) {
        encMois += sit.net || 0
      }
    })
  })
  
  // Décaissements
  charges?.forEach(c => {
    const cm = chargesMensuelles?.find(m => m.charge_id === c.id && m.mois === moisCourant)
    decMois += (cm?.prevu ?? (c.type === 'fixe' ? c.montant_defaut : 0)) || 0
  })
  
  // Solde prévisionnel
  const soldePrev = soldeInitial + encMois - decMois
  
  // Météo
  let meteo
  if (soldePrev < 0) {
    meteo = { icon: CloudLightning, label: 'Critique', color: '#dc2626', bg: '#fee2e2', border: '#fecaca' }
  } else if (soldePrev < seuil) {
    meteo = { icon: CloudRain, label: 'Tendu', color: '#f59e0b', bg: '#fef3c7', border: '#fcd34d' }
  } else if (soldePrev < seuil * 1.5) {
    meteo = { icon: Cloud, label: 'Vigilance', color: '#f59e0b', bg: '#fef3c7', border: '#fcd34d' }
  } else {
    meteo = { icon: Sun, label: 'Serein', color: '#059669', bg: '#d1fae5', border: '#a7f3d0' }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Tableau de bord</h1>
          <p>Vue d'ensemble - {MDATA.find(m => m.key === moisCourant)?.full || moisCourant}</p>
        </div>
        <div className="meteo-badge" style={{ background: meteo.bg, border: `1px solid ${meteo.border}` }}>
          <meteo.icon size={24} color={meteo.color} />
          <div>
            <span style={{ fontWeight: 600, color: meteo.color }}>{meteo.label}</span>
            <p style={{ fontSize: '0.75rem', color: '#64748b' }}>Météo trésorerie</p>
          </div>
        </div>
      </div>

      {/* KPIs principaux */}
      <div className="grid grid-4" style={{ marginBottom: '1.5rem' }}>
        <div className="card stat-card">
          <div className="stat-card-icon" style={{ background: '#cffafe' }}>
            <Wallet size={20} color="#0891b2" />
          </div>
          <span className="stat-card-label">Solde prévisionnel</span>
          <span className="stat-card-value">{fmt(soldePrev)}</span>
        </div>

        <div className="card stat-card">
          <div className="stat-card-icon" style={{ background: '#d1fae5' }}>
            <TrendingDown size={20} color="#059669" />
          </div>
          <span className="stat-card-label">Encaissements</span>
          <span className="stat-card-value" style={{ color: '#059669' }}>+{fmt(encMois)}</span>
        </div>

        <div className="card stat-card">
          <div className="stat-card-icon" style={{ background: '#fee2e2' }}>
            <TrendingUp size={20} color="#dc2626" />
          </div>
          <span className="stat-card-label">Décaissements</span>
          <span className="stat-card-value" style={{ color: '#dc2626' }}>-{fmt(decMois)}</span>
        </div>

        <div className="card stat-card">
          <div className="stat-card-icon" style={{ background: '#ffedd5' }}>
            <AlertTriangle size={20} color="#ea580c" />
          </div>
          <span className="stat-card-label">Créances retard</span>
          <span className="stat-card-value" style={{ color: '#ea580c' }}>{fmt(totalRetard)}</span>
        </div>
      </div>

      {/* Alertes */}
      {creancesRetard.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="section-title">
            <Bell size={20} /> Alertes ({creancesRetard.length})
          </div>
          {creancesRetard.slice(0, 3).map((c, i) => (
            <div key={i} className="info-box info-box-orange" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontWeight: 500 }}>{c.chantier.client}</p>
                <p className="text-sm text-slate">{c.num_facture || 'Facture'} • {fmt(c.montant)} • {c.retard}j de retard</p>
              </div>
              <span className="badge badge-red">{c.retard}j</span>
            </div>
          ))}
        </div>
      )}

      {/* Stats secondaires */}
      <div className="grid grid-3">
        <div className="card stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <PiggyBank size={20} color="#059669" />
            <span>Autonomie</span>
          </div>
          <span className="stat-card-value" style={{ color: '#059669' }}>{autonomie} mois</span>
        </div>

        <div className="card stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <HardHat size={20} color="#0891b2" />
            <span>Chantiers</span>
          </div>
          <span className="stat-card-value" style={{ color: '#0891b2' }}>{chantiers?.length || 0}</span>
        </div>

        <div className="card stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <Shield size={20} color="#7c3aed" />
            <span>Paiements directs</span>
          </div>
          <span className="stat-card-value" style={{ color: '#7c3aed' }}>{totalPD}</span>
        </div>
      </div>
    </div>
  )
}
