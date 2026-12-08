import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import AcceptInvite from "./pages/AcceptInvite";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";

const About = lazy(() => import("./pages/About"));
const InboxHub = lazy(() => import("./pages/InboxHub"));
const LifeHub = lazy(() => import("./pages/LifeHub"));
const PlanHub = lazy(() => import("./pages/PlanHub"));
const Settings = lazy(() => import("./pages/Settings"));

const wrap = (node) => <Suspense fallback={null}>{node}</Suspense>;

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/invite" element={<AcceptInvite />} />
      <Route path="/info" element={wrap(<About publicMode />)} />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="inbox" element={wrap(<InboxHub />)} />
        <Route path="plan" element={wrap(<PlanHub />)} />
        <Route path="life" element={wrap(<LifeHub />)} />
        <Route path="settings" element={wrap(<Settings />)} />
        <Route path="about" element={wrap(<About />)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
