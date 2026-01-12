<script setup lang="ts">
import { onMounted } from 'vue'

interface AnimatedTextProps {
  text: string;
}
const props = defineProps<AnimatedTextProps>()

function animate() {
  const content = document.querySelector('.animated-text')

  content!.innerHTML = ''
  for (let i = 0; i < props.text.length; i++) {
    const span = document.createElement('span')
    const letter = props.text[i]?.replace(' ', '&nbsp;') ?? ''

    span.innerHTML = letter
    span.style.animationDelay = `${i * 50}ms`

    content!.appendChild(span)
  }
}

onMounted(animate)
defineExpose({ animate })
</script>

<template>
  <div class="animated-text"></div>
</template>

<style scoped>
.animated-text {
  display: flex;
  flex-wrap: wrap;

  overflow: hidden;
  letter-spacing: 0.03em;
  line-height: 1.7;
}

.animated-text :deep(span) {
  font-weight: 500;
  overflow: hidden;
  animation: text 200ms 0s 1 normal both running linear;
}

@keyframes text {
  0% {
    transform: translateY(20px) scaleX(0.7) rotate(45deg);
    opacity: 0;
  }

  70% {
    transform: translateY(-2px) scaleY(0.7) rotate(10deg);
  }
}
</style>
