import { useState } from 'react'
import { Download, Wallet, HardHat, Bell, Shield, Calendar } from 'lucide-react'
import { MDATA } from '../lib/utils'

export default function Editions() {
  const [periodeDebut, setPeriodeDebut] = useState(MDATA[12]?.key || '2026-01')
  const [periodeFin, setPeriodeFin] = useState(MDATA[17]?.key || '2026-06')

  const EditionCard = ({ title, icon, color, items }) => (
    <div className="card">
      <h3 style={{ fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        {icon} {title}
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {items.map((item, i) => (
          <button 
            key={i}
            className="btn btn-secondary" 
            style={{ width: '100%', justifyContent: 'space-between' }}
            onClick={() => alert('Export ' + item + ' - Fonctionnalité à venir')}
          >
            <span>{item}</span>
            <Download size={16} />
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Éditions</h1>
          <p>Export et documents</p>
        </div>
      </div>

      {/* Sélecteur période */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Calendar size={20} /> Période
        </h3>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Du</label>
            <select 
              value={periodeDebut} 
              onChange={e => setPeriodeDebut(e.target.value)}
              style={{ width: 'auto', minWidth: '180px' }}
            >
              {MDATA.map(m => (
                <option key={m.key} value={m.key}>{m.full}</option>
              ))}
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Au</label>
            <select 
              value={periodeFin} 
              onChange={e => setPeriodeFin(e.target.value)}
              style={{ width: 'auto', minWidth: '180px' }}
            >
              {MDATA.map(m => (
                <option key={m.key} value={m.key}>{m.full}</option>
              ))}
            </select>
          </div>
          <p className="text-sm text-slate" style={{ marginLeft: 'auto' }}>
            Période sélectionnée : {MDATA.find(m => m.key === periodeDebut)?.label} - {MDATA.find(m => m.key === periodeFin)?.label}
          </p>
        </div>
      </div>

      {/* Grille d'exports */}
      <div className="grid grid-2">
        <EditionCard 
          title="Trésorerie"
          icon={<Wallet size={20} color="#0891b2" />}
          color="#0891b2"
          items={['État mensuel', 'Tableau période', 'Prévisionnel 12 mois']}
        />

        <EditionCard 
          title="Chantiers"
          icon={<HardHat size={20} color="#7c3aed" />}
          color="#7c3aed"
          items={['Fiche détaillée', 'État des situations', 'Récap par client']}
        />

        <EditionCard 
          title="Relances"
          icon={<Bell size={20} color="#f59e0b" />}
          color="#f59e0b"
          items={['Balance âgée', 'Courriers de relance', 'Historique relances']}
        />

        <EditionCard 
          title="Paiements directs"
          icon={<Shield size={20} color="#3b82f6" />}
          color="#3b82f6"
          items={['État DC4', 'Suivi consommation', 'Alertes dépassement']}
        />
      </div>

      {/* Note */}
      <div className="info-box info-box-blue" style={{ marginTop: '1.5rem' }}>
        <p className="text-sm">
          <strong>💡 Note :</strong> Les exports seront générés au format PDF ou Excel selon le type de document.
          La période sélectionnée s'applique aux éditions qui dépendent d'une plage de dates.
        </p>
      </div>
    </div>
  )
}
