import { Navigate, Route, Routes } from "react-router-dom";
import { AuthRoute } from "@/components/layout/AuthRoute";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { AnalyticsPage } from "@/pages/AnalyticsPage";
import { AssistantPage } from "@/pages/AssistantPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { EmailGeneratorPage } from "@/pages/EmailGeneratorPage";
import { LandingPage } from "@/pages/LandingPage";
import { LoginPage } from "@/pages/LoginPage";
import { MeetingSummarizerPage } from "@/pages/MeetingSummarizerPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { SignupPage } from "@/pages/SignupPage";
import { TaskBoardPage } from "@/pages/TaskBoardPage";
import { TaskExtractorPage } from "@/pages/TaskExtractorPage";

export function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route element={<AuthRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<DashboardShell />}>
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="meeting-summarizer" element={<MeetingSummarizerPage />} />
          <Route path="task-extractor" element={<TaskExtractorPage />} />
          <Route path="tasks" element={<TaskBoardPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="email-generator" element={<EmailGeneratorPage />} />
          <Route path="assistant" element={<AssistantPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
