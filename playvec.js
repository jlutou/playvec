// Pass directly to page.evaluate() after the application is ready.
export function capture() {
  const nodes = [...document.querySelectorAll('[data-pv]')].map(element => {
    const parent = element.parentElement?.closest('[data-pv]')
    const rect = element.getBoundingClientRect()
    const origin = parent?.getBoundingClientRect()
    return {
      id: element.getAttribute('data-pv'),
      parent: parent?.getAttribute('data-pv') ?? null,
      x: rect.x - (origin?.x ?? 0),
      y: rect.y - (origin?.y ?? 0),
      width: rect.width,
      height: rect.height
    }
  })
  return {version: 1, viewport: [innerWidth, innerHeight], nodes}
}

const fields = ['x', 'y', 'width', 'height']

function index(snapshot) {
  if (snapshot?.version !== 1 || !Array.isArray(snapshot.viewport) ||
      snapshot.viewport.length !== 2 || !snapshot.viewport.every(v => Number.isFinite(v) && v > 0) ||
      !Array.isArray(snapshot.nodes) || !snapshot.nodes.length) {
    throw new Error('Invalid or empty PlayVec snapshot')
  }
  const nodes = new Map()
  for (const node of snapshot.nodes) {
    if (typeof node?.id !== 'string' || !node.id.trim() || nodes.has(node.id)) {
      throw new Error('Missing or duplicate data-pv key')
    }
    if (!fields.every(k => Number.isFinite(node[k])) || node.width < 0 || node.height < 0) {
      throw new Error('Invalid box for ' + node.id)
    }
    nodes.set(node.id, node)
  }
  const checked = new Set()
  for (const id of nodes.keys()) {
    const path = new Set()
    let key = id
    while (key !== null && !checked.has(key)) {
      if (!nodes.has(key) || path.has(key)) throw new Error('Invalid parent chain for ' + id)
      path.add(key)
      key = nodes.get(key).parent
    }
    for (const key of path) checked.add(key)
  }
  return nodes
}

export function compare(before, after, {tolerance = 0} = {}) {
  if (!Number.isFinite(tolerance) || tolerance < 0) throw new Error('Invalid tolerance')
  const left = index(before)
  const right = index(after)
  if (before.viewport.some((v, i) => v !== after.viewport[i])) {
    throw new Error('Viewport mismatch')
  }
  const changes = []
  for (const id of [...new Set([...left.keys(), ...right.keys()])].sort()) {
    const a = left.get(id)
    const b = right.get(id)
    if (!a || !b) {
      changes.push({id, type: a ? 'removed' : 'added', parent: (a ?? b).parent})
      continue
    }
    const moved = a.parent !== b.parent
    if (moved) changes.push({id, type: 'reparented', from: a.parent, to: b.parent})
    for (const field of fields) {
      if (moved && (field === 'x' || field === 'y')) continue
      const delta = b[field] - a[field]
      if (Math.abs(delta) > tolerance) {
        changes.push({id, parent: b.parent, field, from: a[field], to: b[field], delta})
      }
    }
  }
  return changes
}
