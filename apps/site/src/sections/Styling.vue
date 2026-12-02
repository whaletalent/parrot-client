<template>
  <section aria-labelledby="styling-title">
    <h2 id="styling-title">Three ways to style it</h2>
    <ul>
      <li>
        <strong>Tokens</strong> for the system: <code>--parrot-accent</code>,
        <code>--parrot-surface</code>, <code>--parrot-radius</code>,
        <code>--parrot-font</code>…
      </li>
      <li>
        <strong>Parts</strong> for any single piece:
        <code>parrot-chat::part(message) { … }</code>
      </li>
      <li>
        <strong>Slots</strong> to swap fixed pieces for your own markup: the
        header, the empty state, the send icon.
      </li>
    </ul>
    <p>
      With no styling at all, Parrot inherits your page's font and colours and
      follows light and dark mode.
    </p>
  </section>
</template>
