// Lienzo de píxeles para los avatares, el favicon y el mapa: dibuja por capas y le pone
// a cada una el contorno azul de Lemon.

export const OUTLINE = "#14285a";

export class Canvas {
  /** `size` es el ancho; sin alto, es cuadrado. */
  constructor(size = 32, height = size) {
    this.size = size;
    this.height = height;
    this.px = new Map();
  }
  set(x, y, color) {
    if (x < 0 || y < 0 || x >= this.size || y >= this.height) return this;
    if (color) this.px.set(y * this.size + x, color);
    else this.px.delete(y * this.size + x);
    return this;
  }
  get(x, y) {
    return x < 0 || y < 0 || x >= this.size || y >= this.height ? undefined : this.px.get(y * this.size + x);
  }
  rect(x0, y0, x1, y1, color) {
    for (let y = y0; y <= y1; y += 1) for (let x = x0; x <= x1; x += 1) this.set(x, y, color);
    return this;
  }
  /** Filas [y, x0, x1]. */
  rows(list, color) {
    for (const [y, x0, x1] of list) this.rect(x0, y, x1, y, color);
    return this;
  }
  /** Filas [y, x0, x1] repetidas en espejo. */
  mirror(list, color) {
    this.rows(list, color);
    return this.rows(list.map(([y, x0, x1]) => [y, this.size - 1 - x1, this.size - 1 - x0]), color);
  }
  ellipse(cx, cy, rx, ry, color) {
    for (let y = 0; y < this.height; y += 1)
      for (let x = 0; x < this.size; x += 1)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.set(x, y, color);
    return this;
  }
  line(x0, y0, x1, y1, color, width = 1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= steps; i += 1) {
      const x = Math.round(x0 + ((x1 - x0) * i) / steps);
      const y = Math.round(y0 + ((y1 - y0) * i) / steps);
      this.rect(x, y, x + width - 1, y, color);
    }
    return this;
  }
  /** Dibuja una capa encima, con contorno por fuera (arriba, abajo y a los lados). */
  layer(draw, outline = OUTLINE) {
    const layer = new Canvas(this.size, this.height);
    draw(layer);
    if (outline) {
      for (const key of layer.px.keys()) {
        const x = key % this.size;
        const y = (key - x) / this.size;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
          if (!layer.get(x + dx, y + dy)) this.set(x + dx, y + dy, outline);
      }
    }
    for (const [key, color] of layer.px) this.px.set(key, color);
    return this;
  }
  /** SVG compacto: un trazo por color, con los píxeles seguidos unidos. */
  svg() {
    const paths = new Map();
    for (let y = 0; y < this.height; y += 1)
      for (let x = 0; x < this.size; x += 1) {
        const color = this.get(x, y);
        if (!color) continue;
        let end = x;
        while (this.get(end + 1, y) === color) end += 1;
        paths.set(color, `${paths.get(color) ?? ""}M${x} ${y}h${end - x + 1}v1h-${end - x + 1}z`);
        x = end;
      }
    const body = [...paths].map(([color, d]) => `<path fill="${color}" d="${d}"/>`).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.size} ${this.height}" shape-rendering="crispEdges">${body}</svg>`;
  }
}
