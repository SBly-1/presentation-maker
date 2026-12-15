import type { Presentation } from "../types/presentation";
import { dispatch } from "../editor";
import { updatePresentationName } from "../functions/presentation";

type AppProps = {
  presentation: Presentation;
};

function App({ presentation }: AppProps) {
  function handleTitleClick(): void {
    dispatch(updatePresentationName, "Новое название");
  }
  return <h1 onClick={handleTitleClick}>{presentation.name}</h1>;
}

export { App };
