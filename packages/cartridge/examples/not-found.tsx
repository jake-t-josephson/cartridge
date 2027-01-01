import { Button, Page, Stack } from "@longplay/cartridge";

/** A page that doesn't exist, with a way out. The same shape fits a page that failed to load. */
export default function NotFound() {
  return (
    <Page
      title="This page doesn't exist"
      description="The link may be old, or the page was removed."
      width="narrow"
      isCentered
    >
      <Stack orientation="horizontal" justify="center" isWrapped>
        <Button href="/">Go to the start</Button>
        <Button href="/search" variant="outline">
          Search
        </Button>
      </Stack>
    </Page>
  );
}
