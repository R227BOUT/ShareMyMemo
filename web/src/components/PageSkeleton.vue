<script setup lang="ts">
// ShareMyMemo (2026): page-level loading skeleton — keeps the layout from jumping on first paint.
import { t } from "../i18n";

defineProps<{ lines?: number }>();
</script>

<template>
  <div class="space-y-5" role="status" :aria-label="t('common.loading')" data-test="skeleton">
    <div class="space-y-2">
      <div class="skeleton h-7 w-44" />
      <div class="skeleton h-4 w-72 max-w-full" />
    </div>
    <div class="card space-y-3 p-5">
      <div class="skeleton h-4 w-24" />
      <div class="skeleton h-20 w-full rounded-[10px]" />
      <div class="flex gap-2">
        <div class="skeleton h-8 w-20 rounded-[10px]" />
        <div class="skeleton h-8 w-16 rounded-[10px]" />
      </div>
    </div>
    <div class="card grid gap-3 p-5" :class="(lines ?? 2) > 2 ? 'grid-cols-3' : 'grid-cols-2'">
      <div v-for="i in lines ?? 2" :key="i" class="skeleton h-16 rounded-[10px]" />
    </div>
  </div>
</template>
