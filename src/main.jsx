import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import App from "./App";
import ThemeToggle from "./components/ThemeToggle";
import { JobProvider } from "./context/JobContext";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <JobProvider>
      <MotionConfig reducedMotion="user" transition={{ duration: 0.25 }}>
        <BrowserRouter>
          <App />
          <ThemeToggle />
        </BrowserRouter>
      </MotionConfig>
    </JobProvider>
  </React.StrictMode>
);
