import { Component, type ReactNode } from "react";
import { ui } from "../ui";
import { Button } from "./Button";

interface Props {
  children: ReactNode;
}

/**
 * If anything in the page throws while it renders, visitors see this friendly note with a reload button instead of a blank
 * page. (React only supports this as a class component, and logs the error to the console itself. Errors in event
 * handlers are not caught here; they only affect that click.)
 */
export class ErrorBoundary extends Component<Props, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="error-page">
        <div className="paper-wide" role="alert">
          <h1>{ui.error.title}</h1>
          <p>{ui.error.body}</p>
          <Button onClick={() => window.location.reload()}>{ui.error.reload}</Button>
        </div>
      </main>
    );
  }
}
