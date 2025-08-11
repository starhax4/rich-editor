import TitleInput from "../UI/TitleInput";
import ThemeToggle from "../UI/ThemeToggle";

interface AppHeaderProps {
  headerVisible: boolean;
}

export default function AppHeader({ headerVisible }: AppHeaderProps) {
  return (
    <header className={`app-header ${!headerVisible ? "hidden" : ""}`}>
      <TitleInput />
      <ThemeToggle />
    </header>
  );
}
