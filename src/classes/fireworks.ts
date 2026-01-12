class Particle {
  public x: number
  public y: number
  public vx: number
  public vy: number
  public size: number
  public color: string
  public life: number
  public opacity: number

  constructor(x: number, y: number, vx: number, vy: number, size: number, color: string, life: number) {
    this.x = x
    this.y = y
    this.vx = vx
    this.vy = vy
    this.size = size
    this.color = color
    this.life = life
    this.opacity = 1
  }

  public update() {
    this.x += this.vx
    this.y += this.vy
    this.life--
    this.opacity = this.life / 100
  }

  public draw(context: CanvasRenderingContext2D) {
    context.beginPath()
    context.arc(this.x, this.y, this.size, 0, Math.PI * 2)
    context.fillStyle = `rgba(${this.color}, ${this.opacity})`
    context.fill()
  }
}

export class Fireworks {
  public context: CanvasRenderingContext2D | null
  public particles: Particle[]

  constructor(context: CanvasRenderingContext2D | null, particles?: Particle[]) {
    this.context = context
    this.particles = particles ?? []

    this.init = this.init.bind(this)
    this.animate = this.animate.bind(this)
  }

  public init(x: number, y: number) {
    for (let i = 0; i < 80; i++) {
      const angle = Math.random() * 2 * Math.PI
      const speed = Math.random() * 4 + 1
      const vx = Math.cos(angle) * speed
      const vy = Math.sin(angle) * speed
      const size = Math.random() * 4 + 1

      const color = `255, ${Math.floor(Math.random() * 155 + 100)}, ${Math.floor(Math.random() * 200 + 55)}`;

      this.particles.push(new Particle(x, y, vx, vy, size, color, 100))
    }

    requestAnimationFrame(this.animate)
  }

  public animate() {
    this.particles = this.particles.filter(({ life }) => life > 0)
    this.particles.forEach((particle) => {
      particle.update()
      particle.draw(this.context!)
    })

    if (this.particles.length < 1) return
    requestAnimationFrame(this.animate)
  }
}
