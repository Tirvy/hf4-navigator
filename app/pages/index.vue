<template>
    <UContainer>
        <UDrawer title="destinations" direction="top" :overlay="false">
            <template #content>
                <destination-input />
            </template>
        </UDrawer>

        <UContainer>
            <BoardMap />
            <UDrawer title="setting" direction="left" :overlay="false">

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

                <template #content>
                    Input from and to points
                </template>
            </UDrawer>
        </UContainer>

        <UButtonGroup>
            <UButton color="neutral" variant="subtle" label="settings" />
            <UButton color="neutral" variant="outline" label="paths" />
        </UButtonGroup>
    </UContainer>
</template>

<script setup lang="ts">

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
onSubmit();
</script>