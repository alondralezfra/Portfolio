import React from "react";
import ReactDOM from "react-dom/client";
import AppView from "./view";

/**
 * Entry point to the application.
 */
function main(): void {
  // Boot up react app
  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <AppView />
    </React.StrictMode>
  );
}

document.addEventListener("DOMContentLoaded", main);
