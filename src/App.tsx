/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from "react";
import type {
  QuizHistoryEntry,
  QuizQuestion,
  RouteId,
  SharedCourse,
  TransactionRecord,
  UserRole,
} from "./types/oria";
import {
  INITIAL_QUIZ_HISTORY,
  INITIAL_SHARED_COURSES,
  INITIAL_TRANSACTIONS,
} from "./data/oriaData";
import { RoleModal } from "./components/RoleModal";
import { PortailOrientationView } from "./views/PortailOrientationView";
import { DashboardView } from "./views/DashboardView";
import { QuizView } from "./views/QuizView";
import { QuizAiOcrView } from "./views/QuizAiOcrView";
import { AnnuaireEquipesView } from "./views/AnnuaireEquipesView";
import { MessagerieView } from "./views/MessagerieView";
import { ReelsView } from "./views/ReelsView";
import { PackExamensView } from "./views/PackExamensView";
import { PaiementQuitusView } from "./views/PaiementQuitusView";
import { IncidentsView } from "./views/IncidentsView";

const VALID_ROUTES: RouteId[] = [
  "portail",
  "dashboard",
  "quiz",
  "quiz-ia",
  "annuaire",
  "messagerie",
  "reels",
  "pack-examens",
  "paiement",
  "incidents",
];

function getInitialRoute(): RouteId {
  const hash = window.location.hash.replace(/^#\/?/, "") as RouteId;
  if (VALID_ROUTES.includes(hash)) return hash;
  return "portail";
}

export default function App() {
  const [route, setRoute] = useState<RouteId>(getInitialRoute);
  const [activeRole, setActiveRole] = useState<UserRole>("Futur bachelier");
  const [roleModalOpen, setRoleModalOpen] = useState(false);

  const [quizHistory, setQuizHistory] = useState<QuizHistoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem("oria_quiz_history");
      return saved ? JSON.parse(saved) : INITIAL_QUIZ_HISTORY;
    } catch {
      return INITIAL_QUIZ_HISTORY;
    }
  });

  const [sharedCourses, setSharedCourses] = useState<SharedCourse[]>(() => {
    try {
      const saved = localStorage.getItem("oria_shared_courses");
      return saved ? JSON.parse(saved) : INITIAL_SHARED_COURSES;
    } catch {
      return INITIAL_SHARED_COURSES;
    }
  });

  const [transactions, setTransactions] = useState<TransactionRecord[]>(() => {
    try {
      const saved = localStorage.getItem("oria_transactions");
      return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
    } catch {
      return INITIAL_TRANSACTIONS;
    }
  });

  const [activeQuizTitle, setActiveQuizTitle] = useState<string>("Dév. Web • Ch. 3");
  const [customQuizQuestions, setCustomQuizQuestions] = useState<QuizQuestion[] | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      const next = getInitialRoute();
      setRoute(next);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = (nextRoute: RouteId) => {
    setRoute(nextRoute);
    window.location.hash = nextRoute;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRecordScore = (entry: QuizHistoryEntry) => {
    const next = [entry, ...quizHistory].slice(0, 8);
    setQuizHistory(next);
    try {
      localStorage.setItem("oria_quiz_history", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleAddSharedCourse = (course: SharedCourse) => {
    const next = [course, ...sharedCourses];
    setSharedCourses(next);
    try {
      localStorage.setItem("oria_shared_courses", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleValidateCourse = (id: string) => {
    const next = sharedCourses.map((c) => (c.id === id ? { ...c, verifie: true } : c));
    setSharedCourses(next);
    try {
      localStorage.setItem("oria_shared_courses", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleReportCourse = (id: string) => {
    const next = sharedCourses.map((c) => (c.id === id ? { ...c, signale: true } : c));
    setSharedCourses(next);
    try {
      localStorage.setItem("oria_shared_courses", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleLaunchQuiz = (title: string, questions?: QuizQuestion[]) => {
    setActiveQuizTitle(title);
    setCustomQuizQuestions(questions && questions.length > 0 ? questions : null);
    navigate("quiz");
  };

  const handleAddTransaction = (tx: TransactionRecord) => {
    const next = [tx, ...transactions];
    setTransactions(next);
    try {
      localStorage.setItem("oria_transactions", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  return (
    <>
      {route === "portail" && (
        <PortailOrientationView
          activeRole={activeRole}
          onNavigate={navigate}
          onOpenRoleModal={() => setRoleModalOpen(true)}
        />
      )}

      {route === "dashboard" && (
        <DashboardView
          activeRole={activeRole}
          quizHistory={quizHistory}
          onNavigate={navigate}
          onOpenRoleModal={() => setRoleModalOpen(true)}
        />
      )}

      {route === "quiz" && (
        <QuizView
          activeRole={activeRole}
          activeQuizTitle={activeQuizTitle}
          customQuestions={customQuizQuestions}
          quizHistory={quizHistory}
          onRecordScore={handleRecordScore}
          onClearCustomQuiz={() => setCustomQuizQuestions(null)}
          onNavigate={navigate}
          onOpenRoleModal={() => setRoleModalOpen(true)}
        />
      )}

      {route === "quiz-ia" && (
        <QuizAiOcrView
          activeRole={activeRole}
          sharedCourses={sharedCourses}
          onAddSharedCourse={handleAddSharedCourse}
          onValidateCourse={handleValidateCourse}
          onReportCourse={handleReportCourse}
          onLaunchQuiz={handleLaunchQuiz}
          onNavigate={navigate}
          onOpenRoleModal={() => setRoleModalOpen(true)}
        />
      )}

      {route === "annuaire" && (
        <AnnuaireEquipesView
          activeRole={activeRole}
          onNavigate={navigate}
          onOpenRoleModal={() => setRoleModalOpen(true)}
        />
      )}

      {route === "messagerie" && (
        <MessagerieView
          activeRole={activeRole}
          onNavigate={navigate}
          onOpenRoleModal={() => setRoleModalOpen(true)}
        />
      )}

      {route === "reels" && (
        <ReelsView
          activeRole={activeRole}
          onNavigate={navigate}
          onOpenRoleModal={() => setRoleModalOpen(true)}
        />
      )}

      {route === "pack-examens" && (
        <PackExamensView
          activeRole={activeRole}
          onNavigate={navigate}
          onOpenRoleModal={() => setRoleModalOpen(true)}
        />
      )}

      {route === "paiement" && (
        <PaiementQuitusView
          activeRole={activeRole}
          onAddTransaction={handleAddTransaction}
          onNavigate={navigate}
          onOpenRoleModal={() => setRoleModalOpen(true)}
        />
      )}

      {route === "incidents" && (
        <IncidentsView
          activeRole={activeRole}
          transactions={transactions}
          onNavigate={navigate}
          onOpenRoleModal={() => setRoleModalOpen(true)}
        />
      )}

      <RoleModal
        open={roleModalOpen}
        activeRole={activeRole}
        onSelectRole={(role) => {
          setActiveRole(role);
          if (role === "Étudiant" && route === "portail") {
            navigate("dashboard");
          }
        }}
        onClose={() => setRoleModalOpen(false)}
      />
    </>
  );
}
