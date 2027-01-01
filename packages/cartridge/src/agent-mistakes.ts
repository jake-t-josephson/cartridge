/** Mistakes agents make when they know another library better than this one, and the rule that finds each. */
const from = (names: string, code: string) =>
  `import { ${names} } from "@longplay/cartridge";\nexport const a = (\n  ${code}\n);\n`;

export const mistakes: [what: string, rule: string, code: string][] = [
  [
    "a shadcn import",
    "other-library",
    `import { Button } from "@/components/ui/button";\nexport const a = <Button />;`,
  ],
  [
    "a Radix import",
    "other-library",
    `import * as D from "@radix-ui/react-dialog";\nexport const a = <D.Root />;`,
  ],
  [
    "a Material UI import",
    "other-library",
    `import { Box } from "@mui/material";\nexport const a = <Box />;`,
  ],
  [
    "React Aria instead of Cartridge",
    "other-library",
    `import { Button } from "react-aria-components";\nexport const a = <Button onPress={go}>Go</Button>;`,
  ],
  [
    "a chart from the wrong place",
    "wrong-import",
    `import { BarChart } from "@longplay/cartridge";\nexport const a = <BarChart aria-label="Spent" data={rows} x="month" series={series} />;`,
  ],
  [
    "a component that isn't there",
    "unknown-component",
    from("Drawer", "<Drawer>Hi</Drawer>"),
  ],
  ["an HTML button", "plain-html", "export const a = <button>Save</button>;"],
  ["an HTML table", "plain-html", "export const a = <table><tbody /></table>;"],
  ["a class", "no-styling", from("Card", `<Card className="p-4">Hi</Card>`)],
  [
    "an inline style",
    "no-styling",
    from("Card", "<Card style={{ padding: 4 }}>Hi</Card>"),
  ],
  [
    "a hex colour on a chart colour prop",
    "no-styling",
    from("ReaderPart", `<ReaderPart id="1" color="#ff0000">Hi</ReaderPart>`),
  ],
  ["onClick", "unknown-prop", from("Button", "<Button onClick={save}>Save</Button>")],
  [
    "disabled",
    "unknown-prop",
    from("Button", "<Button disabled onPress={save}>Save</Button>"),
  ],
  [
    "helperText",
    "unknown-prop",
    from("TextField", `<TextField label="Name" helperText="Short" />`),
  ],
  [
    "a made-up prop",
    "unknown-prop",
    from("Button", `<Button leftIcon={x} onPress={save}>Save</Button>`),
  ],
  [
    "a variant from elsewhere",
    "wrong-value",
    from("Button", `<Button variant="secondary" onPress={save}>Save</Button>`),
  ],
  [
    "a size from elsewhere",
    "wrong-value",
    from("Button", `<Button size="small" onPress={save}>Save</Button>`),
  ],
  [
    "a tone from elsewhere",
    "wrong-value",
    from("Alert", `<Alert tone="error">No</Alert>`),
  ],
  ["a dialog without a title", "missing-prop", from("Dialog", "<Dialog>Hi</Dialog>")],
  [
    "a field without a name",
    "needs-name",
    from("TextField", `<TextField description="Your name" />`),
  ],
  [
    "an icon button without a name",
    "needs-name",
    `import { X } from "lucide-react";\n${from("Button", "<Button onPress={close}><X /></Button>")}`,
  ],
  ["a picture without alt", "needs-name", `export const a = <img src="/a.jpg" />;`],
  [
    "a table that doesn't name its rows",
    "needs-name",
    from(
      "Cell, Column, Row, Table, TableBody, TableHeader",
      `<Table aria-label="Trips"><TableHeader><Column>Name</Column></TableHeader><TableBody><Row><Cell>Rome</Cell></Row></TableBody></Table>`,
    ),
  ],
  [
    "a tab without a TabList",
    "wrong-place",
    from(
      "Tab, TabPanel, Tabs",
      `<Tabs><Tab id="a">A</Tab><TabPanel id="a">A</TabPanel></Tabs>`,
    ),
  ],
  [
    "a tab that opens nothing",
    "wrong-place",
    from(
      "Tab, TabList, TabPanel, Tabs",
      `<Tabs><TabList aria-label="T"><Tab id="a">A</Tab><Tab id="b">B</Tab></TabList><TabPanel id="a">A</TabPanel></Tabs>`,
    ),
  ],
  [
    "menu items without a menu",
    "wrong-place",
    from("MenuItem, Stack", "<Stack><MenuItem>Copy</MenuItem></Stack>"),
  ],
  [
    "a row without a body",
    "wrong-place",
    from("Cell, Row, Table", `<Table aria-label="T"><Row><Cell>1</Cell></Row></Table>`),
  ],
  [
    "a radio on its own",
    "wrong-place",
    from("Dialog, Radio", `<Dialog title="Pick"><Radio value="a">A</Radio></Dialog>`),
  ],
  [
    "a button in a button",
    "wrong-place",
    from(
      "Button",
      "<Button onPress={open}>Open <Button onPress={close}>Close</Button></Button>",
    ),
  ],
  [
    "a button in a link",
    "wrong-place",
    from("Button, Link", `<Link href="/a"><Button onPress={go}>Go</Button></Link>`),
  ],
  [
    "a trigger with nothing to open",
    "wrong-place",
    from(
      "Button, DialogTrigger, Text",
      "<DialogTrigger><Button>Open</Button><Text>Hi</Text></DialogTrigger>",
    ),
  ],
  [
    "a dialog on a dialog",
    "stacked-dialog",
    from(
      "Dialog, FormDialog",
      `<Dialog title="A"><FormDialog title="B" submitLabel="Save" onSubmit={save} isOpen onOpenChange={set}>Hi</FormDialog></Dialog>`,
    ),
  ],
  [
    "a value that never changes",
    "held-state",
    from("TextField", `<TextField label="Name" value={name} />`),
  ],
  [
    "both ways to hold a value",
    "held-state",
    from(
      "TextField",
      `<TextField label="Name" value={name} defaultValue="" onChange={setName} />`,
    ),
  ],
  [
    "a dialog that can't close",
    "held-state",
    from("Dialog", `<Dialog title="A" isOpen={isOpen}>Hi</Dialog>`),
  ],
  [
    "two options with one id",
    "same-id",
    from(
      "ListBoxItem, Select",
      `<Select label="Pick"><ListBoxItem id="a">A</ListBoxItem><ListBoxItem id="a">B</ListBoxItem></Select>`,
    ),
  ],
  [
    "a button that does nothing",
    "does-nothing",
    from("Button, Card", "<Card><Button>Save</Button></Card>"),
  ],
  [
    "two main buttons",
    "one-main-action",
    from(
      "Button, Page",
      `<Page title="Trips" actions={<><Button onPress={a}>Add</Button><Button onPress={b}>Share</Button></>}>Hi</Page>`,
    ),
  ],
];
