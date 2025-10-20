<template>
  <div ref="main" class="map-container" @click="handleClick">
    <img ref="map" class="map-img" :src="HF4Map">
    <canvas ref="canvas" class="map-canvas" />
  </div>

</template>

<script lang="ts" setup>
import HF4Map from '@/assets/map.jpg'
import Panzoom from '@panzoom/panzoom'
import { draw } from './board-map/draw-function.js'
import type { MapData } from '~/utils/pathfinding/map-data';
import type { PanzoomObject } from '@panzoom/panzoom/src/types.js';


const mainElem = useTemplateRef<HTMLDivElement>('main');
const mapElem = useTemplateRef<HTMLImageElement>('map');
const canvasElem = useTemplateRef<HTMLCanvasElement>('canvas');
const panzoom = ref<PanzoomObject | null>(null);
const lastMousePos = ref<{ x: number, y: number } | null>(null);
const emit = defineEmits<{
  (e: 'map-click', pos: { x: number, y: number }): void
}>();
const props = defineProps<{
  dataToDraw: {
    path: Array<{ id: string, x: number, y: number }>,
    mapData: MapData
  }
}>();

onMounted(() => {
  console.log('elem');
  if (!mainElem.value || !mapElem.value || !canvasElem.value) {
    console.log('no elem', mainElem, mapElem, canvasElem);
    return;
  }
  console.log(mapElem.value);
  if (!mapElem.value.complete) {
    mapElem.value.addEventListener('load', setupAfterLoad);
  } else {
    setupAfterLoad();
  }
});

watchEffect(() => {
  console.log('drawing', props.dataToDraw);
  draw(canvasElem.value!, props.dataToDraw.mapData, props.dataToDraw.path, {}, lastMousePos.value, null);
});

function setupAfterLoad() {
  if (!mainElem.value || !mapElem.value || !canvasElem.value) {
    console.log('no elem', mainElem, mapElem, canvasElem);
    return;
  }
  canvasElem.value.width = mapElem.value.width
  canvasElem.value.height = mapElem.value.height

  panzoom.value = Panzoom(mainElem.value, {
    maxScale: 5,
    minScale: 0.5,
    disableZoom: false,
    step: 0.1,
    contain: 'outside',
  })
  mainElem.value.parentElement?.addEventListener('wheel', panzoom.value.zoomWithWheel)
  panzoom.value.pan(50, 50);
  console.log('panzoomed', mapElem.value);
}

function handleClick(event: PointerEvent) {
  console.log(panzoom.value?.getPan(), panzoom.value?.getScale());


  lastMousePos.value = getClickCoords(event);
  emit('map-click', lastMousePos.value);
}
function getClickCoords(event: PointerEvent) {

  const rect = canvasElem.value!.getBoundingClientRect()
  const x = event.offsetX / rect.width;
  const y = event.offsetY / rect.height;
  return { x, y }
}
</script>

<style scoped>
.map-container {
  height: 100vh;
  width: 100vw;
}

.map-img,
.map-canvas {
  position: absolute;
  top: 0;
  left: 0;
}
</style>