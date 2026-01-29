import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { Bell, AlertTriangle, Clock, CheckCircle, Mail, Eye, Copy } from 'lucide-react'
import Modal from '../components/Modal'
import { fmt, fmtDate, diffJours, TODAY, TEMPLATES_RELANCE } from '../lib/utils'

export default function Relances({ chantiers, entreprise, reload }) {
  const [modal, setModal] = useState(null)
  const [modalData, setModalData] = useState(null)

  // Collecter toutes les créances
  const creances = []
  chantiers?.forEach(ch => {
    ch.situations?.forEach(sit => {
      if (sit.date_facture && !sit.date_enc_reelle) {
        const echeance = sit.date_echeance || sit.date_facture
        const retard = diffJours(TODAY, echeance)
        creances.push({
          ...sit,
          chantier: ch,
          echeance,
          retard: Math.max(0, retard),
          statut: retard > 30 ? 'critique' : retard > 0 ? 'retard' : 'en_cours'
        })
      }
    })
  })

  // Trier par retard décroissant
  creances.sort((a, b) => b.retard - a.retard)

  const critique = creances.filter(c => c.retard > 30)
  const retard = creances.filter(c => c.retard > 0 && c.retard <= 30)
  const enCours = creances.filter(c => c.retard === 0)

  // Ouvrir modal relance
  const openRelance = (creance) => {
    setModalData(creance)
    setModal('relance')
  }

  // Ouvrir historique
  const openHistorique = (creance) => {
    setModalData(creance)
    setModal('historique')
  }

  // Générer texte relance
  const getRelanceText = (creance) => {
    const nbRelances = creance.relances?.length || 0
    let template = TEMPLATES_RELANCE.relance1
    if (nbRelances === 1) template = TEMPLATES_RELANCE.relance2
    else if (nbRelances >= 2) template = TEMPLATES_RELANCE.relance3

    return template
      .replace('[FAC]', creance.num_facture || 'N/A')
      .replace('[MT]', fmt(creance.net || creance.prevu))
      .replace('[DATE]', fmtDate(creance.echeance))
      .replace('[RET]', creance.retard)
      .replace('[SIG]', entreprise?.nom || 'GESTALY TP')
  }

  // Marquer comme envoyé
  const marquerEnvoye = async () => {
    await supabase.from('relances').insert({
      situation_id: modalData.id,
      date_relance: TODAY,
      type: 'email',
      commentaire: `Relance ${(modalData.relances?.length || 0) + 1}`
    })
    setModal(null)
    reload()
  }

  // Copier texte
  const copierTexte = () => {
    navigator.clipboard.writeText(getRelanceText(modalData))
    alert('Texte copié !')
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Relances</h1>
          <p>Créances en attente</p>
        </div>
      </div>

      <div className="grid grid-3" style={{ marginBottom: '1.5rem' }}>
        <div className="card stat-card" style={{ borderColor: '#fecaca' }}>
          <div className="stat-card-icon" style={{ background: '#fee2e2' }}>
            <AlertTriangle size={20} color="#dc2626" />
          </div>
          <span className="stat-card-label">Critique (&gt;30j)</span>
          <span className="stat-card-value" style={{ color: '#dc2626' }}>{fmt(critique.reduce((s, c) => s + (c.net || c.prevu || 0), 0))}</span>
          <span className="text-xs text-slate">{critique.length} facture{critique.length > 1 ? 's' : ''}</span>
        </div>
        <div className="card stat-card" style={{ borderColor: '#fed7aa' }}>
          <div className="stat-card-icon" style={{ background: '#ffedd5' }}>
            <Clock size={20} color="#f59e0b" />
          </div>
          <span className="stat-card-label">Retard (1-30j)</span>
          <span className="stat-card-value" style={{ color: '#f59e0b' }}>{fmt(retard.reduce((s, c) => s + (c.net || c.prevu || 0), 0))}</span>
          <span className="text-xs text-slate">{retard.length} facture{retard.length > 1 ? 's' : ''}</span>
        </div>
        <div className="card stat-card" style={{ borderColor: '#bfdbfe' }}>
          <div className="stat-card-icon" style={{ background: '#dbeafe' }}>
            <Bell size={20} color="#3b82f6" />
          </div>
          <span className="stat-card-label">En cours</span>
          <span className="stat-card-value" style={{ color: '#3b82f6' }}>{fmt(enCours.reduce((s, c) => s + (c.net || c.prevu || 0), 0))}</span>
          <span className="text-xs text-slate">{enCours.length} facture{enCours.length > 1 ? 's' : ''}</span>
        </div>
      </div>

      <div className="card">
        {creances.length === 0 ? (
          <div className="empty-state">
            <CheckCircle size={48} color="#059669" />
            <p style={{ color: '#059669', fontWeight: 500 }}>Aucune créance en attente</p>
            <p className="text-sm text-slate">Les créances apparaîtront ici lorsque vous facturerez vos situations</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Client / Chantier</th>
                <th>Facture</th>
                <th style={{ textAlign: 'right' }}>Montant</th>
                <th style={{ textAlign: 'center' }}>Échéance</th>
                <th style={{ textAlign: 'center' }}>Retard</th>
                <th style={{ textAlign: 'center' }}>Relances</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {creances.map((c, i) => (
                <tr key={i}>
                  <td>
                    <p className="font-semibold">{c.chantier.client}</p>
                    <p className="text-xs text-slate">{c.chantier.nom}</p>
                  </td>
                  <td>{c.num_facture || '-'}</td>
                  <td style={{ textAlign: 'right' }} className="font-semibold">{fmt(c.net || c.prevu)}</td>
                  <td style={{ textAlign: 'center' }} className="text-slate">{fmtDate(c.echeance)}</td>
                  <td style={{ textAlign: 'center' }}>
                    {c.retard > 0 ? (
                      <span className={`badge ${c.retard > 30 ? 'badge-red' : 'badge-orange'}`}>
                        {c.retard}j
                      </span>
                    ) : (
                      <span className="text-slate">-</span>
                    )}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className="badge badge-slate">{c.relances?.length || 0}</span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.25rem' }}>
                      <button 
                        className="btn btn-sm" 
                        style={{ padding: '0.375rem' }}
                        onClick={() => openRelance(c)}
                        title="Relancer"
                      >
                        <Mail size={16} color="#0891b2" />
                      </button>
                      <button 
                        className="btn btn-sm" 
                        style={{ padding: '0.375rem' }}
                        onClick={() => openHistorique(c)}
                        title="Historique"
                      >
                        <Eye size={16} color="#64748b" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal Relance */}
      {modal === 'relance' && modalData && (
        <Modal title={`Relance ${(modalData.relances?.length || 0) + 1} - ${modalData.chantier.client}`} onClose={() => setModal(null)} wide>
          <div className="modal-body">
            <div className="info-box info-box-blue" style={{ marginBottom: '1rem' }}>
              <strong>Facture:</strong> {modalData.num_facture || 'N/A'} • 
              <strong> Montant:</strong> {fmt(modalData.net || modalData.prevu)} • 
              <strong> Retard:</strong> {modalData.retard}j
            </div>
            
            <div className="form-group">
              <label>Destinataire</label>
              <input type="text" value={modalData.chantier.client_email || 'Email non renseigné'} readOnly style={{ background: '#f8fafc' }} />
            </div>

            <div className="form-group">
              <label>Message</label>
              <textarea 
                rows={12} 
                value={getRelanceText(modalData)} 
                readOnly 
                style={{ background: '#f8fafc', fontFamily: 'monospace', fontSize: '0.875rem' }}
              />
            </div>
          </div>
          <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
            <button className="btn btn-secondary" onClick={copierTexte}>
              <Copy size={16} /> Copier le texte
            </button>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-secondary" onClick={() => setModal(null)}>Annuler</button>
              <button className="btn btn-primary" onClick={marquerEnvoye}>
                <Mail size={16} /> Marquer comme envoyé
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal Historique */}
      {modal === 'historique' && modalData && (
        <Modal title={`Historique - ${modalData.num_facture || 'Facture'}`} onClose={() => setModal(null)}>
          <div className="modal-body">
            <div className="grid grid-2" style={{ marginBottom: '1rem' }}>
              <div>
                <p className="text-sm text-slate">Client</p>
                <p className="font-semibold">{modalData.chantier.client}</p>
              </div>
              <div>
                <p className="text-sm text-slate">Montant</p>
                <p className="font-semibold">{fmt(modalData.net || modalData.prevu)}</p>
              </div>
            </div>

            <h4 className="font-semibold" style={{ marginBottom: '0.75rem' }}>Historique des relances</h4>
            
            {(!modalData.relances || modalData.relances.length === 0) ? (
              <p className="text-sm text-slate" style={{ fontStyle: 'italic' }}>Aucune relance effectuée</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {modalData.relances.map((r, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: '#f8fafc', borderRadius: '0.5rem' }}>
                    <Mail size={16} color="#3b82f6" />
                    <div>
                      <p className="text-sm font-semibold">{fmtDate(r.date_relance)}</p>
                      <p className="text-xs text-slate">{r.commentaire || 'Relance email'}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setModal(null)}>Fermer</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
