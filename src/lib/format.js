// 12000 -> "12 000 MRU"
export function formatPrix(valeur) {
  if (valeur === null || valeur === undefined) return 'Prix sur demande'
  const entier = Math.round(Number(valeur))
  return entier.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' MRU'
}
