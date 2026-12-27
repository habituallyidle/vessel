// The first hero frame embeds this function verbatim. Keep it self-contained.
// Both landscapes use the point where the river meets the sun as their origin.
export function vermilion() {
  const { sin, cos, PI } = Math
  const paper = "#fff8f5"
  let seed = 61818
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const flecks = Array.from({ length: 160 }, () => [random(), random(), random(), random()])

  // A fixed tile keeps the paper texture still while the water moves.
  const tile = document.createElement("canvas")
  tile.width = tile.height = 192
  const grain = tile.getContext("2d")
  const image = grain.createImageData(192, 192)
  for (let i = 0; i < image.data.length; i += 4) {
    const a = random()
    image.data[i] = a > 0.5 ? 255 : 86
    image.data[i + 1] = a > 0.5 ? 250 : 27
    image.data[i + 2] = a > 0.5 ? 245 : 41
    image.data[i + 3] = Math.round(Math.abs(a - 0.5) * 19)
  }
  grain.putImageData(image, 0, 0)
  const texture = grain.createPattern(tile, "repeat")

  function wash(g, w, h, colors) {
    g.save()
    g.scale(w, h)
    const ramp = g.createRadialGradient(0, 0, 0, 0, 0, 1)
    colors.forEach((color, i) => ramp.addColorStop(i / (colors.length - 1), color))
    g.fillStyle = ramp
    g.fillRect(-1, -1, 2, 2)
    g.restore()
  }

  function sky(g, phase, radius) {
    g.save()
    wash(g, 465, 292, ["#ffcfacde", "#ffdfc8de", "#ffe9dc88", "#fff8f500"])
    wash(g, 415, 83, ["#ffad85ad", "#ffbd981f", "#ffc29800"])
    const y = -radius * 0.57 + 1.4 * cos(phase)
    const sun = g.createLinearGradient(0, y - radius, 0, 0)
    sun.addColorStop(0, "#cb0b32")
    sun.addColorStop(0.41, "#f73736")
    sun.addColorStop(0.79, "#ff7948")
    sun.addColorStop(1, "#ffcf86")
    g.save()
    g.beginPath()
    g.arc(0, y, radius, 0, 2 * PI)
    g.clip()
    g.fillStyle = sun
    g.fillRect(-radius, y - radius, 2 * radius, 2 * radius)
    g.fillStyle = "#ffedd5"
    for (let i = 0; i < 10; i++) {
      g.globalAlpha = 0.18 + 0.045 * i
      g.fillRect(-radius, -31 + 3.5 * i, 2 * radius, 0.38 + i * 0.13)
    }
    g.fillStyle = texture
    g.globalAlpha = 0.8
    g.fillRect(-radius, y - radius, 2 * radius, 2 * radius)
    g.restore()
    for (let i = 0; i < 17; i++) {
      const x = 190 * sin(i * 15.7 + 0.32) + 131 * sin(i * 3.31 + 0.8) + 7 * sin(i + phase)
      g.fillStyle = i % 2 ? "#da4a36" : "#fffbef"
      g.globalAlpha = i % 2 ? 0.13 : 0.77
      g.fillRect(x - 22, -3 - i * 5.3 + sin(i) * 2, 17 + ((i * 71) % 99), 0.65)
    }
    g.fillStyle = "#ad3027"
    for (const [u, v, z, f] of flecks) {
      g.globalAlpha = (1 - v) * z * (0.65 + 0.35 * sin(phase + f * 9)) * 0.46
      g.beginPath()
      const x = (u - 0.5) * 763 + 7 * sin(phase + u * 15)
      const y = 7 - 315 * v * v + 6 * cos(phase + u * 7)
      g.arc(x, y, 0.27 + f * f * 1.05, 0, 2 * PI)
      g.fill()
    }
    g.restore()
  }

  function reflection(g, phase) {
    g.save()
    wash(g, 71, 12, ["#fffce3", "#ffeabb95", "#ffbf7900"])
    wash(g, 39, 1.65, ["#fffff5", "#ffed9900"])
    g.fillStyle = "#fffceb"
    for (let k = 0; k < 6; k++) {
      const len = 6 + (6 - k) * (5 + cos(k * 12.55 + phase) * 1.5)
      g.globalAlpha = 0.7 - 0.085 * k
      g.fillRect(sin(k * 51 + phase) * 3 - len / 2, k * 2.38, len, 0.75)
    }
    g.restore()
  }

  function bank(depth, side) {
    const t = Math.min(1, depth * 0.94)
    const [r, g, b] = side > 0 ? [14, 55, 36] : [5, 37, 27]
    return "rgb(" + Math.round(255 - r * t) + "," + Math.round(241 - g * t) + "," + Math.round(222 - b * t) + ")"
  }
  function thread(j) {
    if ((j > -0.59 && j < -0.48) || (j > 0.53 && j < 0.57)) return { ink: "#fff1dd", opacity: 0.94 }
    return { ink: j > 0.34 ? "#720626" : j < -0.31 ? "#ff6748" : "#ea0d36", opacity: 0.61 }
  }
  return { paper, sky, bank, thread, reflection, texture }
}
