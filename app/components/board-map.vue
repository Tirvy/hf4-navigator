<template>
  <div ref="main">
    <img ref="map" :src="HF4Map">
    <canvas ref="canvas" />
  </div>

</template>

<script lang="ts" setup>
import HF4Map from '@/assets/map.jpg'
import Panzoom from '@panzoom/panzoom'


const mainElem = useTemplateRef<HTMLDivElement>('main');
const mapElem = useTemplateRef<HTMLImageElement>('map');
const canvasElem = useTemplateRef<HTMLCanvasElement>('canvas');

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

function setupAfterLoad() {
  if (!mainElem.value || !mapElem.value || !canvasElem.value) {
    console.log('no elem', mainElem, mapElem, canvasElem);
    return;
  }
  canvasElem.value.width = mapElem.value.width
  canvasElem.value.height = mapElem.value.height

  const panzoom = Panzoom(mapElem.value, {
    contain: 'outside'
  })
  panzoom.pan(50, 50);
  console.log('panzoomed', mapElem.value);
}
</script>

<style scoped></style>