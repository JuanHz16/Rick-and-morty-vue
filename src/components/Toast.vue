<script setup>
import { ref } from "vue";

const message = ref("");
const visible = ref(false);

function showToast(msg) {
  message.value = msg;
  visible.value = true;
  setTimeout(() => (visible.value = false), 1800);
}


defineExpose({ showToast });
</script>

<template>
  <div v-if="visible" class="toast">
    {{ message }}
  </div>
</template>

<style scoped>
.toast {
  position: fixed;
  left: 50%;
  bottom: 20px;
  transform: translateX(-50%);
  z-index: 9999;

  background: rgba(38, 150, 57, 0.9);
  color: #000000;
  font-weight: 700;
  padding: 12px 18px;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0,255,225,0.35);

  animation: pop .2s ease-out;
}
@keyframes pop {
  from { transform: translateX(-50%) translateY(8px); opacity: .2; }
  to   { transform: translateX(-50%) translateY(0);  opacity: 1; }
}
</style>
