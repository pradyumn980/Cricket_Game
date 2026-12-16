
export function normalizeName(name) {
  return String(name ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

const aliasGroups = [
  ['Rohit Sharma', 'Rohit Gurunath Sharma'],
  ['Virat Kohli', 'V Kohli'],
  ['David Warner', 'David Andrew Warner'],
  ['MS Dhoni', 'Mahendra Singh Dhoni'],
  ['AB de Villiers', 'Abraham Benjamin de Villiers'],
  ['KL Rahul', 'Kannur Lokesh Rahul'],
  ['Suryakumar Yadav', 'Surya Kumar Yadav'],
  ['Yuzvendra Chahal', 'Yuzi Chahal'],
  ['Chris Gayle', 'Christopher Henry Gayle'],
  ['Steve Smith', 'Steven Smith', 'Steven Peter Devereux Smith'],
  ['Jos Buttler', 'Joseph Charles Buttler'],
  ['Faf du Plessis', 'Francois du Plessis'],
  ['Jasprit Bumrah', 'Jasprit Jasbirsingh Bumrah']
]

const aliasMap = new Map()

aliasGroups.forEach(group => {
  const canonical = normalizeName(group[0])

  group.forEach(name => {
    aliasMap.set(normalizeName(name), canonical)
  })
})

export function canonicalName(name) {
  const normalized = normalizeName(name)

  return aliasMap.get(normalized) || normalized
}
