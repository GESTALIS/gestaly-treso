import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { supabase } from './lib/supabase'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Produits from './pages/Produits'
import Charges from './pages/Charges'
import Tresorerie from './pages/Tresorerie'
import PaiementsDirects from './pages/PaiementsDirects'
import Avances from './pages/Avances'
import Relances from './pages/Relances'
import Ratios from './pages/Ratios'
import Editions from './pages/Editions'
import './App.css'

export default function App() {
  // États
  const [loading, setLoading] = useState(true)
  const [entreprise, setEntreprise] = useState(null)
  const [chantiers, setChantiers] = useState([])
  const [charges, setCharges] = useState([])
  const [chargesMensuelles, setChargesMensuelles] = useState([])
  const [facturesSpontanees, setFacturesSpontanees] = useState([])
  const [beneficiaires, setBeneficiaires] = useState([])

  // Chargement initial
  useEffect(() => {
    loadAll()
  }, [])

  // Fonction de chargement complète
  const loadAll = async () => {
    setLoading(true)
    
    // Entreprise
    const { data: ent } = await supabase.from('entreprise').select('*').single()
    setEntreprise(ent)

    // Chantiers avec TOUTES les relations
    const { data: ch } = await supabase
      .from('chantiers')
      .select(`
        *,
        avenants_marche(*),
        avances(*),
        paiements_directs(
          *,
          avenants_pd(*)
        ),
        situations(
          *,
          situation_pd(*),
          relances(*),
          historique_reports(*)
        )
      `)
      .order('created_at', { ascending: false })
    setChantiers(ch || [])

    // Charges
    const { data: chrg } = await supabase.from('charges').select('*').order('nom')
    setCharges(chrg || [])

    // Charges mensuelles
    const { data: cm } = await supabase.from('charges_mensuelles').select('*')
    setChargesMensuelles(cm || [])

    // Factures spontanées
    const { data: fs } = await supabase
      .from('factures_spontanees')
      .select('*')
      .order('created_at', { ascending: false })
    setFacturesSpontanees(fs || [])

    // Bénéficiaires (pour liste auto paiements directs)
    const { data: benef } = await supabase
      .from('beneficiaires')
      .select('*')
      .order('nom')
    setBeneficiaires(benef || [])

    setLoading(false)
  }

  // Écran de chargement
  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100vh',
        background: '#f1f5f9'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ 
            width: '48px', 
            height: '48px', 
            border: '4px solid #e2e8f0',
            borderTopColor: '#0891b2',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem'
          }} />
          <p style={{ color: '#64748b' }}>Chargement GESTALY...</p>
        </div>
      </div>
    )
  }

  // Props communes pour toutes les pages
  const commonProps = {
    entreprise,
    setEntreprise,
    chantiers,
    charges,
    chargesMensuelles,
    setChargesMensuelles,
    facturesSpontanees,
    beneficiaires,
    reload: loadAll
  }

  return (
    <BrowserRouter>
      <div className="app-container">
        <Sidebar chantiers={chantiers} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard {...commonProps} />} />
            <Route path="/produits" element={<Produits {...commonProps} />} />
            <Route path="/charges" element={<Charges {...commonProps} />} />
            <Route path="/tresorerie" element={<Tresorerie {...commonProps} />} />
            <Route path="/paiements-directs" element={<PaiementsDirects {...commonProps} />} />
            <Route path="/avances" element={<Avances {...commonProps} />} />
            <Route path="/relances" element={<Relances {...commonProps} />} />
            <Route path="/ratios" element={<Ratios {...commonProps} />} />
            <Route path="/editions" element={<Editions {...commonProps} />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
