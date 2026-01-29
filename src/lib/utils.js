// Formater en devise EUR
export const fmt = (n) => {
  if (n == null || isNaN(n) || n === '') return '-'
  return new Intl.NumberFormat('fr-FR', { 
    style: 'currency', 
    currency: 'EUR', 
    maximumFractionDigits: 0 
  }).format(n)
}

// Formater une date
export const fmtDate = (d) => {
  if (!d) return '-'
  return new Date(d).toLocaleDateString('fr-FR')
}

// Calculer différence en jours
export const diffJours = (d1, d2) => {
  return Math.ceil((new Date(d1) - new Date(d2)) / 86400000)
}

// Ajouter des jours à une date
export const addDays = (d, n) => {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x.toISOString().split('T')[0]
}

// Date du jour
export const TODAY = new Date().toISOString().split('T')[0]

// Liste des mois
export const MONTHS = ['Janv', 'Fév', 'Mars', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc']
export const FULL_MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre']

// Générer liste de mois (24 mois à partir de 2025)
export const MDATA = Array.from({ length: 24 }, (_, i) => {
  const d = new Date(2025, i, 1)
  return {
    key: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'),
    label: MONTHS[d.getMonth()],
    full: FULL_MONTHS[d.getMonth()] + ' ' + d.getFullYear(),
    year: d.getFullYear(),
    month: d.getMonth()
  }
})

// Templates relances
export const TEMPLATES_RELANCE = {
  relance1: `Bonjour,

Sauf erreur de notre part, nous n'avons pas reçu le règlement de notre facture [FAC] d'un montant de [MT], dont l'échéance était le [DATE].

Merci de bien vouloir procéder au règlement.

Cordialement,
[SIG]`,
  relance2: `Bonjour,

Malgré notre rappel, notre facture [FAC] de [MT] reste impayée ([RET] jours de retard).

Nous vous remercions de régulariser rapidement.

Cordialement,
[SIG]`,
  relance3: `Bonjour,

Dernière relance avant contentieux.

Facture [FAC] - Montant: [MT] - Retard: [RET] jours.

Sans règlement sous 8 jours, transmission au service contentieux.

Cordialement,
[SIG]`
}
