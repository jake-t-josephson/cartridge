import { useState, type FormEvent } from "react";
import {
  Alert,
  Button,
  Card,
  Link,
  Page,
  Section,
  Stack,
  Text,
  TextField,
} from "@longplay/cartridge";

const sendLink = (email: string) =>
  new Promise<string>((resolve) => setTimeout(resolve, 600, email));

/** One small card in the middle, for signing in, an invite or a first step. */
export default function SignIn() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email"));
    setIsSending(true);
    setProblem(null);
    try {
      setSentTo(await sendLink(email));
    } catch {
      setProblem("Check your connection and try again.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <Page title="Homebase" width="narrow" isCentered>
      <Card>
        {sentTo ? (
          <Section title="Look in your mail">
            <Text>We sent a link to {sentTo}. It works for one hour.</Text>
            <Button variant="outline" onPress={() => setSentTo(null)}>
              Use another address
            </Button>
          </Section>
        ) : (
          <Section title="Sign in" description="We'll send you a link. No password.">
            <form onSubmit={submit}>
              <Stack>
                {problem && (
                  <Alert tone="danger" title="The link wasn't sent">
                    {problem}
                  </Alert>
                )}
                <TextField name="email" type="email" label="Email" isRequired />
                <Button type="submit" isPending={isSending}>
                  Send the link
                </Button>
              </Stack>
            </form>
          </Section>
        )}
      </Card>
      <Stack orientation="horizontal" justify="center">
        <Link href="/privacy" isQuiet>
          Privacy
        </Link>
      </Stack>
    </Page>
  );
}
