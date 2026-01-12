export interface Point {
  x: number
  y: number
}

export class RobotPart {
  public x: number
  public y: number
  public width: number
  public height: number
  public lineWidth?: number

  private parts: Map<string, RobotPart> = new Map()
  protected context: CanvasRenderingContext2D | null

  constructor(context: CanvasRenderingContext2D | null, x: number, y: number, width: number, height: number, lineWidth?: number) {
    this.context = context
    this.x = x
    this.y = y
    this.width = width
    this.height = height
    this.lineWidth = lineWidth
  }

  public draw() {
    if (!this.context) return
    if (this.lineWidth !== undefined) {
      this.context.beginPath()
      this.context.lineWidth = this.lineWidth
      this.context.moveTo(this.x, this.y)
      this.context.lineTo(this.x + this.width, this.y + this.height)
      this.context.stroke()
    } else {
      this.context.fillRect(this.x, this.y, this.width, this.height)
    }
  }

  public addPart(key: string, part: RobotPart) {
    this.parts.set(key, part)
    return this.parts
  }

  public getPart(key: string) {
    return this.parts.get(key)
  }

  public removePart(key: string) {
    this.parts.delete(key)
    return this.parts
  }
}

export class RobotPartLine {
  public startPoint: Point
  public endPoint: Point
  public firstControlPoint: Point
  public lastControlPoint: Point
  public width: number
  public mainColor: string
  public bgColor: string


  private lines: Map<string, RobotPartLine> = new Map()
  protected context: CanvasRenderingContext2D | null
  protected _controlPointsExist = false
  public get controlPointsExist() {
    return this._controlPointsExist
  }

  constructor(context: CanvasRenderingContext2D | null, startPoint: Point, endPoint: Point, firstControlPoint: Point, lastControlPoint: Point, width?: number, mainColor?: string, bgColor?: string) {
    this.context = context
    this.startPoint = startPoint
    this.endPoint = endPoint
    this.firstControlPoint = firstControlPoint
    this.lastControlPoint = lastControlPoint
    this.width = width ?? 16
    this.mainColor = mainColor ?? '#e4e4e4'
    this.bgColor = bgColor ?? '#5a5e61'

    this.draw = this.draw.bind(this)
  }

  public draw() {
    this.drawLine(this.width + 2, this.mainColor)
    this.drawLine(this.width, this.bgColor)
  }

  private drawLine(width: number, color: string) {
    if (!this.context) return

    this.context.beginPath()
    this.context.lineWidth = width
    this.context.strokeStyle = color

    this.context.moveTo(this.startPoint.x, this.startPoint.y)
    this.context.bezierCurveTo(
      this.firstControlPoint.x,
      this.firstControlPoint.y,
      this.lastControlPoint.x,
      this.lastControlPoint.y,
      this.endPoint.x,
      this.endPoint.y
    )
    this.context.stroke()
  }

  public drawControlPoints() {
    if (!this.context) return

    this.context.beginPath()
    this.context.fillStyle = 'red'
    this.context.arc(this.firstControlPoint.x, this.firstControlPoint.y, 2, 0, Math.PI * 2)
    this.context.closePath()
    this.context.fill()

    this.context.beginPath()
    this.context.fillStyle = 'blue'
    this.context.arc(this.lastControlPoint.x, this.lastControlPoint.y, 2, 0, Math.PI * 2)
    this.context.closePath()
    this.context.fill()

    this._controlPointsExist = true
  }

  public addLine(key: string, line: RobotPartLine) {
    this.lines.set(key, line)
    return this.lines
  }

  public getLine(key: string) {
    return this.lines.get(key)
  }

  public getLines() {
    return this.lines
  }

  public removeLine(key: string) {
    this.lines.delete(key)
    return this.lines
  }
}

export class RobotHead extends RobotPart {
  static mainLineWidth = 12
  static outerLineWidth = 10
  static innerLineWidth = 1

  static mainLineColor = 'rgba(228, 228, 288, 0.7)'
  static outerLineColor = '#5a5e61'
  static innerLineColor = 'rgba(228, 228, 288, 0.6)'

  static backgroundColor = '#222'
  public winkStopped = false
  public mouthMode: 'surprise' | 'smile' | 'neutral' = 'smile'

  constructor(context: CanvasRenderingContext2D | null, x: number, y: number, width: number, height: number) {
    super(context, x, y, width, height)
    this.draw = this.draw.bind(this)
    this.wink = this.wink.bind(this)
  }

  public draw() {
    if (!this.context) return

    // main line
    this.context.lineJoin = 'round'
    this.context.lineWidth = RobotHead.mainLineWidth
    this.context.strokeStyle = RobotHead.mainLineColor
    this.context.fillStyle = RobotHead.backgroundColor

    this.context.strokeRect(this.x, this.y, this.width, this.height)
    this.context.fillRect(this.x - 1, this.y - 1, this.width - 2, this.height - 2)

    // outer line
    this.context.lineWidth = RobotHead.outerLineWidth
    this.context.strokeStyle = RobotHead.outerLineColor
    this.context.strokeRect(this.x, this.y, this.width, this.height)

    // inner line
    this.context.lineWidth = RobotHead.innerLineWidth
    this.context.strokeStyle = RobotHead.innerLineColor
    this.context.strokeRect(this.x + 5, this.y + 5, this.width - 10, this.height - 10)

    // eyes
    this.drawEyes()

    // brows
    this.drawBrows()

    // mouth
    this.drawMouth()
  }

  public drawEyes() {
    if (!this.context) return

    this.context.fillStyle = '#e4e4e4'
    if (!this.getPart('leftEye')) {
      const leftEye = new RobotPart(this.context, -30, -16, 18, 9)

      this.addPart('leftEye', leftEye)
    }
    if (!this.getPart('rightEye')) {
      const rightEye = new RobotPart(this.context, 12, -16, 18, 9)

      this.addPart('rightEye', rightEye)
    }

    this.getPart('leftEye')!.draw()
    this.getPart('rightEye')!.draw()
  }

  public drawBrows() {
    if (!this.context) return

    const leftEyebrow = new RobotPart(this.context, -33, -26, 24, 0, 2)
    const rightEyebrow = new RobotPart(this.context, 10, -26, 24, 0, 2)

    this.context.strokeStyle = '#e4e4e4'
    if (!this.getPart('leftEyebrow')) {
      this.addPart('leftEyebrow', leftEyebrow)
    }
    if (!this.getPart('rightEyebrow')) {
      this.addPart('rightEyebrow', rightEyebrow)
    }

    this.getPart('leftEyebrow')!.draw()
    this.getPart('rightEyebrow')!.draw()
  }

  public drawMouth() {
    if (!this.context) return

    this.context.beginPath()
    this.context.lineWidth = 2
    this.context.strokeStyle = '#e4e4e4'

    switch (this.mouthMode) {
      case 'smile':
        this.context.moveTo(-27, 16)
        this.context.quadraticCurveTo(0, 32, 26, 16)
        // this.context.bezierCurveTo(-6, 26, 14, 26, 22, 16)
        break

      case 'neutral':
        this.context.moveTo(-22, 16)
        this.context.lineTo(22, 16)
        break

      default:
        this.context.arc(0, 16, 8, 0, Math.PI * 2)
        break
    }

    this.context.stroke()
  }

  public wink(speed = 100) {
    let isActive = true

    const interval = setInterval(() => {
      const leftEye = this.getPart('leftEye')!
      const rightEye = this.getPart('rightEye')!

      if (!isActive) {
        leftEye.height += 2
        leftEye.y -= 1
      } else {
        leftEye.height -= 2
        leftEye.y += 1
      }

      if (!isActive) {
        rightEye.height += 2
        rightEye.y -= 1
      } else {
        rightEye.height -= 2
        rightEye.y += 1
      }

      if (leftEye.height <= 2) isActive = false
      else if (leftEye.height >= 9) {
        clearInterval(interval)

        if (this.winkStopped) this.winkStopped = false
        else setTimeout(() => this.wink(speed), 3000)
      }
    }, speed);
  }
}

export class RobotBody extends RobotPart {
  static mainLineColor = '#e4e4e4'
  static backgroundColor = '#5a5e61'

  constructor(context: CanvasRenderingContext2D | null, x: number, y: number, width: number, height: number) {
    super(context, x, y, width, height)
    this.context = context
  }

  public draw() {
    if (!this.context) return

    this.context.strokeStyle = RobotBody.mainLineColor
    this.context.fillStyle = RobotBody.backgroundColor

    this.context.strokeRect(this.x, this.y, this.width, this.height)
    this.context.fillRect(this.x + 1, this.y + 1, this.width - 2, this.height - 2)
  }
}

export class RobotHand extends RobotPartLine {
  static mainLineColor = '#e4e4e4'
  static backgroundColor = '#5a5e61'

  constructor(...args: ConstructorParameters<typeof RobotPartLine>) {
    super(...args)
  }

  public draw = (callback?: () => void) => {
    super.draw()

    this.context?.save()
    callback?.()

    this.drawFinger(
      'firstFinger',
      { x: this.endPoint.x + 7, y: this.endPoint.y },
      { x: this.endPoint.x - 3, y: this.endPoint.y - 27 },
      { x: this.endPoint.x + 7, y: this.endPoint.y },
      { x: this.endPoint.x + 7, y: this.endPoint.y - 30 },
      6
    )

    this.drawFinger(
      'secondFinger',
        { x: this.endPoint.x - 3, y: this.endPoint.y + 6 },
        { x: this.endPoint.x - 25, y: this.endPoint.y - 15 },
        { x: this.endPoint.x - 3, y: this.endPoint.y + 6 },
        { x: this.endPoint.x - 32, y: this.endPoint.y - 6 },
      6
    )

    this.context?.restore()
  }

  private drawFinger(key: string, startPoint: Point, endPoint: Point, firstControlPoint: Point, lastControlPoint: Point, width?: number) {
    if (!this.context) return

    if (!this.getLine(key)) {
      const finger = new RobotPartLine(
        this.context,
        startPoint,
        endPoint,
        firstControlPoint,
        lastControlPoint,
        width,
        RobotHand.backgroundColor,
        RobotHand.backgroundColor
      )

      this.addLine(key, finger)
    }

    this.getLine(key)!.draw()
    return this.getLine(key)
  }
}

export class Robot {
  protected context: CanvasRenderingContext2D | null
  public head: RobotHead | undefined
  public body: RobotBody | undefined
  public leftHand: RobotPartLine | undefined
  public rightHand: RobotPartLine | undefined
  public x = 0
  public y = 0

  constructor(context: CanvasRenderingContext2D | null, x?: number, y?: number) {
    if (x) this.x = x
    if (y) this.y = y
    this.context = context
  }

  public draw = () => {
    if (!this.context) return

    this.context.save()
    this.context.translate(this.x, this.y)

    // body
    this.body ??= new RobotBody(this.context, -40, 40, 80, 150)
    this.body.draw()

    // head
    this.head ??= new RobotHead(this.context, -50, -40, 100, 80)
    this.head.draw()

    // left hand
    this.leftHand ??= new RobotPartLine(
      this.context,
      { x: -38, y: 80 },
      { x: -80, y: 190 },
      { x: -70, y: 70 },
      { x: -80, y: 180 }
    )
    this.leftHand.draw()
    // this.leftHand.drawControlPoints()

    // right hand
    this.rightHand ??= new RobotPartLine(
      this.context,
      { x: 38, y: 80 },
      { x: 80, y: 190 },
      { x: 70, y: 70 },
      { x: 80, y: 180 }
    )
    this.rightHand.draw(/* () => {
      this.context?.translate(156, -81)
      this.context?.rotate(45)
    } */)
    // this.rightHand.drawControlPoints()

    this.context.restore()
  }
}

export default Robot
