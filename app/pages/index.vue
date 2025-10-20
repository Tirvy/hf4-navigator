<template>
    <UContainer>
        <UDrawer title="destinations" direction="top" :overlay="false">
            <template #content>
                <destination-input />
            </template>
        </UDrawer>

        <UContainer class="inset-y-0 flex-col flex max-h-screen">
            <div class="overflow-hidden shrink">
                <BoardMap class="shrink" :data-to-draw="dataToDraw" @map-click="handleMapClick" />
            </div>

            <div class="bg-default bottom-0 inset-x-0 flex justify-center">
                <UDrawer title="setting" direction="left" :overlay="false">
                    <UButton label="settings" />

                    <template #content>
                        <form @submit="onSubmit">
                            <UFormField label="Thrust">
                                <UCheckbox v-model="settings.useThrust" />
                            </UFormField>
                            <UFormField label="Thrust">
                                <UInputNumber v-model="settings.thrust" :min="0" :disabled="!settings.useThrust" />
                            </UFormField>
                            <UFormField label="Burn Cost">
                                <UInputNumber v-model="settings.burnCost" :min="1" :disabled="!settings.useThrust" />
                            </UFormField>
                            <UFormField label="Bonus Pivots">
                                <UInputNumber v-model="settings.bonusPivots" :min="0" />
                            </UFormField>
                            <UFormField label="ISRU">
                                <UInputNumber v-model="settings.isru" :min="0" :max="4" />
                            </UFormField>
                        </form>
                    </template>
                </UDrawer>

                <UDrawer title="paths" direction="right" :overlay="false">
                    <UButton label="paths" />

                    <template #content>
                        Input from and to points
                    </template>
                </UDrawer>
            </div>
        </UContainer>
    </UContainer>
</template>

<script setup lang="ts">
import { getMapData, nearestPoint, canPath, drawPath, findPath } from '~/utils/map-functions';
import type { PathData, PathNode } from '~/utils/map-functions';
import type { MapData } from '~/utils/pathfinding/map-data';

const settings = ref({
    useThrust: false,
    thrust: 0,
    burnCost: 1,
    needsAfterburn: false,
    mass: 1,
    bonusPivots: 0,
    solar: false,
    isru: 0,
    spectralType: undefined,
    size: undefined,
});

function onSubmit() {
    console.log(settings.value);
}

const pathOrigin = ref<string | null>(null);
const pathData = ref<PathData | null>(null);
const highlightedPath = ref<Array<PathNode>>([]);
let mapData: MapData | null = null;
const dataToDraw = ref<{ path: Array<PathNode>, mapData: MapData | null }>({ path: [], mapData: mapData });

function handleMapClick(mousePos: { x: number, y: number }) {

    if (!mapData) {
        mapData = getMapData();
        if (!mapData) { return }
        dataToDraw.value.mapData = mapData;
    }
    const closestId = nearestPoint(mousePos.x, mousePos.y, id => mapData?.points[id]?.type !== 'decorative')
    console.log('map click', mousePos, closestId);
    if (!closestId) { return }

    if (pathData.value && pathOrigin.value && canPath(closestId, pathOrigin.value)) {
        highlightedPath.value = drawPath(pathData.value, pathOrigin.value, closestId) || [];
        console.log(highlightedPath);
        endPathing()
    } else {
        beginPathing(closestId)
    }

    sendToDraw()
}

function sendToDraw() {
    dataToDraw.value.path = highlightedPath.value;
}
function endPathing() {
    pathOrigin.value = null;
    pathData.value = null;
}
function beginPathing(originId: string) {
    pathOrigin.value = originId
    pathData.value = findPath(originId)
}
onSubmit();
</script>