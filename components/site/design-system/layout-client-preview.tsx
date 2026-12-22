"use client";

import { useRef, useState } from "react";

import { Flex, Grid } from "@/components/ui/layout";

/** Exercises the public compound API and native refs inside a client boundary. */
export function LayoutClientPreview() {
  const link = useRef<HTMLAnchorElement>(null);
  const [wide, setWide] = useState(false);

  return (
    <Grid component="ul" id="client-grid" columns={5} aria-label="Interactive grid">
      <Grid.Col component="li" span={wide ? 5 : 2}>
        <button
          type="button"
          onClick={() => {
            setWide((value) => !value);
            link.current?.focus();
          }}
        >
          Toggle column width
        </button>
      </Grid.Col>
      <Grid.Col component="li" span={3}>
        <Flex component="a" href="#layout-preview-title" ref={link}>
          Layout examples
        </Flex>
      </Grid.Col>
    </Grid>
  );
}
