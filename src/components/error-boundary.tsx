import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { failed: boolean };

/** Catches render errors so a visitor sees a message instead of an empty page. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Log only the technical message and component stack: never user input or stored data.
    console.error("Błąd aplikacji:", error.message, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="v3-error" role="alert">
        <h1>
          Coś poszło <em>nie tak.</em>
        </h1>
        <p>
          Aplikacja napotkała błąd i nie może wyświetlić tej strony. Twoje dane zostają w tej
          przeglądarce. Odśwież stronę; jeśli problem wraca, wróć do strony głównej.
        </p>
        <p className="v3-error-actions">
          <button type="button" onClick={() => window.location.reload()}>
            Odśwież stronę
          </button>
          <a href="./">Strona główna</a>
        </p>
      </main>
    );
  }
}
