import { computed, onMounted, onUnmounted, ref, useHost, watch } from "vue";
import { emitParrot, FORWARDED } from "../dom-events";
import { resolveLang } from "../i18n";
import { getRuntime, snapshot } from "../runtime/runtime";

type Props = { token?: string; server?: string };

/**
 * What the small fragments (badge, presence) share with `<parrot-chat>`: the
 * runtime, the optional `token`/`server` forwarding, `lang` resolution and a
 * per-element `parrot:ready` when mounted after the connection is online.
 */
export function useFragment(props: Props) {
  const host = useHost()!;
  const rt = getRuntime();
  const state = rt.state;

  // Subscribe before `setToken` below: it can emit synchronously.
  const offs = FORWARDED.map((event) =>
    rt.on(event, (detail) => emitParrot(host, `parrot:${event}`, detail)),
  );

  watch(
    () => [props.token, props.server] as const,
    ([token, server], old) => {
      if (token) rt.setToken(token, server || undefined);
      else if (old?.[0]) rt.setToken(null);
    },
    { immediate: true },
  );

  let mounted = false;
  onMounted(() => {
    mounted = true;
    if (state.status !== "online") return;
    queueMicrotask(() => {
      if (mounted && state.status === "online")
        emitParrot(
          host,
          "parrot:ready",
          snapshot({ you: state.you, users: state.users }),
        );
    });
  });

  // `lang` is a native property: observed as an attribute, not a Vue prop.
  const langAttr = ref(host.getAttribute("lang"));
  const langObserver = new MutationObserver(() => {
    langAttr.value = host.getAttribute("lang");
  });
  langObserver.observe(host, { attributes: true, attributeFilter: ["lang"] });
  onUnmounted(() => {
    mounted = false;
    for (const off of offs) off();
    langObserver.disconnect();
  });

  const lang = computed(() =>
    resolveLang(langAttr.value, props.token, document.documentElement.lang),
  );
  return { state, lang };
}
