
export function draw(canvas, mapData, highlightedPath, globalOptions, mousePos, pathOrigin) {
  if (!mapData) return
  const { points } = mapData
  const ctx = canvas.getContext('2d');
  const {width, height} = ctx.canvas
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.lineWidth = 2;
    for (let pId in points) {
      const p = points[pId]
      if (p.type === 'venus') {
        if (!globalOptions.venusFlybyAvailable) {
          ctx.save()
          ctx.lineWidth = 8
          ctx.strokeStyle = "red"
          ctx.lineCap = "round"
          ctx.beginPath()
          const r = 15
          ctx.moveTo(p.x * width - r, p.y * height - r)
          ctx.lineTo(p.x * width + r, p.y * height + r)
          ctx.moveTo(p.x * width + r, p.y * height - r)
          ctx.lineTo(p.x * width - r, p.y * height + r)
          ctx.stroke()
          ctx.restore()
        }
        ctx.save()
        ctx.font = 'italic bold 14px helvetica'
        ctx.fillStyle = 'white'
        ctx.shadowColor = 'black'
        ctx.shadowOffsetX = 1
        ctx.shadowOffsetY = 1
        ctx.textBaseline = 'bottom'
        ctx.textAlign = 'center'
        ctx.fillText(`Press [V] to toggle`, p.x * width, p.y * height - 25)
        ctx.restore()
      }
    }
    const nearest = nearestPoint(mapData, mousePos.x, mousePos.y, id => points[id].type !== 'decorative')
    if (nearest != null) {
      const p = points[nearest]
      ctx.save()
      ctx.strokeStyle = "yellow"
      ctx.lineWidth = 4
      ctx.shadowColor = 'rgba(0,0,0,0.5)'
      ctx.shadowBlur = 5
      ctx.beginPath()
      ctx.arc(p.x * width, p.y * height, 15, 0, 2*Math.PI)
      ctx.stroke()
      ctx.restore()
    }
    if (pathOrigin != null) {
      const p = points[pathOrigin]
      ctx.save()
      ctx.strokeStyle = "red"
      ctx.lineWidth = 4
      ctx.shadowColor = 'rgba(0,0,0,0.5)'
      ctx.shadowBlur = 5
      ctx.beginPath()
      ctx.arc(p.x * width, p.y * height, 15, 0, 2*Math.PI)
      ctx.stroke()
      ctx.restore()

      // for (const pId in points) {
      //   const p = points[pId]
      //   if (p.type === 'site' && p.siteWater >= globalOptions.isru) {
      //     ctx.save()
      //     ctx.font = 'bold 70px helvetica'
      //     ctx.shadowColor = 'black'
      //     ctx.shadowOffsetX = 0
      //     ctx.shadowOffsetY = 0
      //     ctx.shadowBlur = 10
      //     ctx.textBaseline = 'middle'
      //     ctx.textAlign = 'center'
      //     const path = drawPath(pathData, pathOrigin, pId)
      //     const weight = pathWeight(path)[0]
      //     const colors = [
      //       '#ffffb2',
      //       '#fecc5c',
      //       '#fd8d3c',
      //       '#f03b20',
      //       '#bd0026',
      //     ]
      //     ctx.fillStyle = colors[Math.min(colors.length - 1, weight)]
      //     ctx.fillText(weight.toString(), p.x * width, p.y * height)
      //     ctx.restore()
      //   }
      // }
  }
  if (highlightedPath && highlightedPath.length > 0) {
    ctx.save()
    ctx.lineWidth = 20
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = 'rgba(214,15,122,0.7)'
    const p0 = mapData.points[highlightedPath[0].node]
    ctx.beginPath()
    ctx.moveTo(p0.x * width, p0.y * height)
    for (let p of highlightedPath.slice(1)) {
      const point = mapData.points[p.node]
      ctx.lineTo(point.x * width, point.y * height)
    }
    ctx.stroke()
    ctx.restore()
  }
}

function nearestPoint(mapData, testX, testY, filter = undefined) {
  let closest = null
  let dist = Infinity
  for (const pId in mapData.points) {
    if (filter && !filter(pId)) continue
    const {x, y} = mapData.points[pId]
    const dx = x - testX
    const dy = y - testY
    const testDist = Math.sqrt(dx*dx + dy*dy)
    if (testDist < dist) {
      closest = pId
      dist = testDist
    }
  }
  if (dist < 0.02)
    return closest
}