import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { Plus, HardHat, ChevronDown, Edit, Trash2, FileText, Banknote, Shield, Receipt, Calendar, History, AlertTriangle, CheckCircle } from 'lucide-react'
import Modal from '../components/Modal'
import { fmt, fmtDate, MDATA, TODAY } from '../lib/utils'

// Types de paiement direct
const TYPES_PD = [
  'DC4 Sous-traitant',
  'Cession créance fournisseur',
  'Cession créance prestataire'
]

export default function Produits({ chantiers, facturesSpontanees, beneficiaires, reload }) {
  const [expanded, setExpanded] = useState(null)
  const [modal, setModal] = useState(null)
  const [modalData, setModalData] = useState(null)
  const [form, setForm] = useState({})

  // ============================================================
  // HANDLERS CHANTIER
  // ============================================================
  const openChantierModal = (chantier = null) => {
    setModalData(chantier)
    setForm(chantier ? {
      nom: chantier.nom,
      client: chantier.client,
      client_email: chantier.client_email || '',
      client_delai: chantier.client_delai || 30,
      marche_ht: chantier.marche_ht,
      taux_rg: chantier.taux_rg || 0,
      date_reception: chantier.date_reception || '',
      delai_liberation_rg: chantier.delai_liberation_rg || 12,
      rg_liberee: chantier.rg_liberee || false,
      date_liberation_rg_effective: chantier.date_liberation_rg_effective || ''
    } : {
      nom: '', client: '', client_email: '', client_delai: 30, marche_ht: '', taux_rg: 5,
      date_reception: '', delai_liberation_rg: 12, rg_liberee: false, date_liberation_rg_effective: ''
    })
    setModal('chantier')
  }

  const saveChantier = async () => {
    const data = {
      nom: form.nom,
      client: form.client,
      client_email: form.client_email,
      client_delai: Number(form.client_delai) || 30,
      marche_ht: Number(form.marche_ht) || 0,
      taux_rg: Number(form.taux_rg) || 0,
      date_reception: form.date_reception || null,
      delai_liberation_rg: Number(form.delai_liberation_rg) || 12,
      rg_liberee: form.rg_liberee || false,
      date_liberation_rg_effective: form.date_liberation_rg_effective || null
    }
    if (modalData?.id) {
      await supabase.from('chantiers').update(data).eq('id', modalData.id)
    } else {
      await supabase.from('chantiers').insert(data)
    }
    setModal(null)
    reload()
  }

  const deleteChantier = async (id) => {
    if (confirm('Supprimer ce chantier et toutes ses données ?')) {
      await supabase.from('chantiers').delete().eq('id', id)
      reload()
    }
  }

  // ============================================================
  // HANDLERS AVENANT MARCHÉ
  // ============================================================
  const openAvenantModal = (chantier, avenant = null) => {
    setModalData({ chantier, avenant })
    setForm(avenant ? {
      intitule: avenant.intitule,
      montant: avenant.montant,
      date_avenant: avenant.date_avenant || '',
      commentaire: avenant.commentaire || ''
    } : {
      intitule: '', montant: '', date_avenant: '', commentaire: ''
    })
    setModal('avenant')
  }

  const saveAvenant = async () => {
    const data = {
      intitule: form.intitule,
      montant: Number(form.montant) || 0,
      date_avenant: form.date_avenant || null,
      commentaire: form.commentaire || null
    }
    if (modalData.avenant?.id) {
      await supabase.from('avenants_marche').update(data).eq('id', modalData.avenant.id)
    } else {
      await supabase.from('avenants_marche').insert({ ...data, chantier_id: modalData.chantier.id })
    }
    setModal(null)
    reload()
  }

  const deleteAvenant = async (id) => {
    if (confirm('Supprimer cet avenant ?')) {
      await supabase.from('avenants_marche').delete().eq('id', id)
      reload()
    }
  }

  // ============================================================
  // HANDLERS AVANCE DÉMARRAGE
  // ============================================================
  const openAvanceModal = (chantier, avance = null) => {
    setModalData({ chantier, avance })
    setForm(avance ? {
      libelle: avance.libelle || '',
      montant: avance.montant,
      date_versement: avance.date_versement || ''
    } : {
      libelle: 'Avance démarrage', montant: '', date_versement: ''
    })
    setModal('avance')
  }

  const saveAvance = async () => {
    const data = {
      libelle: form.libelle || 'Avance démarrage',
      montant: Number(form.montant) || 0,
      date_versement: form.date_versement || null
    }
    if (modalData.avance?.id) {
      await supabase.from('avances').update(data).eq('id', modalData.avance.id)
    } else {
      await supabase.from('avances').insert({ ...data, chantier_id: modalData.chantier.id })
    }
    setModal(null)
    reload()
  }

  const deleteAvance = async (id) => {
    if (confirm('Supprimer cette avance ?')) {
      await supabase.from('avances').delete().eq('id', id)
      reload()
    }
  }

  // ============================================================
  // HANDLERS PAIEMENT DIRECT
  // ============================================================
  const openPDModal = (chantier, pd = null) => {
    setModalData({ chantier, pd })
    setForm(pd ? {
      beneficiaire: pd.beneficiaire,
      type: pd.type,
      montant_initial: pd.montant_initial,
      date_contrat: pd.date_contrat || '',
      commentaire: pd.commentaire || ''
    } : {
      beneficiaire: '', type: 'DC4 Sous-traitant', montant_initial: '', date_contrat: '', commentaire: ''
    })
    setModal('paiement_direct')
  }

  const savePD = async () => {
    const data = {
      beneficiaire: form.beneficiaire,
      type: form.type,
      montant_initial: Number(form.montant_initial) || 0,
      date_contrat: form.date_contrat || null,
      commentaire: form.commentaire || null
    }
    if (modalData.pd?.id) {
      await supabase.from('paiements_directs').update(data).eq('id', modalData.pd.id)
    } else {
      await supabase.from('paiements_directs').insert({ ...data, chantier_id: modalData.chantier.id })
    }
    // Ajouter le bénéficiaire à la liste s'il n'existe pas
    if (form.beneficiaire && !beneficiaires.find(b => b.nom === form.beneficiaire)) {
      await supabase.from('beneficiaires').insert({ nom: form.beneficiaire })
    }
    setModal(null)
    reload()
  }

  const deletePD = async (id) => {
    if (confirm('Supprimer ce paiement direct ?')) {
      await supabase.from('paiements_directs').delete().eq('id', id)
      reload()
    }
  }

  // ============================================================
  // HANDLERS AVENANT PAIEMENT DIRECT
  // ============================================================
  const openAvenantPDModal = (chantier, pd, avenantPD = null) => {
    setModalData({ chantier, pd, avenantPD })
    setForm(avenantPD ? {
      intitule: avenantPD.intitule,
      montant: avenantPD.montant,
      date_avenant: avenantPD.date_avenant || '',
      commentaire: avenantPD.commentaire || ''
    } : {
      intitule: '', montant: '', date_avenant: '', commentaire: ''
    })
    setModal('avenant_pd')
  }

  const saveAvenantPD = async () => {
    const data = {
      intitule: form.intitule,
      montant: Number(form.montant) || 0,
      date_avenant: form.date_avenant || null,
      commentaire: form.commentaire || null
    }
    if (modalData.avenantPD?.id) {
      await supabase.from('avenants_pd').update(data).eq('id', modalData.avenantPD.id)
    } else {
      await supabase.from('avenants_pd').insert({ ...data, paiement_direct_id: modalData.pd.id })
    }
    setModal(null)
    reload()
  }

  const deleteAvenantPD = async (id) => {
    if (confirm('Supprimer cet avenant ?')) {
      await supabase.from('avenants_pd').delete().eq('id', id)
      reload()
    }
  }

  // ============================================================
  // HANDLERS SITUATION
  // ============================================================
  const openSituationModal = (chantier, situation = null) => {
    setModalData({ chantier, situation })
    
    setForm(situation ? {
      mois: situation.mois,
      prevu: situation.prevu,
      comm_prevu: situation.comm_prevu || '',
      num_facture: situation.num_facture || '',
      date_facture: situation.date_facture || '',
      brut: situation.brut || '',
      rg: situation.rg || '',
      resorption: situation.resorption || '',
      revision: situation.revision || '',
      penalites: situation.penalites || '',
      autres_retenues: situation.autres_retenues || '',
      echeance_legale: situation.echeance_legale || '',
      mois_reglement_prevu: situation.mois_reglement_prevu || '',
      date_reglement: situation.date_reglement || '',
      montant_regle: situation.montant_regle || '',
      commentaire_ecart: situation.commentaire_ecart || '',
      comm_reglement: situation.comm_reglement || '',
      paiements_directs: situation.situation_pd?.map(sp => ({ pd_id: sp.paiement_direct_id, montant: sp.montant })) || []
    } : {
      mois: '', prevu: '', comm_prevu: '',
      num_facture: '', date_facture: '', brut: '', rg: '', resorption: '', revision: '', penalites: '', autres_retenues: '',
      echeance_legale: '', mois_reglement_prevu: '',
      date_reglement: '', montant_regle: '', commentaire_ecart: '', comm_reglement: '',
      paiements_directs: []
    })
    setModal('situation')
  }

  const handleDateFactureChange = (dateFacture) => {
    const delai = modalData?.chantier?.client_delai || 30
    let echeance = ''
    let moisPrevu = ''
    
    if (dateFacture) {
      const d = new Date(dateFacture)
      d.setDate(d.getDate() + delai)
      echeance = d.toISOString().split('T')[0]
      moisPrevu = echeance.substring(0, 7)
    }
    
    setForm({
      ...form, 
      date_facture: dateFacture,
      echeance_legale: echeance,
      mois_reglement_prevu: form.mois_reglement_prevu || moisPrevu
    })
  }

  const handleBrutChange = (brut) => {
    const tauxRG = modalData?.chantier?.taux_rg || 0
    const rgAuto = tauxRG > 0 ? Math.round(Number(brut) * tauxRG / 100) : ''
    setForm({
      ...form,
      brut: brut,
      rg: form.rg || rgAuto
    })
  }

  const saveSituation = async () => {
    const pdTotal = form.paiements_directs.reduce((s, pd) => s + (Number(pd.montant) || 0), 0)
    const net = (Number(form.brut) || 0) - (Number(form.rg) || 0) - (Number(form.resorption) || 0) - pdTotal + (Number(form.revision) || 0) - (Number(form.penalites) || 0) - (Number(form.autres_retenues) || 0)

    let statut = 'prevu'
    if (form.date_reglement) statut = 'regle'
    else if (form.date_facture) statut = 'facture'

    const data = {
      chantier_id: modalData.chantier.id,
      mois: form.mois,
      prevu: Number(form.prevu) || 0,
      comm_prevu: form.comm_prevu || null,
      num_facture: form.num_facture || null,
      date_facture: form.date_facture || null,
      brut: form.brut ? Number(form.brut) : null,
      rg: form.rg ? Number(form.rg) : null,
      resorption: form.resorption ? Number(form.resorption) : null,
      revision: form.revision ? Number(form.revision) : null,
      penalites: form.penalites ? Number(form.penalites) : null,
      autres_retenues: form.autres_retenues ? Number(form.autres_retenues) : null,
      net: form.brut ? net : null,
      echeance_legale: form.echeance_legale || null,
      mois_reglement_prevu: form.mois_reglement_prevu || null,
      date_reglement: form.date_reglement || null,
      montant_regle: form.montant_regle ? Number(form.montant_regle) : null,
      commentaire_ecart: form.commentaire_ecart || null,
      comm_reglement: form.comm_reglement || null,
      statut
    }

    let situationId = modalData.situation?.id
    if (situationId) {
      await supabase.from('situations').update(data).eq('id', situationId)
      await supabase.from('situation_pd').delete().eq('situation_id', situationId)
    } else {
      const { data: newSit } = await supabase.from('situations').insert(data).select().single()
      situationId = newSit.id
    }

    if (form.paiements_directs.length > 0) {
      const pdInserts = form.paiements_directs
        .filter(pd => pd.montant > 0)
        .map(pd => ({
          situation_id: situationId,
          paiement_direct_id: pd.pd_id,
          montant: Number(pd.montant)
        }))
      if (pdInserts.length > 0) {
        await supabase.from('situation_pd').insert(pdInserts)
      }
    }

    setModal(null)
    reload()
  }

  const deleteSituation = async (id) => {
    if (confirm('Supprimer cette situation ?')) {
      await supabase.from('situations').delete().eq('id', id)
      reload()
    }
  }

  // ============================================================
  // HANDLER REPORT RÈGLEMENT
  // ============================================================
  const openReportModal = (chantier, situation) => {
    setModalData({ chantier, situation })
    setForm({ nouveau_mois: '', motif: '' })
    setModal('report')
  }

  const saveReport = async () => {
    await supabase.from('historique_reports').insert({
      situation_id: modalData.situation.id,
      ancien_mois: modalData.situation.mois_reglement_prevu,
      nouveau_mois: form.nouveau_mois,
      motif: form.motif,
      date_report: TODAY
    })
    await supabase.from('situations').update({
      mois_reglement_prevu: form.nouveau_mois
    }).eq('id', modalData.situation.id)
    
    setModal(null)
    reload()
  }

  const openHistoriqueModal = (chantier, situation) => {
    setModalData({ chantier, situation })
    setModal('historique')
  }

  // ============================================================
  // HANDLERS FACTURE SPONTANÉE
  // ============================================================
  const openFactureSpontaneeModal = (facture = null) => {
    setModalData(facture)
    setForm(facture ? {
      chantier_id: facture.chantier_id || '',
      libelle: facture.libelle,
      num_facture: facture.num_facture || '',
      date_facture: facture.date_facture || '',
      montant: facture.montant,
      echeance_legale: facture.echeance_legale || '',
      mois_reglement_prevu: facture.mois_reglement_prevu || '',
      date_reglement: facture.date_reglement || '',
      commentaire: facture.commentaire || ''
    } : {
      chantier_id: '', libelle: '', num_facture: '', date_facture: '', montant: '',
      echeance_legale: '', mois_reglement_prevu: '', date_reglement: '', commentaire: ''
    })
    setModal('facture_spontanee')
  }

  const saveFactureSpontanee = async () => {
    const data = {
      chantier_id: form.chantier_id || null,
      libelle: form.libelle,
      num_facture: form.num_facture || null,
      date_facture: form.date_facture || null,
      montant: Number(form.montant) || 0,
      echeance_legale: form.echeance_legale || null,
      mois_reglement_prevu: form.mois_reglement_prevu || null,
      date_reglement: form.date_reglement || null,
      commentaire: form.commentaire || null
    }
    if (modalData?.id) {
      await supabase.from('factures_spontanees').update(data).eq('id', modalData.id)
    } else {
      await supabase.from('factures_spontanees').insert(data)
    }
    setModal(null)
    reload()
  }

  const deleteFactureSpontanee = async (id) => {
    if (confirm('Supprimer cette facture ?')) {
      await supabase.from('factures_spontanees').delete().eq('id', id)
      reload()
    }
  }

  // ============================================================
  // HANDLERS BÉNÉFICIAIRES
  // ============================================================
  const openBeneficiairesModal = () => {
    setModal('beneficiaires')
  }

  const deleteBeneficiaire = async (id) => {
    if (confirm('Supprimer ce bénéficiaire de la liste ?')) {
      await supabase.from('beneficiaires').delete().eq('id', id)
      reload()
    }
  }

  // ============================================================
  // HELPERS
  // ============================================================
  const getPDConsommation = (chantier, pdId) => {
    let consomme = 0
    chantier.situations?.forEach(sit => {
      sit.situation_pd?.forEach(sp => {
        if (sp.paiement_direct_id === pdId) consomme += sp.montant || 0
      })
    })
    return consomme
  }

  const getPDPlafond = (pd) => {
    return (pd.montant_initial || 0) + (pd.avenants_pd?.reduce((s, a) => s + (a.montant || 0), 0) || 0)
  }

  const getAvanceResorbee = (chantier) => {
    let resorbe = 0
    chantier.situations?.forEach(sit => {
      if (sit.resorption) resorbe += sit.resorption
    })
    return resorbe
  }

  const getTotalRG = (chantier) => {
    return chantier.situations?.reduce((s, sit) => s + (sit.rg || 0), 0) || 0
  }

  const getDateLiberationRG = (chantier) => {
    if (!chantier.date_reception) return null
    const d = new Date(chantier.date_reception)
    d.setMonth(d.getMonth() + (chantier.delai_liberation_rg || 12))
    return d.toISOString().split('T')[0]
  }

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Produits</h1>
          <p>Chantiers, Situations & Règlements</p>
        </div>
        <button className="btn btn-primary" onClick={() => openChantierModal()}>
          <Plus size={20} /> Nouveau chantier
        </button>
      </div>

      {/* Liste des chantiers */}
      {chantiers.length === 0 ? (
        <div className="card empty-state">
          <HardHat size={48} />
          <p>Aucun chantier</p>
          <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => openChantierModal()}>
            <Plus size={20} /> Créer mon premier chantier
          </button>
        </div>
      ) : (
        chantiers.map(ch => {
          const totalMarche = (ch.marche_ht || 0) + (ch.avenants_marche?.reduce((s, a) => s + (a.montant || 0), 0) || 0)
          const avance = ch.avances?.[0]
          const avanceResorbee = avance ? getAvanceResorbee(ch) : 0
          const totalRG = getTotalRG(ch)
          const dateLiberationRG = getDateLiberationRG(ch)
          const isExpanded = expanded === ch.id

          return (
            <div key={ch.id} className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: '1rem' }}>
              {/* En-tête chantier */}
              <div 
                style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', cursor: 'pointer' }}
                onClick={() => setExpanded(isExpanded ? null : ch.id)}
              >
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ padding: '0.75rem', borderRadius: '0.75rem', background: '#cffafe', height: 'fit-content' }}>
                    <HardHat size={24} color="#0891b2" />
                  </div>
                  <div>
                    <h3 style={{ fontWeight: 600, fontSize: '1.125rem', marginBottom: '0.25rem' }}>{ch.nom}</h3>
                    <p className="text-sm text-slate">{ch.client} • Délai: {ch.client_delai}j • RG: {ch.taux_rg}%</p>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                      {ch.avenants_marche?.length > 0 && (
                        <span className="badge badge-purple">{ch.avenants_marche.length} avenant{ch.avenants_marche.length > 1 ? 's' : ''}</span>
                      )}
                      {avance && <span className="badge badge-cyan">Avance: {fmt(avance.montant)}</span>}
                      {ch.paiements_directs?.length > 0 && (
                        <span className="badge badge-orange">{ch.paiements_directs.length} PD</span>
                      )}
                      {ch.situations?.length > 0 && (
                        <span className="badge badge-blue">{ch.situations.length} situation{ch.situations.length > 1 ? 's' : ''}</span>
                      )}
                      {ch.rg_liberee && <span className="badge badge-emerald">RG libérée</span>}
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>{fmt(totalMarche)}</p>
                  <p className="text-sm text-slate">Marché total</p>
                </div>
              </div>

              <div style={{ padding: '0.75rem 1.5rem', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                <div style={{ display: 'flex', gap: '1.5rem' }}>
                  <span className="text-sm text-slate">RG retenue: {fmt(totalRG)}</span>
                  {dateLiberationRG && (
                    <span className="text-sm text-slate">Libération: {fmtDate(dateLiberationRG)}</span>
                  )}
                </div>
                <ChevronDown size={20} color="#64748b" style={{ transform: isExpanded ? 'rotate(180deg)' : '', transition: '0.2s' }} />
              </div>

              {/* Contenu déplié */}
              {isExpanded && (
                <div style={{ padding: '1.5rem', borderTop: '1px solid #e2e8f0', background: '#f8fafc' }}>
                  {/* Boutons d'action */}
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => openChantierModal(ch)}>
                      <Edit size={14} /> Modifier
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={() => openAvenantModal(ch)}>
                      <Plus size={14} /> Avenant marché
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={() => openAvanceModal(ch, avance)}>
                      {avance ? <Edit size={14} /> : <Plus size={14} />} Avance
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={() => openPDModal(ch)}>
                      <Plus size={14} /> Paiement direct
                    </button>
                    <button className="btn btn-primary btn-sm" onClick={() => openSituationModal(ch)}>
                      <Plus size={14} /> Situation
                    </button>
                    <button className="btn btn-danger btn-sm" style={{ marginLeft: 'auto' }} onClick={() => deleteChantier(ch.id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>

                  {/* AVENANTS MARCHÉ */}
                  {ch.avenants_marche?.length > 0 && (
                    <div style={{ marginBottom: '1.5rem' }}>
                      <div className="section-title"><FileText size={16} /> Avenants marché</div>
                      <table>
                        <thead>
                          <tr>
                            <th>Intitulé</th>
                            <th style={{ textAlign: 'right' }}>Montant</th>
                            <th style={{ textAlign: 'center' }}>Date</th>
                            <th>Commentaire</th>
                            <th style={{ width: 80 }}></th>
                          </tr>
                        </thead>
                        <tbody>
                          {ch.avenants_marche.map(av => (
                            <tr key={av.id}>
                              <td>{av.intitule}</td>
                              <td style={{ textAlign: 'right', color: '#059669', fontWeight: 600 }}>+{fmt(av.montant)}</td>
                              <td style={{ textAlign: 'center' }}>{fmtDate(av.date_avenant)}</td>
                              <td className="text-sm text-slate">{av.commentaire || '-'}</td>
                              <td>
                                <div style={{ display: 'flex', gap: '0.25rem' }}>
                                  <button className="btn btn-sm" style={{ padding: '0.25rem' }} onClick={() => openAvenantModal(ch, av)}>
                                    <Edit size={14} color="#64748b" />
                                  </button>
                                  <button className="btn btn-sm" style={{ padding: '0.25rem' }} onClick={() => deleteAvenant(av.id)}>
                                    <Trash2 size={14} color="#94a3b8" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* AVANCE DÉMARRAGE */}
                  {avance && (
                    <div className="info-box info-box-cyan" style={{ marginBottom: '1.5rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                        <div className="section-title" style={{ marginBottom: 0 }}><Banknote size={16} /> {avance.libelle || 'Avance démarrage'}</div>
                        <div style={{ display: 'flex', gap: '0.25rem' }}>
                          <button className="btn btn-sm" onClick={() => openAvanceModal(ch, avance)}>
                            <Edit size={14} />
                          </button>
                          <button className="btn btn-sm btn-danger" onClick={() => deleteAvance(avance.id)}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-4">
                        <div>
                          <p className="text-xs text-slate">Montant</p>
                          <p className="font-semibold">{fmt(avance.montant)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate">Versé le</p>
                          <p className="font-semibold">{fmtDate(avance.date_versement) || '-'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate">Résorbé</p>
                          <p className="font-semibold" style={{ color: '#059669' }}>{fmt(avanceResorbee)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate">Reste</p>
                          <p className="font-semibold" style={{ color: '#f59e0b' }}>{fmt((avance.montant || 0) - avanceResorbee)}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* RG À LIBÉRER */}
                  {totalRG > 0 && (
                    <div className={`info-box ${ch.rg_liberee ? 'info-box-emerald' : 'info-box-orange'}`} style={{ marginBottom: '1.5rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div className="section-title" style={{ marginBottom: 0 }}>
                          {ch.rg_liberee ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
                          {' '}Retenue de garantie
                        </div>
                        <span className={`badge ${ch.rg_liberee ? 'badge-emerald' : 'badge-orange'}`}>
                          {ch.rg_liberee ? 'Libérée' : 'En attente'}
                        </span>
                      </div>
                      <div className="grid grid-4" style={{ marginTop: '0.75rem' }}>
                        <div>
                          <p className="text-xs text-slate">Montant RG</p>
                          <p className="font-semibold">{fmt(totalRG)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate">Réception</p>
                          <p className="font-semibold">{fmtDate(ch.date_reception) || 'Non renseignée'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate">Libération prévue</p>
                          <p className="font-semibold">{dateLiberationRG ? fmtDate(dateLiberationRG) : '-'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate">Libération effective</p>
                          <p className="font-semibold">{fmtDate(ch.date_liberation_rg_effective) || '-'}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PAIEMENTS DIRECTS */}
                  {ch.paiements_directs?.length > 0 && (
                    <div style={{ marginBottom: '1.5rem' }}>
                      <div className="section-title"><Shield size={16} /> Paiements directs</div>
                      {ch.paiements_directs.map(pd => {
                        const plafond = getPDPlafond(pd)
                        const consomme = getPDConsommation(ch, pd.id)
                        const reste = plafond - consomme
                        const pct = plafond > 0 ? (consomme / plafond) * 100 : 0

                        return (
                          <div key={pd.id} className="card" style={{ marginBottom: '0.75rem', padding: '1rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                              <div>
                                <span className="font-semibold">{pd.beneficiaire}</span>
                                <span className="badge badge-purple" style={{ marginLeft: '0.5rem' }}>{pd.type}</span>
                              </div>
                              <div style={{ display: 'flex', gap: '0.25rem' }}>
                                <button className="btn btn-sm" style={{ padding: '0.25rem' }} onClick={() => openAvenantPDModal(ch, pd)} title="Ajouter avenant">
                                  <Plus size={14} color="#64748b" />
                                </button>
                                <button className="btn btn-sm" style={{ padding: '0.25rem' }} onClick={() => openPDModal(ch, pd)}>
                                  <Edit size={14} color="#64748b" />
                                </button>
                                <button className="btn btn-sm" style={{ padding: '0.25rem' }} onClick={() => deletePD(pd.id)}>
                                  <Trash2 size={14} color="#94a3b8" />
                                </button>
                              </div>
                            </div>

                            {pd.commentaire && (
                              <p className="text-sm text-slate" style={{ marginBottom: '0.5rem', fontStyle: 'italic' }}>{pd.commentaire}</p>
                            )}

                            <div style={{ display: 'flex', gap: '2rem', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                              <span>Contrat: <strong>{fmt(pd.montant_initial)}</strong></span>
                              {pd.avenants_pd?.length > 0 && (
                                <span style={{ color: '#059669' }}>Avenants: <strong>+{fmt(pd.avenants_pd.reduce((s, a) => s + (a.montant || 0), 0))}</strong></span>
                              )}
                              <span style={{ color: '#0891b2' }}>Plafond: <strong>{fmt(plafond)}</strong></span>
                              <span>Consommé: <strong>{fmt(consomme)}</strong></span>
                              <span style={{ color: pct >= 80 ? '#dc2626' : '#f59e0b' }}>Reste: <strong>{fmt(reste)}</strong></span>
                            </div>

                            <div className="progress-bar" style={{ height: '8px' }}>
                              <div 
                                className="progress-bar-fill" 
                                style={{ 
                                  width: `${Math.min(100, pct)}%`,
                                  background: pct >= 80 ? '#dc2626' : pct >= 50 ? '#f59e0b' : '#059669'
                                }}
                              />
                            </div>
                            <p className="text-xs text-slate" style={{ marginTop: '0.25rem' }}>{pct.toFixed(0)}% consommé</p>

                            {pd.avenants_pd?.length > 0 && (
                              <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid #e2e8f0' }}>
                                <p className="text-xs text-slate" style={{ marginBottom: '0.5rem' }}>Avenants :</p>
                                {pd.avenants_pd.map(apd => (
                                  <div key={apd.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.25rem 0' }}>
                                    <span className="text-sm">{apd.intitule} - <strong style={{ color: '#059669' }}>+{fmt(apd.montant)}</strong> {apd.commentaire && <span className="text-slate">({apd.commentaire})</span>}</span>
                                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                                      <button className="btn btn-sm" style={{ padding: '0.125rem' }} onClick={() => openAvenantPDModal(ch, pd, apd)}>
                                        <Edit size={12} color="#64748b" />
                                      </button>
                                      <button className="btn btn-sm" style={{ padding: '0.125rem' }} onClick={() => deleteAvenantPD(apd.id)}>
                                        <Trash2 size={12} color="#94a3b8" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {/* SITUATIONS */}
                  <div>
                    <div className="section-title"><Receipt size={16} /> Situations</div>
                    {(!ch.situations || ch.situations.length === 0) ? (
                      <p className="text-sm text-slate" style={{ padding: '1rem', textAlign: 'center' }}>Aucune situation</p>
                    ) : (
                      <div style={{ overflowX: 'auto' }}>
                        <table>
                          <thead>
                            <tr>
                              <th>Mois</th>
                              <th style={{ textAlign: 'right' }}>Prévu</th>
                              <th>Facture</th>
                              <th style={{ textAlign: 'right' }}>Net</th>
                              <th style={{ textAlign: 'right' }}>Réglé</th>
                              <th style={{ textAlign: 'center' }}>Règlement prévu</th>
                              <th style={{ textAlign: 'center' }}>Statut</th>
                              <th style={{ width: 120 }}></th>
                            </tr>
                          </thead>
                          <tbody>
                            {ch.situations.sort((a, b) => a.mois.localeCompare(b.mois)).map(sit => {
                              const moisLabel = MDATA.find(m => m.key === sit.mois)?.full || sit.mois
                              const moisReglementLabel = MDATA.find(m => m.key === sit.mois_reglement_prevu)?.label || '-'
                              const hasReports = sit.historique_reports?.length > 0
                              const ecart = sit.montant_regle && sit.net ? sit.montant_regle - sit.net : null

                              return (
                                <tr key={sit.id}>
                                  <td className="font-semibold">{moisLabel}</td>
                                  <td style={{ textAlign: 'right' }}>{fmt(sit.prevu)}</td>
                                  <td>{sit.num_facture || '-'}</td>
                                  <td style={{ textAlign: 'right', color: '#059669', fontWeight: 600 }}>{sit.net != null ? fmt(sit.net) : '-'}</td>
                                  <td style={{ textAlign: 'right' }}>
                                    {sit.montant_regle != null ? (
                                      <span style={{ color: ecart && ecart !== 0 ? '#f59e0b' : '#059669', fontWeight: 600 }}>
                                        {fmt(sit.montant_regle)}
                                        {ecart && ecart !== 0 && <span className="text-xs"> ({ecart > 0 ? '+' : ''}{fmt(ecart)})</span>}
                                      </span>
                                    ) : '-'}
                                  </td>
                                  <td style={{ textAlign: 'center' }}>
                                    <span className={hasReports ? 'text-orange font-semibold' : ''}>
                                      {moisReglementLabel}
                                    </span>
                                    {hasReports && <AlertTriangle size={12} color="#f59e0b" style={{ marginLeft: '0.25rem', verticalAlign: 'middle' }} />}
                                  </td>
                                  <td style={{ textAlign: 'center' }}>
                                    <span className={`badge ${sit.statut === 'regle' ? 'badge-emerald' : sit.statut === 'facture' ? 'badge-blue' : 'badge-slate'}`}>
                                      {sit.statut === 'regle' ? 'Réglé' : sit.statut === 'facture' ? 'Facturé' : 'Prévu'}
                                    </span>
                                  </td>
                                  <td>
                                    <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'flex-end' }}>
                                      {sit.date_facture && sit.statut !== 'regle' && (
                                        <button className="btn btn-sm" style={{ padding: '0.25rem' }} onClick={() => openReportModal(ch, sit)} title="Reporter règlement">
                                          <Calendar size={14} color="#f59e0b" />
                                        </button>
                                      )}
                                      {hasReports && (
                                        <button className="btn btn-sm" style={{ padding: '0.25rem' }} onClick={() => openHistoriqueModal(ch, sit)} title="Historique">
                                          <History size={14} color="#64748b" />
                                        </button>
                                      )}
                                      <button className="btn btn-sm" style={{ padding: '0.25rem' }} onClick={() => openSituationModal(ch, sit)}>
                                        <Edit size={14} color="#64748b" />
                                      </button>
                                      <button className="btn btn-sm" style={{ padding: '0.25rem' }} onClick={() => deleteSituation(sit.id)}>
                                        <Trash2 size={14} color="#94a3b8" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              )
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )
        })
      )}

      {/* FACTURES SPONTANÉES */}
      <div className="card" style={{ marginTop: '2rem' }}>
        <div className="card-header">
          <div className="section-title" style={{ marginBottom: 0 }}>
            <Receipt size={20} color="#059669" /> Factures spontanées
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => openFactureSpontaneeModal()}>
            <Plus size={14} /> Nouvelle facture
          </button>
        </div>
        <p className="text-sm text-slate" style={{ padding: '0 1rem', marginBottom: '1rem' }}>
          Factures hors situations normales (remboursements, indemnités, travaux supplémentaires...)
        </p>
        {(!facturesSpontanees || facturesSpontanees.length === 0) ? (
          <p className="text-sm text-slate text-center" style={{ padding: '2rem' }}>Aucune facture spontanée</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Libellé</th>
                <th>Chantier</th>
                <th>N° Facture</th>
                <th style={{ textAlign: 'right' }}>Montant</th>
                <th style={{ textAlign: 'center' }}>Règlement prévu</th>
                <th style={{ textAlign: 'center' }}>Statut</th>
                <th style={{ width: 80 }}></th>
              </tr>
            </thead>
            <tbody>
              {facturesSpontanees.map(fs => {
                const chantierNom = chantiers.find(c => c.id === fs.chantier_id)?.nom || '-'
                const statut = fs.date_reglement ? 'regle' : fs.date_facture ? 'facture' : 'prevu'
                return (
                  <tr key={fs.id}>
                    <td className="font-semibold">{fs.libelle}</td>
                    <td className="text-slate">{chantierNom}</td>
                    <td>{fs.num_facture || '-'}</td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>{fmt(fs.montant)}</td>
                    <td style={{ textAlign: 'center' }}>{MDATA.find(m => m.key === fs.mois_reglement_prevu)?.label || '-'}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`badge ${statut === 'regle' ? 'badge-emerald' : statut === 'facture' ? 'badge-blue' : 'badge-slate'}`}>
                        {statut === 'regle' ? 'Réglé' : statut === 'facture' ? 'Facturé' : 'Prévu'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.25rem' }}>
                        <button className="btn btn-sm" style={{ padding: '0.25rem' }} onClick={() => openFactureSpontaneeModal(fs)}>
                          <Edit size={14} color="#64748b" />
                        </button>
                        <button className="btn btn-sm" style={{ padding: '0.25rem' }} onClick={() => deleteFactureSpontanee(fs.id)}>
                          <Trash2 size={14} color="#94a3b8" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* ============================================================ */}
      {/* MODALS */}
      {/* ============================================================ */}

      {/* Modal Chantier */}
      {modal === 'chantier' && (
        <Modal title={modalData ? 'Modifier chantier' : 'Nouveau chantier'} onClose={() => setModal(null)} wide>
          <div className="modal-body">
            <div className="grid grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label>Nom du chantier *</label>
                <input type="text" value={form.nom || ''} onChange={e => setForm({...form, nom: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Marché HT (€) *</label>
                <input type="number" value={form.marche_ht || ''} onChange={e => setForm({...form, marche_ht: e.target.value})} />
              </div>
            </div>
            <div className="grid grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label>Client *</label>
                <input type="text" value={form.client || ''} onChange={e => setForm({...form, client: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Email client</label>
                <input type="email" value={form.client_email || ''} onChange={e => setForm({...form, client_email: e.target.value})} />
              </div>
            </div>
            <div className="grid grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label>Délai paiement (jours)</label>
                <input type="number" value={form.client_delai || ''} onChange={e => setForm({...form, client_delai: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Taux RG (%)</label>
                <input type="number" value={form.taux_rg || ''} onChange={e => setForm({...form, taux_rg: e.target.value})} />
              </div>
            </div>
            
            {/* Section RG */}
            <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid #e2e8f0' }}>
              <h4 style={{ color: '#059669', fontWeight: 600, marginBottom: '1rem' }}>🔒 Retenue de garantie</h4>
              <div className="grid grid-2" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label>Date de réception</label>
                  <input type="date" value={form.date_reception || ''} onChange={e => setForm({...form, date_reception: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Délai libération RG (mois)</label>
                  <input type="number" value={form.delai_liberation_rg || ''} onChange={e => setForm({...form, delai_liberation_rg: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-2" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input 
                      type="checkbox" 
                      checked={form.rg_liberee || false} 
                      onChange={e => setForm({...form, rg_liberee: e.target.checked})}
                      style={{ width: 'auto' }}
                    />
                    RG libérée
                  </label>
                </div>
                <div className="form-group">
                  <label>Date libération effective</label>
                  <input type="date" value={form.date_liberation_rg_effective || ''} onChange={e => setForm({...form, date_liberation_rg_effective: e.target.value})} />
                </div>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={saveChantier}>{modalData ? 'Enregistrer' : 'Créer'}</button>
          </div>
        </Modal>
      )}

      {/* Modal Avenant Marché */}
      {modal === 'avenant' && (
        <Modal title={modalData?.avenant ? 'Modifier avenant' : 'Nouvel avenant marché'} onClose={() => setModal(null)}>
          <div className="modal-body">
            <div className="form-group">
              <label>Intitulé *</label>
              <input type="text" value={form.intitule || ''} onChange={e => setForm({...form, intitule: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Montant (€) *</label>
              <input type="number" value={form.montant || ''} onChange={e => setForm({...form, montant: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Date</label>
              <input type="date" value={form.date_avenant || ''} onChange={e => setForm({...form, date_avenant: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Commentaire</label>
              <input type="text" value={form.commentaire || ''} onChange={e => setForm({...form, commentaire: e.target.value})} placeholder="Note libre..." />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={saveAvenant}>{modalData?.avenant ? 'Enregistrer' : 'Ajouter'}</button>
          </div>
        </Modal>
      )}

      {/* Modal Avance */}
      {modal === 'avance' && (
        <Modal title={modalData?.avance ? 'Modifier avance' : 'Nouvelle avance'} onClose={() => setModal(null)}>
          <div className="modal-body">
            <div className="form-group">
              <label>Libellé</label>
              <input type="text" value={form.libelle || ''} onChange={e => setForm({...form, libelle: e.target.value})} placeholder="Avance démarrage" />
            </div>
            <div className="form-group">
              <label>Montant (€) *</label>
              <input type="number" value={form.montant || ''} onChange={e => setForm({...form, montant: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Date versement</label>
              <input type="date" value={form.date_versement || ''} onChange={e => setForm({...form, date_versement: e.target.value})} />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={saveAvance}>{modalData?.avance ? 'Enregistrer' : 'Ajouter'}</button>
          </div>
        </Modal>
      )}

      {/* Modal Paiement Direct */}
      {modal === 'paiement_direct' && (
        <Modal title={modalData?.pd ? 'Modifier paiement direct' : 'Nouveau paiement direct'} onClose={() => setModal(null)}>
          <div className="modal-body">
            <div className="form-group">
              <label>Bénéficiaire *</label>
              <input 
                type="text" 
                list="beneficiaires-list"
                value={form.beneficiaire || ''} 
                onChange={e => setForm({...form, beneficiaire: e.target.value})} 
                placeholder="Saisir ou sélectionner..."
              />
              <datalist id="beneficiaires-list">
                {beneficiaires.map(b => (
                  <option key={b.id} value={b.nom} />
                ))}
              </datalist>
            </div>
            <div className="form-group">
              <label>Type</label>
              <select value={form.type || 'DC4 Sous-traitant'} onChange={e => setForm({...form, type: e.target.value})}>
                {TYPES_PD.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Montant contrat (€) *</label>
              <input type="number" value={form.montant_initial || ''} onChange={e => setForm({...form, montant_initial: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Date contrat</label>
              <input type="date" value={form.date_contrat || ''} onChange={e => setForm({...form, date_contrat: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Commentaire</label>
              <input type="text" value={form.commentaire || ''} onChange={e => setForm({...form, commentaire: e.target.value})} placeholder="Note libre..." />
            </div>
            {beneficiaires.length > 0 && (
              <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
                <button className="btn btn-sm text-slate" onClick={openBeneficiairesModal}>
                  Gérer la liste des bénéficiaires ({beneficiaires.length})
                </button>
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={savePD}>{modalData?.pd ? 'Enregistrer' : 'Ajouter'}</button>
          </div>
        </Modal>
      )}

      {/* Modal Gestion Bénéficiaires */}
      {modal === 'beneficiaires' && (
        <Modal title="Gérer les bénéficiaires" onClose={() => setModal('paiement_direct')}>
          <div className="modal-body">
            <p className="text-sm text-slate" style={{ marginBottom: '1rem' }}>
              Liste des bénéficiaires enregistrés (disponibles pour tous les chantiers)
            </p>
            {beneficiaires.length === 0 ? (
              <p className="text-sm text-slate text-center">Aucun bénéficiaire</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {beneficiaires.map(b => (
                  <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem', background: '#f8fafc', borderRadius: '0.5rem' }}>
                    <span>{b.nom}</span>
                    <button className="btn btn-sm btn-danger" style={{ padding: '0.25rem' }} onClick={() => deleteBeneficiaire(b.id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setModal('paiement_direct')}>Retour</button>
          </div>
        </Modal>
      )}

      {/* Modal Avenant PD */}
      {modal === 'avenant_pd' && (
        <Modal title={modalData?.avenantPD ? 'Modifier avenant' : `Avenant - ${modalData?.pd?.beneficiaire}`} onClose={() => setModal(null)}>
          <div className="modal-body">
            <div className="form-group">
              <label>Intitulé *</label>
              <input type="text" value={form.intitule || ''} onChange={e => setForm({...form, intitule: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Montant supplémentaire (€) *</label>
              <input type="number" value={form.montant || ''} onChange={e => setForm({...form, montant: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Date</label>
              <input type="date" value={form.date_avenant || ''} onChange={e => setForm({...form, date_avenant: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Commentaire</label>
              <input type="text" value={form.commentaire || ''} onChange={e => setForm({...form, commentaire: e.target.value})} placeholder="Note libre..." />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={saveAvenantPD}>{modalData?.avenantPD ? 'Enregistrer' : 'Ajouter'}</button>
          </div>
        </Modal>
      )}

      {/* Modal Situation */}
      {modal === 'situation' && (
        <Modal title={modalData?.situation ? 'Modifier situation' : 'Nouvelle situation'} onClose={() => setModal(null)} wide>
          <div className="modal-body">
            {/* PRÉVISIONNEL */}
            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ color: '#0891b2', fontWeight: 600, marginBottom: '1rem' }}>📊 Prévisionnel</h4>
              <div className="grid grid-2" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label>Mois de la situation *</label>
                  <select value={form.mois || ''} onChange={e => setForm({...form, mois: e.target.value})}>
                    <option value="">Sélectionner...</option>
                    {MDATA.map(m => <option key={m.key} value={m.key}>{m.full}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Montant prévu (€) *</label>
                  <input type="number" value={form.prevu || ''} onChange={e => setForm({...form, prevu: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label>Commentaire</label>
                <input type="text" value={form.comm_prevu || ''} onChange={e => setForm({...form, comm_prevu: e.target.value})} />
              </div>
            </div>

            {/* FACTURE */}
            <div style={{ marginBottom: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid #e2e8f0' }}>
              <h4 style={{ color: '#059669', fontWeight: 600, marginBottom: '1rem' }}>📄 Facture</h4>
              <div className="grid grid-3" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label>N° Facture</label>
                  <input type="text" value={form.num_facture || ''} onChange={e => setForm({...form, num_facture: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Date facture</label>
                  <input type="date" value={form.date_facture || ''} onChange={e => handleDateFactureChange(e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Échéance légale (auto)</label>
                  <input type="date" value={form.echeance_legale || ''} readOnly style={{ background: '#f1f5f9' }} />
                </div>
              </div>
              <div className="grid grid-3" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label>Brut HT (€)</label>
                  <input type="number" value={form.brut || ''} onChange={e => handleBrutChange(e.target.value)} />
                </div>
                <div className="form-group">
                  <label>RG (€) {modalData?.chantier?.taux_rg > 0 && `- auto ${modalData.chantier.taux_rg}%`}</label>
                  <input type="number" value={form.rg || ''} onChange={e => setForm({...form, rg: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Résorption avance (€)</label>
                  <input type="number" value={form.resorption || ''} onChange={e => setForm({...form, resorption: e.target.value})} placeholder="Saisie manuelle" />
                </div>
              </div>

              {/* Paiements directs */}
              {modalData?.chantier?.paiements_directs?.length > 0 && (
                <div className="form-group">
                  <label>Paiements directs sur cette situation</label>
                  {modalData.chantier.paiements_directs.map(pd => {
                    const currentPD = form.paiements_directs.find(p => p.pd_id === pd.id)
                    const plafond = getPDPlafond(pd)
                    const consomme = getPDConsommation(modalData.chantier, pd.id)
                    const dejaUtilise = modalData.situation?.situation_pd?.find(sp => sp.paiement_direct_id === pd.id)?.montant || 0
                    const reste = plafond - consomme + dejaUtilise
                    return (
                      <div key={pd.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.5rem', background: '#f8fafc', borderRadius: '0.5rem', marginBottom: '0.5rem' }}>
                        <span style={{ minWidth: '150px', fontWeight: 500 }}>{pd.beneficiaire}</span>
                        <input
                          type="number"
                          value={currentPD?.montant || ''}
                          onChange={e => {
                            const newPDs = form.paiements_directs.filter(p => p.pd_id !== pd.id)
                            if (e.target.value) {
                              newPDs.push({ pd_id: pd.id, montant: Number(e.target.value) })
                            }
                            setForm({...form, paiements_directs: newPDs})
                          }}
                          style={{ flex: 1 }}
                          placeholder="0"
                        />
                        <span className="text-xs text-slate" style={{ minWidth: '100px' }}>Reste: {fmt(reste)}</span>
                      </div>
                    )
                  })}
                </div>
              )}

              <div className="grid grid-3" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label>Révision prix (€)</label>
                  <input type="number" value={form.revision || ''} onChange={e => setForm({...form, revision: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Pénalités (€)</label>
                  <input type="number" value={form.penalites || ''} onChange={e => setForm({...form, penalites: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Autres retenues (€)</label>
                  <input type="number" value={form.autres_retenues || ''} onChange={e => setForm({...form, autres_retenues: e.target.value})} />
                </div>
              </div>

              {/* Net calculé */}
              {form.brut && (
                <div className="info-box info-box-emerald">
                  <p className="text-sm">Net à percevoir : <strong style={{ fontSize: '1.25rem' }}>
                    {fmt(
                      (Number(form.brut) || 0) - 
                      (Number(form.rg) || 0) - 
                      (Number(form.resorption) || 0) - 
                      form.paiements_directs.reduce((s, pd) => s + (Number(pd.montant) || 0), 0) +
                      (Number(form.revision) || 0) -
                      (Number(form.penalites) || 0) -
                      (Number(form.autres_retenues) || 0)
                    )}
                  </strong></p>
                </div>
              )}
            </div>

            {/* RÈGLEMENT */}
            <div style={{ paddingTop: '1.5rem', borderTop: '1px solid #e2e8f0' }}>
              <h4 style={{ color: '#3b82f6', fontWeight: 600, marginBottom: '1rem' }}>💰 Règlement</h4>
              <div className="grid grid-2" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label>Mois règlement prévu</label>
                  <select value={form.mois_reglement_prevu || ''} onChange={e => setForm({...form, mois_reglement_prevu: e.target.value})}>
                    <option value="">Sélectionner...</option>
                    {MDATA.map(m => <option key={m.key} value={m.key}>{m.full}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Date règlement réel</label>
                  <input type="date" value={form.date_reglement || ''} onChange={e => setForm({...form, date_reglement: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-2" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label>Montant réglé (€)</label>
                  <input type="number" value={form.montant_regle || ''} onChange={e => setForm({...form, montant_regle: e.target.value})} placeholder="Si différent du net..." />
                </div>
                <div className="form-group">
                  <label>Commentaire écart</label>
                  <input type="text" value={form.commentaire_ecart || ''} onChange={e => setForm({...form, commentaire_ecart: e.target.value})} placeholder="Explication si écart..." />
                </div>
              </div>
              <div className="form-group">
                <label>Commentaire règlement</label>
                <input type="text" value={form.comm_reglement || ''} onChange={e => setForm({...form, comm_reglement: e.target.value})} />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={saveSituation}>{modalData?.situation ? 'Enregistrer' : 'Ajouter'}</button>
          </div>
        </Modal>
      )}

      {/* Modal Report Règlement */}
      {modal === 'report' && (
        <Modal title="Reporter le règlement" onClose={() => setModal(null)}>
          <div className="modal-body">
            <div className="info-box info-box-orange" style={{ marginBottom: '1rem' }}>
              <p className="text-sm">
                <strong>Situation:</strong> {MDATA.find(m => m.key === modalData?.situation?.mois)?.full}<br/>
                <strong>Facture:</strong> {modalData?.situation?.num_facture || 'N/A'} - {fmt(modalData?.situation?.net)}<br/>
                <strong>Règlement actuel prévu:</strong> {MDATA.find(m => m.key === modalData?.situation?.mois_reglement_prevu)?.full || 'Non défini'}
              </p>
            </div>
            <div className="form-group">
              <label>Nouveau mois de règlement prévu *</label>
              <select value={form.nouveau_mois || ''} onChange={e => setForm({...form, nouveau_mois: e.target.value})}>
                <option value="">Sélectionner...</option>
                {MDATA.map(m => <option key={m.key} value={m.key}>{m.full}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Motif du report *</label>
              <input type="text" value={form.motif || ''} onChange={e => setForm({...form, motif: e.target.value})} placeholder="Ex: Client demande délai supplémentaire" />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={saveReport}>Reporter</button>
          </div>
        </Modal>
      )}

      {/* Modal Historique Reports */}
      {modal === 'historique' && (
        <Modal title="Historique des reports" onClose={() => setModal(null)}>
          <div className="modal-body">
            <div className="info-box info-box-blue" style={{ marginBottom: '1rem' }}>
              <p className="text-sm">
                <strong>Situation:</strong> {MDATA.find(m => m.key === modalData?.situation?.mois)?.full}<br/>
                <strong>Facture:</strong> {modalData?.situation?.num_facture || 'N/A'} - {fmt(modalData?.situation?.net)}
              </p>
            </div>

            {(!modalData?.situation?.historique_reports || modalData.situation.historique_reports.length === 0) ? (
              <p className="text-sm text-slate" style={{ fontStyle: 'italic' }}>Aucun report enregistré</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {modalData.situation.historique_reports.map((h, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', padding: '0.75rem', background: '#f8fafc', borderRadius: '0.5rem', borderLeft: '3px solid #f59e0b' }}>
                    <Calendar size={16} color="#f59e0b" style={{ marginTop: '2px' }} />
                    <div>
                      <p className="text-sm">
                        <strong>{fmtDate(h.date_report)}</strong> : 
                        {MDATA.find(m => m.key === h.ancien_mois)?.label || '?'} → 
                        <strong style={{ color: '#f59e0b' }}> {MDATA.find(m => m.key === h.nouveau_mois)?.label || '?'}</strong>
                      </p>
                      <p className="text-xs text-slate">{h.motif}</p>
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

      {/* Modal Facture Spontanée */}
      {modal === 'facture_spontanee' && (
        <Modal title={modalData ? 'Modifier facture' : 'Nouvelle facture spontanée'} onClose={() => setModal(null)} wide>
          <div className="modal-body">
            <div className="grid grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label>Libellé *</label>
                <input type="text" value={form.libelle || ''} onChange={e => setForm({...form, libelle: e.target.value})} placeholder="Ex: Indemnité retard chantier X" />
              </div>
              <div className="form-group">
                <label>Chantier (optionnel)</label>
                <select value={form.chantier_id || ''} onChange={e => setForm({...form, chantier_id: e.target.value})}>
                  <option value="">Aucun / Non lié</option>
                  {chantiers.map(ch => <option key={ch.id} value={ch.id}>{ch.nom}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-3" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label>N° Facture</label>
                <input type="text" value={form.num_facture || ''} onChange={e => setForm({...form, num_facture: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Date facture</label>
                <input type="date" value={form.date_facture || ''} onChange={e => setForm({...form, date_facture: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Montant (€) *</label>
                <input type="number" value={form.montant || ''} onChange={e => setForm({...form, montant: e.target.value})} />
              </div>
            </div>
            <div className="grid grid-3" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label>Échéance légale</label>
                <input type="date" value={form.echeance_legale || ''} onChange={e => setForm({...form, echeance_legale: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Mois règlement prévu</label>
                <select value={form.mois_reglement_prevu || ''} onChange={e => setForm({...form, mois_reglement_prevu: e.target.value})}>
                  <option value="">Sélectionner...</option>
                  {MDATA.map(m => <option key={m.key} value={m.key}>{m.full}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Date règlement réel</label>
                <input type="date" value={form.date_reglement || ''} onChange={e => setForm({...form, date_reglement: e.target.value})} />
              </div>
            </div>
            <div className="form-group">
              <label>Commentaire</label>
              <input type="text" value={form.commentaire || ''} onChange={e => setForm({...form, commentaire: e.target.value})} />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={saveFactureSpontanee}>{modalData ? 'Enregistrer' : 'Ajouter'}</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
