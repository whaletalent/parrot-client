<template>
  <v-container class="fill-height" fluid>
    <v-row align="center" justify="center">
      <v-col cols="12" sm="8" md="4">
        <v-card theme="light" elevation="12">
          <div class="d-flex justify-center pt-4">
            <img src="@/assets/parrot.svg" alt="Parrot" />
          </div>
          <v-card-text>
            <v-form ref="form" @submit.prevent="enter">
              <v-text-field
                v-model="nickName"
                :rules="[(v) => !!v?.trim() || 'Nickname is required']"
                :color="themeColor"
                prepend-icon="person"
                name="login"
                label="Nickname"
                type="text"
              />
              <v-select
                v-model="themeColor"
                :color="themeColor"
                prepend-icon="color_lens"
                :items="items"
                label="Theme"
              />
            </v-form>
          </v-card-text>
          <v-card-actions>
            <v-spacer />
            <v-btn variant="flat" :color="themeColor" @click="enter">
              Enter Chat
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();
const form = ref(null);
const items = [
  "red",
  "pink",
  "purple",
  "deep-purple",
  "indigo",
  "blue",
  "light-blue",
  "cyan",
  "teal",
  "green",
  "light-green",
  "amber",
  "orange",
  "deep-orange",
];
const themeColor = ref("blue");
const nickName = ref("");

async function enter() {
  const { valid } = await form.value.validate();
  if (!valid) return;
  router.push({
    name: "chat",
    params: { nick: nickName.value.trim(), color: themeColor.value },
  });
}
</script>
