import { Robot, RobotPartLine } from '@/classes'

import type { Ref } from 'vue'

function useRobotHands(canvasEl: Ref<HTMLCanvasElement | null>) {
  function addMoveToRobotHands(robot: Robot) {
    if (!canvasEl.value) return
    let startMove = false

    canvasEl.value.addEventListener('mousedown', () => {
      startMove = true
    })
    canvasEl.value.addEventListener('mouseup', () => {
      startMove = false
    })

    canvasEl.value.addEventListener('mousemove', ({ offsetX, offsetY }) => {
      if (!startMove) return

      if (robot.leftHand?.controlPointsExist) {
        console.log('X:', offsetX, 'Y:', offsetY)

        setRobotHandPoints(robot.leftHand, offsetX - robot.x, offsetY - robot.y)
      }
      if (robot.rightHand?.controlPointsExist) {
        console.log('X:', offsetX, 'Y:', offsetY)

        setRobotHandPoints(robot.rightHand, offsetX - robot.x, offsetY - robot.y)
      }

      robot.leftHand?.getLines().forEach((line) => {
        if (!line.controlPointsExist) return
        console.log('X:', offsetX, 'Y:', offsetY)

        setRobotHandPoints(line, offsetX - robot.x, offsetY - robot.y)
      })

      robot.rightHand?.getLines().forEach((line) => {
        if (!line.controlPointsExist) return
        console.log('X:', offsetX, 'Y:', offsetY)

        setRobotHandPoints(line, offsetX - robot.x, offsetY - robot.y)
      })
    })
  }

  function setRobotHandPoints(hand: RobotPartLine, x: number, y: number) {
    const { firstControlPoint, lastControlPoint, endPoint } = hand

    const firstControlPointRange = {
      x: [firstControlPoint.x - 10, firstControlPoint.x + 10],
      y: [firstControlPoint.y - 10, firstControlPoint.y + 10]
    }
    const lastControlPointRange = {
      x: [lastControlPoint.x - 10, lastControlPoint.x + 10],
      y: [lastControlPoint.y - 10, lastControlPoint.y + 10]
    }
    const endPointRange = {
      x: [endPoint.x - 10, endPoint.x + 10],
      y: [endPoint.y - 10, endPoint.y + 10]
    }

    if (x >= firstControlPointRange.x[0]! && firstControlPointRange.x[1]! >= x) {
      if (y >= firstControlPointRange.y[0]! && firstControlPointRange.y[1]! >= y) {
        firstControlPoint.x = x
        firstControlPoint.y = y
      }
    }

    if (x >= lastControlPointRange.x[0]! && lastControlPointRange.x[1]! >= x) {
      if (y >= lastControlPointRange.y[0]! && lastControlPointRange.y[1]! >= y) {
        lastControlPoint.x = x
        lastControlPoint.y = y
      }
    }

    if (x >= endPointRange.x[0]! && endPointRange.x[1]! >= x) {
      if (y >= endPointRange.y[0]! && endPointRange.y[1]! >= y) {
        endPoint.x = x
        endPoint.y = y
      }
    }
  }

  return { addMoveToRobotHands }
}

export default useRobotHands
