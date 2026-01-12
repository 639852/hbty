<script setup lang="ts">
import { nextTick, ref, useTemplateRef, watch } from 'vue'
import { Fireworks, Robot, RobotPart } from '@/classes'
import { AnimatedText } from './components'

const isActive = ref(false)
const canvasEl = useTemplateRef('canvas')
const textEl = useTemplateRef('animated-text')

const { canvasWidth, canvasHeight } = getCanvasSize()
let context: CanvasRenderingContext2D | null = null
let robot: Robot
let fireworks: Fireworks
const fireworksEnabled = ref(false)

const text = `
С днём рождения! Поздравлять я не умею, поэтому, просто желаю всего наилучшего, прекратить перерабатывать, найти наконец тот самый баланс между работой и жизнью.
 Ну и конечно оставайся такой же позитивной и энергичной.
 Надеюсь поздравление хоть немного понравилось и подняло настроение).
 Всё, обнял, поднял, положил на место)
`

function getCanvasSize() {
  const pageInlinePadding = 40 * 2
  const pageBlockPadding = 32 * 2

  const x = Math.min(1024, innerWidth - pageInlinePadding)
  const y = Math.min(576, innerHeight - pageBlockPadding)

  return { canvasWidth: x, canvasHeight: y }
}

function init() {
  if (!canvasEl.value) return;

  canvasEl.value.width = canvasWidth
  canvasEl.value.height = canvasHeight
  context = canvasEl.value.getContext('2d')
  robot = new Robot(context, canvasWidth / 2, canvasHeight + 50)
  fireworks = new Fireworks(context)

  const callback = () => {
    requestAnimationFrame(callback)
    clear()
    robot.draw()
    if (fireworksEnabled.value) createExplosion()
  }

  requestAnimationFrame(() => {
    callback()
    setTimeout(firstAppearance, 1000)
  })
}

function firstAppearance() {
  const leftEye = robot.head!.getPart('leftEye')!
  const rightEye = robot.head!.getPart('rightEye')!
  let minY = -60
  let y = 0

  leftEye.height = 4
  rightEye.height = 4
  leftEye.x -= 4
  rightEye.x -= 4

  const callback = () => {
    if (y > minY && minY === -60) y -= 2
    else if (y <= minY) {
      minY = -55
      y += 2
    } else {
      moveEyes(leftEye, rightEye)
      return
    }

    requestAnimationFrame(callback)
    robot.y = canvasHeight + 50 + y
  }

  requestAnimationFrame(callback)
}

function moveEyes(leftEye: RobotPart, rightEye: RobotPart) {
  const initialLeftEyeX = leftEye.x + 4
  const initialRightEyeX = rightEye.x + 4
  let directionLeft = false
  let count = 4

  const callback = () => {
    if (count <= 0) {
      leftEye.x = initialLeftEyeX
      rightEye.x = initialRightEyeX

      setTimeout(() => resetEyes(leftEye, rightEye), 500)
      return
    }

    if (leftEye.x < initialLeftEyeX + 4 && !directionLeft) {
      leftEye.x += 0.08 * count
      rightEye.x += 0.08 * count
    } else if (rightEye.x > initialRightEyeX - 4 && directionLeft) {
      leftEye.x -= 0.08 * count
      rightEye.x -= 0.08 * count
    } else {
      directionLeft = !directionLeft
      count--

      setTimeout(callback, 500)
      return
    }

    requestAnimationFrame(callback)
  }

  requestAnimationFrame(callback)
}

function resetEyes(leftEye: RobotPart, rightEye: RobotPart) {
  leftEye.height = 9
  rightEye.height = 9
  robot.head!.mouthMode = 'surprise'

  let minY = -100
  let y = -60

  const callback = () => {
    if (y > minY && minY === -100) y -= 2
    else if (y <= minY) {
      minY = -80
      y += 2
    } else {
      setTimeout(startGreetings, 1000)
      return
    }

    requestAnimationFrame(callback)
    robot.y = canvasHeight + 50 + y
  }

  requestAnimationFrame(callback)
}

function startGreetings() {
  let y = -50

  robot.head!.mouthMode = 'smile'

  const callback = () => {
    if (y > -canvasHeight / 3 + 10) y -= 2
    else {
      raiseHand()
      return
    }

    requestAnimationFrame(callback)
    robot.y = canvasHeight + y
  }

  setTimeout(callback, 500)
}

function raiseHand() {
  if (!robot.rightHand) return
  const { endPoint: ep, lastControlPoint: cp } = robot.rightHand

  const basePoints = [
    { endX: ep.x, endY: ep.y, controlX: cp.x, controlY: cp.y },
    { endX: 150, endY: 60, controlX: 100, controlY: 160 },
  ]
  const points: typeof basePoints = []
  const frames = 40
  let i = 0

  for (let i = 1; i <= frames; i++) {
    points.push({
      endX: basePoints[0]!.endX + ((basePoints[1]!.endX - basePoints[0]!.endX) / (frames - 1) * i),
      endY: basePoints[0]!.endY + ((basePoints[1]!.endY - basePoints[0]!.endY) / (frames - 1) * i),
      controlX: basePoints[0]!.controlX + ((basePoints[1]!.controlX - basePoints[0]!.controlX) / (frames - 1) * i),
      controlY: basePoints[0]!.controlY + ((basePoints[1]!.controlY - basePoints[0]!.controlY) / (frames - 1) * i),
    })
  }

  const callback = () => {
    if (!robot.rightHand) return
    if (!points[i]) {
      greet()
      return
    }
    requestAnimationFrame(callback)

    robot.rightHand.endPoint.x = points[i]!.endX
    robot.rightHand.endPoint.y = points[i]!.endY
    robot.rightHand.lastControlPoint.x = points[i]!.controlX
    robot.rightHand.lastControlPoint.y = points[i]!.controlY
    i++
  }

  requestAnimationFrame(callback)
}

function greet() {
  if (!robot.rightHand) return
  const { endPoint, lastControlPoint: controlPoint } = robot.rightHand
  const initialEndPointX = endPoint.x
  let directionLeft = false
  let count = 4

  const callback = () => {
    if (count <= 0) {
      setTimeout(() => {
        think()
        robot.head!.mouthMode = 'neutral'
        robot.head!.getPart('leftEyebrow')!.height -= 2
        robot.head!.getPart('rightEyebrow')!.y -= 2
      }, 500)
      return
    }

    if (endPoint.x < initialEndPointX + 10 && !directionLeft) {
      endPoint.x += 0.4
      endPoint.y += 0.4
      controlPoint.x -= 0.4
    } else if (endPoint.x > initialEndPointX - 10 && directionLeft) {
      endPoint.x -= 0.4
      endPoint.y -= 0.4
      controlPoint.x += 0.4
    } else {
      directionLeft = !directionLeft
      count--

      requestAnimationFrame(callback)
      return
    }

    requestAnimationFrame(callback)
  }

  requestAnimationFrame(callback)
}

function think() {
  if (!robot.rightHand) return
  const { endPoint: ep, lastControlPoint: lcp, firstControlPoint: fcp } = robot.rightHand

  const basePoints = [
    { endX: ep.x, endY: ep.y, firstX: fcp.x, firstY: fcp.y, lastX: lcp.x, lastY: lcp.y },
    { endX: 0, endY: 32, firstX: fcp.x + 12, firstY: fcp.y + 64, lastX: 0, lastY: 64 },
  ]
  const points: typeof basePoints = []
  const frames = 40
  let i = 0

  for (let i = 1; i <= frames; i++) {
    points.push({
      endX: basePoints[0]!.endX + ((basePoints[1]!.endX - basePoints[0]!.endX) / (frames - 1) * i),
      endY: basePoints[0]!.endY + ((basePoints[1]!.endY - basePoints[0]!.endY) / (frames - 1) * i),
      firstX: basePoints[0]!.firstX + ((basePoints[1]!.firstX - basePoints[0]!.firstX) / (frames - 1) * i),
      firstY: basePoints[0]!.firstY + ((basePoints[1]!.firstY - basePoints[0]!.firstY) / (frames - 1) * i),
      lastX: basePoints[0]!.lastX + ((basePoints[1]!.lastX - basePoints[0]!.lastX) / (frames - 1) * i),
      lastY: basePoints[0]!.lastY + ((basePoints[1]!.lastY - basePoints[0]!.lastY) / (frames - 1) * i),
    })
  }

  const callback = () => {
    if (!robot.rightHand) return
    if (!points[i]) {
      setTimeout(() => {
        robot.head!.wink(50)
        robot.head!.winkStopped = true
      }, 200);

      setTimeout(() => {
        robot.head!.wink(50)
        robot.head!.winkStopped = true
      }, 700);

      setTimeout(remember, 2000);
      return
    }
    requestAnimationFrame(callback)

    robot.rightHand.endPoint.x = points[i]!.endX
    robot.rightHand.endPoint.y = points[i]!.endY
    robot.rightHand.firstControlPoint.x = points[i]!.firstX
    robot.rightHand.firstControlPoint.y = points[i]!.firstY
    robot.rightHand.lastControlPoint.x = points[i]!.lastX
    robot.rightHand.lastControlPoint.y = points[i]!.lastY
    i++
  }

  requestAnimationFrame(callback)
}

function remember() {
  if (!robot.head) return

  robot.head.mouthMode = 'surprise'
  robot.head.getPart('leftEyebrow')!.height += 2
  robot.head.getPart('leftEyebrow')!.y -= 2

  setTimeout(() => {
    if (!robot.head) return
    robot.head.mouthMode = 'smile'
    robot.head.getPart('leftEyebrow')!.y += 4
    robot.head.getPart('rightEyebrow')!.y += 4

    const { leftHand, rightHand } = robot

    leftHand!.endPoint = { x: leftHand!.endPoint.x - 20, y: -leftHand!.endPoint.y / 4 }
    leftHand!.lastControlPoint = { x: leftHand!.lastControlPoint.x - 20, y: -leftHand!.lastControlPoint.y / 4 }
    rightHand!.endPoint = { x: -leftHand!.endPoint.x, y: leftHand!.endPoint.y }
    rightHand!.lastControlPoint = { x: -leftHand!.lastControlPoint.x, y: leftHand!.lastControlPoint.y }
    rightHand!.firstControlPoint = { x: -leftHand!.firstControlPoint.x, y: leftHand!.firstControlPoint.y }

    fireworksEnabled.value = true
  }, 1000);
}

function createExplosion() {
  if (fireworks.particles.length < 1) {
    const minX = canvasWidth * 0.10
    const maxX = canvasWidth * 0.90
    const minY = canvasHeight * 0.10
    const maxY = canvasHeight * 0.30

    const x = Math.floor(Math.random() * (maxX - minX + 1) + minX)
    const y = Math.floor(Math.random() * (maxY - minY + 1) + minY)

    fireworks.init(x, y)
  }
}

function clear() {
  const { width = 0, height = 0 } = canvasEl.value ?? {}

  context?.clearRect(0, 0, width, height)
}

watch(canvasEl, (value) => {
  if (value) init()
})

watch(fireworksEnabled, async (value) => {
  await nextTick()
  if (value) textEl.value?.animate()
}, { flush: 'post' })
</script>

<template>
  <main class="main">
    <div v-if="fireworksEnabled" class="canvas text">
      <AnimatedText ref="animated-text" :text="text.trim()" />
    </div>

    <Transition name="fade" mode="out-in">
      <canvas v-if="isActive" ref="canvas" class="canvas">
        У вас отключен javascript :(
      </canvas>

      <button v-else class="button" @click="isActive = !isActive">
        <span>Нажми на меня</span>
      </button>
    </Transition>
  </main>
</template>

<style>
*, *::before, *::after {
  margin: 0;
  padding: 0;
  border: 0;
  box-sizing: border-box;
}

body {
  font-family: monospace;
  font-size: 14px;

  background: #212121;
  color: #e4e4e4;
}

button {
  font-family: inherit;
  font-size: inherit;

  background: none;
  color: inherit;
  cursor: pointer;
}

.main {
  display: flex;
  justify-content: center;
  align-items: center;

  min-height: 100svh;
  padding: 32px 40px;
}

.button {
  padding: 16px 24px;
  font-size: 24px;

  border-radius: 16px;
  box-shadow: inset 0 0 12px, inset 0 0 12px;
  transition: box-shadow 300ms;
}

.button:hover {
  box-shadow: inset 0 0 20px, inset 0 0 20px;
}

.button:hover span {
  animation: shake 300ms ease-in-out;
}

span {
  display: inline-block;
}

@keyframes shake {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-25%);
  }
}

.canvas {
  width: 100%;
  max-width: 1024px;
  aspect-ratio: 16 / 9;
  border: 1px solid #aaa;
}

.text {
  position: absolute;
  left: 50%;
  top: 50%;

  padding: 24px;
  transform: translate(-50%, -50%);
  white-space: pre-wrap;
  font-size: 20px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 500ms ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
