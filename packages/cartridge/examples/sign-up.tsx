import { useState, type FormEvent } from "react";
import {
  Button,
  Card,
  ComboBox,
  ListBoxItem,
  OneTimeCodeField,
  Page,
  Section,
  Stack,
  Step,
  Steps,
  TextField,
} from "@longplay/cartridge";

const STEPS = ["Account", "Your email", "Household"];
const ROOMS = ["Kitchen", "Bathroom", "Garden"].map((name) => ({ id: name, name }));

/** Signing up in steps, where people can go back: an account, a code from an email, and the first settings. */
export default function SignUp() {
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState("");
  const [rooms, setRooms] = useState(ROOMS);
  const [picked, setPicked] = useState(["Kitchen"]);

  function next(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === STEPS.length - 1) console.log("welcome", email, picked);
    else setStep(step + 1);
  }

  return (
    <Page title="Create your account" width="narrow" isCentered>
      <Steps aria-label="Create your account" orientation="horizontal">
        {STEPS.map((title, i) => (
          <Step
            key={title}
            title={title}
            isDone={i < step}
            isCurrent={i === step}
            onPress={i < step ? () => setStep(i) : undefined}
          />
        ))}
      </Steps>
      <Card>
        <form onSubmit={next}>
          <Stack>
            {step === 0 && (
              <>
                <TextField
                  label="Email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={setEmail}
                  isRequired
                />
                <TextField
                  label="Password"
                  description="12 letters or more"
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  isRequired
                />
              </>
            )}
            {step === 1 && (
              <Section title="Look in your mail">
                <OneTimeCodeField
                  label="Code"
                  description={`We sent it to ${email}`}
                  isRequired
                />
              </Section>
            )}
            {step === 2 && (
              <>
                <TextField label="Name of your household" isRequired />
                <ComboBox
                  label="Rooms"
                  description="Type a name to add another one"
                  selectionMode="multiple"
                  defaultItems={rooms}
                  value={picked}
                  onChange={(ids) => setPicked(ids.map(String))}
                  onCreate={(name) => {
                    setRooms([...rooms, { id: name, name }]);
                    setPicked([...picked, name]);
                  }}
                >
                  {(room) => <ListBoxItem>{room.name}</ListBoxItem>}
                </ComboBox>
              </>
            )}
            <Button type="submit">
              {step === STEPS.length - 1 ? "Create household" : "Continue"}
            </Button>
          </Stack>
        </form>
      </Card>
    </Page>
  );
}
