import type { DetailedHTMLProps, HTMLAttributes } from "react";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "parrot-chat": DetailedHTMLProps<
        HTMLAttributes<HTMLElement>,
        HTMLElement
      > & { token?: string; open?: string };
    }
  }
}
