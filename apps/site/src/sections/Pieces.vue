<script setup lang="ts">
const DOTS = ["#15985d", "#e4574a", "#2f4858", "#34463b"];
const EVENTS = [
  "parrot:ready",
  "parrot:unread {3}",
  "parrot:presence",
  "parrot:token-expiring",
  "parrot:message",
  "parrot:unread {4}",
  "parrot:presence",
  "parrot:token-expiring",
];
</script>

<template>
  <section id="pieces" class="band" aria-labelledby="pieces-title">
    <div class="wrap">
      <p class="kicker">Pieces, not a box</p>
      <h2 id="pieces-title" class="h2">
        Style it three ways. Place it anywhere.
      </h2>
      <div class="bento">
        <article class="card w4">
          <h3>Tokens for the system</h3>
          <p>
            <code>--parrot-accent</code>, <code>--parrot-surface</code>,
            <code>--parrot-radius</code>, <code>--parrot-font</code>. Set them
            on any ancestor.
          </p>
          <div class="viz" aria-hidden="true">
            <div class="tk">
              <div class="dots">
                <i
                  v-for="(c, i) in DOTS"
                  :key="c"
                  :style="{ '--c': c, '--i': i }"
                ></i>
              </div>
              <span class="b">Who's drawing next?</span>
              <span class="b me">Me, give me ten seconds</span>
            </div>
          </div>
        </article>
        <article class="card w2">
          <h3>Parts for one piece</h3>
          <p>
            <code>parrot-chat::part(message)</code> reaches inside, nothing else
            leaks.
          </p>
          <div class="viz" aria-hidden="true">
            <div class="pt">
              <span class="b">gg, that was close</span
              ><code>::part(message)</code>
            </div>
          </div>
        </article>
        <article class="card w2">
          <h3>One socket, three tags</h3>
          <p>
            The badge in your header, the chat in a side panel. They share one
            connection and one state.
          </p>
          <div class="viz" aria-hidden="true">
            <div class="pc">
              <div class="hdr">Inbox <span class="count">3</span></div>
              <div class="sock"></div>
              <div class="hdr">
                match-42
                <span class="avs" style="margin-left: auto"
                  ><span class="av" style="background: #e4574a">AN</span
                  ><span class="av" style="background: #2f4858">JO</span></span
                >
              </div>
            </div>
          </div>
        </article>
        <article class="card w2">
          <h3>It talks back</h3>
          <p>DOM events your page already knows how to hear.</p>
          <div class="viz" aria-hidden="true">
            <div class="ev">
              <ul>
                <li v-for="(e, i) in EVENTS" :key="i"><i></i>{{ e }}</li>
              </ul>
            </div>
          </div>
        </article>
        <article id="versions" class="card w2">
          <h3>Ship without asking</h3>
          <p>
            <code>/v1/</code> takes every compatible update. Pin a version if
            you'd rather choose.
          </p>
          <div class="viz" aria-hidden="true">
            <div class="vs">
              <div class="row">
                <span>/v1/</span><span class="ln"><b></b></span
                ><span class="ver"
                  ><span>1.4.2<br />1.4.3</span></span
                >
              </div>
              <div class="row pin">
                <span>/v1.4.2/</span><span class="ln"><b></b></span
                ><span class="ver"><span>1.4.2</span></span>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.bento {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 16px;
  margin-top: 48px;
}
.card {
  grid-column: span 3;
  border-radius: 26px;
  background: var(--bg-2);
  box-shadow: 0 0 0 1px var(--line);
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition:
    transform 220ms var(--ease-out),
    box-shadow 220ms ease;
  min-height: 330px;
}
.card.w2 {
  grid-column: span 2;
}
.card.w4 {
  grid-column: span 4;
}
@media (hover: hover) and (pointer: fine) {
  .card:hover {
    transform: translateY(-2px);
    box-shadow:
      0 0 0 1px var(--line),
      0 16px 32px -22px rgb(10 30 20 / 0.45);
  }
}
.card h3 {
  font-size: 26px;
}
.card p {
  color: var(--muted);
  font-size: 16px;
}
.viz {
  margin-top: auto;
  height: 150px;
  border-radius: 18px;
  background: var(--bg);
  position: relative;
  overflow: hidden;
  display: grid;
  place-items: center;
}
@media (max-width: 900px) {
  .card,
  .card.w2,
  .card.w4 {
    grid-column: span 6;
  }
}

/* Tokens: the own bubble cycles through the accents. */
.tk {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 72%;
}
.tk .b {
  align-self: flex-start;
  padding: 9px 14px;
  border-radius: 14px 14px 14px 5px;
  background: var(--line);
  font-size: 14px;
}
.tk .b.me {
  align-self: flex-end;
  border-radius: 14px 14px 5px 14px;
  color: #fff;
  /* The resting colour: reduced motion stops the cycle on it. Every step
     keeps white text at 4.5:1 or more. */
  background: #117f4c;
  animation: tint 6s steps(1) infinite;
}
@keyframes tint {
  0% {
    background: #117f4c;
  }
  25% {
    background: #c84c40;
  }
  50% {
    background: #2f4858;
  }
  75% {
    background: #34463b;
  }
}
.tk .dots {
  position: absolute;
  left: 14px;
  top: 14px;
  display: flex;
  gap: 6px;
}
.tk .dots i {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--c);
  opacity: 0.35;
  animation: dot 6s steps(1) infinite;
  animation-delay: calc(var(--i) * 1.5s - 6s);
}
@keyframes dot {
  0% {
    opacity: 1;
    transform: scale(1.15);
  }
  25% {
    opacity: 0.35;
    transform: none;
  }
}

/* Parts: one bubble outlined. */
.pt {
  font: 500 13px/1 var(--font-mono);
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
}
.pt .b {
  padding: 10px 16px;
  border-radius: 14px;
  background: var(--line);
  font: 400 14px/1 var(--font-sans);
  outline: 2px dashed var(--green-2);
  outline-offset: 4px;
  animation: hl 3s var(--ease-io) infinite;
}
@keyframes hl {
  0%,
  100% {
    outline-color: transparent;
    border-radius: 14px;
  }
  40%,
  70% {
    outline-color: var(--green-2);
    border-radius: 4px;
  }
}

/* Pieces: two places, one socket. */
.pc {
  width: 84%;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.pc .hdr {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--bg-2);
  box-shadow: 0 0 0 1px var(--line);
  font-weight: 600;
  font-size: 14px;
}
.pc .hdr .count {
  margin-left: auto;
  animation: bump 3s var(--spring) infinite;
}
@keyframes bump {
  0%,
  62% {
    transform: none;
  }
  66% {
    transform: scale(1.25);
  }
  76%,
  100% {
    transform: none;
  }
}
.pc .sock {
  height: 2px;
  background: repeating-linear-gradient(
    90deg,
    var(--green-2) 0 6px,
    transparent 6px 12px
  );
  background-size: 24px 2px;
  animation: run 1s linear infinite;
}
@keyframes run {
  to {
    background-position: 24px 0;
  }
}

/* Events: a feed scrolling by. */
.ev {
  width: 84%;
  height: 110px;
  overflow: hidden;
  font: 500 13px/1 var(--font-mono);
  -webkit-mask: linear-gradient(transparent, #000 30%);
  mask: linear-gradient(transparent, #000 30%);
}
.ev ul {
  list-style: none;
  margin: 0;
  padding: 0;
  animation: scroll 8s var(--ease-io) infinite;
}
.ev li {
  height: 36px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.ev li i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--green-2);
}
.ev li:nth-child(4n + 2) i {
  background: #c9a91f;
}
.ev li:nth-child(4n + 3) i {
  background: var(--slate);
}
.ev li:nth-child(4n) i {
  background: var(--coral);
}
@keyframes scroll {
  0%,
  18% {
    transform: none;
  }
  25%,
  43% {
    transform: translateY(-36px);
  }
  50%,
  68% {
    transform: translateY(-72px);
  }
  75%,
  93% {
    transform: translateY(-108px);
  }
  100% {
    transform: translateY(-144px);
  }
}

/* Versions: the channel moves on, the pin stays. */
.vs {
  width: 86%;
  display: grid;
  gap: 18px;
  font: 500 13px/1 var(--font-mono);
}
.vs .row {
  display: grid;
  grid-template-columns: 90px 1fr 64px;
  align-items: center;
  gap: 10px;
}
.vs .ln {
  height: 3px;
  border-radius: 2px;
  background: var(--line);
  position: relative;
}
.vs .ln b {
  position: absolute;
  top: -4px;
  left: 0;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--green-2);
  animation: trav 3.6s var(--ease-io) infinite;
}
.vs .pin .ln b {
  background: var(--muted);
  animation: none;
  left: 0;
}
@keyframes trav {
  0% {
    left: 0;
  }
  70%,
  100% {
    left: calc(100% - 11px);
  }
}
.vs .ver {
  text-align: right;
  position: relative;
  height: 14px;
  overflow: hidden;
}
.vs .ver span {
  display: block;
  animation: ver 3.6s steps(1) infinite;
}
@keyframes ver {
  0%,
  69% {
    transform: none;
  }
  70%,
  100% {
    transform: translateY(-14px);
  }
}
</style>
