import { useState } from "react";
import {
  AppShell,
  BreadcrumbItem,
  Breadcrumbs,
  Button,
  Card,
  GridList,
  GridListItem,
  NavigationMenu,
  NavigationMenuItem,
  Page,
  Sidebar,
  Switch,
  Text,
  TitleBar,
} from "@longplay/cartridge";
import { Bell, House, ListChecks, Settings } from "lucide-react";

const PAGES = [
  { id: "home", label: "Home", Icon: House },
  { id: "tasks", label: "Tasks", Icon: ListChecks },
  { id: "settings", label: "Settings", Icon: Settings },
];

/** The frame of an app: links at the side, bars around the page, and a title bar and bottom bar on a phone. */
export default function App() {
  const [openId, setOpenId] = useState("home");
  const open = PAGES.find(({ id }) => id === openId)!;

  const links = PAGES.map(({ id, label, Icon }) => (
    <NavigationMenuItem key={id} isCurrent={id === openId} onPress={() => setOpenId(id)}>
      <Icon size={18} />
      {label}
    </NavigationMenuItem>
  ));

  return (
    <AppShell
      sidebar={
        <Sidebar title="Homebase" footer={<Text size="sm">Sam Reed</Text>}>
          <NavigationMenu orientation="vertical" aria-label="Pages">
            {links}
          </NavigationMenu>
        </Sidebar>
      }
      topBar={
        <TitleBar
          title={open.label}
          actions={
            <Button variant="ghost" isIconOnly aria-label="Notices">
              <Bell size={18} />
            </Button>
          }
        />
      }
      header={
        <Breadcrumbs>
          <BreadcrumbItem>Homebase</BreadcrumbItem>
          <BreadcrumbItem>{open.label}</BreadcrumbItem>
        </Breadcrumbs>
      }
      footer={<Switch>Hide amounts</Switch>}
      bottomBar={<NavigationMenu aria-label="Main pages">{links}</NavigationMenu>}
    >
      <Page title={open.label} actions={<Button>New task</Button>}>
        <Card title="Today" isPadded={false}>
          <GridList aria-label="Today" isDivided>
            <GridListItem id="1">Water the plants</GridListItem>
            <GridListItem id="2">Call the plumber</GridListItem>
          </GridList>
        </Card>
      </Page>
    </AppShell>
  );
}
