import { NavLink } from 'react-router-dom'
import { BarChart3, HardHat, CreditCard, Wallet, Shield, Banknote, Bell, Calculator, Download } from 'lucide-react'

const menuItems = [
  { path: '/', label: 'Tableau de bord', icon: BarChart3 },
  { path: '/produits', label: 'Produits', icon: HardHat },
  { path: '/charges', label: 'Charges', icon: CreditCard },
  { path: '/tresorerie', label: 'Trésorerie', icon: Wallet },
  { path: '/paiements-directs', label: 'Paiements directs', icon: Shield },
  { path: '/avances', label: 'Avances', icon: Banknote },
  { path: '/relances', label: 'Relances', icon: Bell },
  { path: '/ratios', label: 'Ratios', icon: Calculator },
  { path: '/editions', label: 'Éditions', icon: Download },
]

export default function Sidebar({ chantiers }) {
  // Calculer les alertes
  const nbRelances = chantiers?.reduce((acc, ch) => {
    return acc + (ch.situations?.filter(s => {
      if (!s.date_facture || s.date_reglement) return false
      const echeance = s.echeance_legale || s.date_facture
      return new Date() > new Date(echeance)
    }).length || 0)
  }, 0) || 0

  const nbPdAlertes = chantiers?.reduce((acc, ch) => {
    return acc + (ch.paiements_directs?.filter(pd => {
      const plafond = (pd.montant_initial || 0) + (pd.avenants_pd?.reduce((s, a) => s + (a.montant || 0), 0) || 0)
      const consomme = ch.situations?.reduce((s, sit) => {
        return s + (sit.situation_pd?.filter(sp => sp.paiement_direct_id === pd.id).reduce((ss, sp) => ss + (sp.montant || 0), 0) || 0)
      }, 0) || 0
      return plafond > 0 && (consomme / plafond) >= 0.8
    }).length || 0)
  }, 0) || 0

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <Wallet size={24} />
        </div>
        <div>
          <h1>GESTALY</h1>
          <p>Pilotage Trésorerie</p>
        </div>
      </div>
      <nav className="sidebar-nav">
        {menuItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <item.icon size={20} />
            <span>{item.label}</span>
            {item.path === '/relances' && nbRelances > 0 && (
              <span className="nav-badge">{nbRelances}</span>
            )}
            {item.path === '/paiements-directs' && nbPdAlertes > 0 && (
              <span className="nav-badge">{nbPdAlertes}</span>
            )}
          </NavLink>
        ))}
      </nav>
      <style>{`
        .sidebar {
          position: fixed;
          left: 0;
          top: 0;
          height: 100vh;
          width: 260px;
          background: white;
          border-right: 1px solid #e2e8f0;
          display: flex;
          flex-direction: column;
          z-index: 40;
        }
        .sidebar-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1.5rem;
          border-bottom: 1px solid #e2e8f0;
        }
        .logo {
          width: 40px;
          height: 40px;
          background: linear-gradient(135deg, #0891b2, #06b6d4);
          border-radius: 0.75rem;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }
        .sidebar-header h1 {
          font-size: 1.125rem;
          font-weight: 700;
          color: #1e293b;
        }
        .sidebar-header p {
          font-size: 0.75rem;
          color: #0891b2;
          font-weight: 500;
        }
        .sidebar-nav {
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          flex: 1;
          overflow-y: auto;
        }
        .nav-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1rem;
          border-radius: 0.75rem;
          border: none;
          background: none;
          color: #64748b;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          width: 100%;
          text-align: left;
          text-decoration: none;
        }
        .nav-item:hover {
          background: #f1f5f9;
          color: #1e293b;
        }
        .nav-item.active {
          background: linear-gradient(135deg, #0e7490, #0891b2);
          color: white;
        }
        .nav-badge {
          margin-left: auto;
          background: #fee2e2;
          color: #dc2626;
          font-size: 0.75rem;
          padding: 0.125rem 0.5rem;
          border-radius: 9999px;
          font-weight: 600;
        }
        .nav-item.active .nav-badge {
          background: rgba(255,255,255,0.2);
          color: white;
        }
        .main-content {
          margin-left: 260px;
          padding: 2rem;
          min-height: 100vh;
          background: #f8fafc;
        }
      `}</style>
    </aside>
  )
}