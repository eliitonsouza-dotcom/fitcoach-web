import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

import LoginPage from './pages/auth/LoginPage'
import TrainerLayout from './components/TrainerLayout'
import StudentLayout from './components/StudentLayout'

// ─── Trainer pages ────────────────────────────────────────────────────────────
import TrainerHome from './pages/trainer/TrainerHome'
import TrainerDashboard from './pages/trainer/TrainerDashboard'
import TrainerStudentProfile from './pages/trainer/TrainerStudentProfile'
import TrainerAddStudent from './pages/trainer/TrainerAddStudent'
import WorkoutList from './pages/trainer/WorkoutList'
import WorkoutBuilder from './pages/trainer/WorkoutBuilder'
import ExerciseLibrary from './pages/trainer/ExerciseLibrary'
import CreateExercise from './pages/trainer/CreateExercise'
import DietList from './pages/trainer/DietList'
import DietBuilder from './pages/trainer/DietBuilder'
import TrainerPrescription from './pages/trainer/TrainerPrescription'
import TrainerChat from './pages/trainer/TrainerChat'
import TrainerProfile from './pages/trainer/TrainerProfile'

// ─── Student pages ────────────────────────────────────────────────────────────
import StudentWorkout from './pages/student/StudentWorkout'
import StudentDiet from './pages/student/StudentDiet'
import StudentChecklist from './pages/student/StudentChecklist'
import StudentCommunity from './pages/student/StudentCommunity'
import StudentCreatePost from './pages/student/StudentCreatePost'
import StudentPostDetail from './pages/student/StudentPostDetail'
import StudentChat from './pages/student/StudentChat'
import StudentProfile from './pages/student/StudentProfile'
import StudentProgress from './pages/student/StudentProgress'
import StudentNotifications from './pages/student/StudentNotifications'

function Spinner() {
  return (
    <div className="flex h-screen items-center justify-center bg-bg">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-border border-t-accent" />
    </div>
  )
}

export default function App() {
  const { session, role, loading } = useAuth()

  if (loading) return <Spinner />

  if (!session) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  if (role === 'trainer') {
    return (
      <Routes>
        <Route path="/trainer" element={<TrainerLayout />}>
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<TrainerHome />} />
          <Route path="students" element={<TrainerDashboard />} />
          <Route path="students/add" element={<TrainerAddStudent />} />
          <Route path="students/:studentId" element={<TrainerStudentProfile />} />
          <Route path="students/:studentId/prescription" element={<TrainerPrescription />} />
          <Route path="students/:studentId/chat" element={<TrainerChat />} />
          <Route path="workouts" element={<WorkoutList />} />
          <Route path="workouts/new" element={<WorkoutBuilder />} />
          <Route path="workouts/:workoutId" element={<WorkoutBuilder />} />
          <Route path="exercises" element={<ExerciseLibrary />} />
          <Route path="exercises/new" element={<CreateExercise />} />
          <Route path="exercises/:exerciseId" element={<CreateExercise />} />
          <Route path="diets" element={<DietList />} />
          <Route path="diets/new" element={<DietBuilder />} />
          <Route path="diets/:dietId" element={<DietBuilder />} />
          <Route path="profile" element={<TrainerProfile />} />
        </Route>
        <Route path="*" element={<Navigate to="/trainer/home" replace />} />
      </Routes>
    )
  }

  if (role === 'student') {
    return (
      <Routes>
        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<Navigate to="workout" replace />} />
          <Route path="workout" element={<StudentWorkout />} />
          <Route path="diet" element={<StudentDiet />} />
          <Route path="diet/checklist/:dietId" element={<StudentChecklist />} />
          <Route path="community" element={<StudentCommunity />} />
          <Route path="community/new" element={<StudentCreatePost />} />
          <Route path="community/:postId" element={<StudentPostDetail />} />
          <Route path="chat" element={<StudentChat />} />
          <Route path="profile" element={<StudentProfile />} />
          <Route path="progress" element={<StudentProgress />} />
          <Route path="notifications" element={<StudentNotifications />} />
        </Route>
        <Route path="*" element={<Navigate to="/student/workout" replace />} />
      </Routes>
    )
  }

  return <Spinner />
}
