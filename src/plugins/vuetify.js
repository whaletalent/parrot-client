import "vuetify/styles";
import { createVuetify } from "vuetify";
import { aliases, md } from "vuetify/iconsets/md";

// Material Icons font (loaded in index.html), as in the original app.
export default createVuetify({
  icons: { defaultSet: "md", aliases, sets: { md } },
  theme: { defaultTheme: "dark" },
});
