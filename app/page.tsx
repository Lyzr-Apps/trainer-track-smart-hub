'use client'

/**
 * TrainerTrack AI-Powered Fitness Management Platform
 *
 * Complete fitness management platform with:
 * - Dashboard with client overview
 * - Clients management
 * - Client profiles with tabs (Info, Plan, Progress, Notes)
 * - Plan Generator wizard
 * - Progress tracking & reporting
 */

import { useState, useMemo } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Menu, X, Home, Users, TrendingUp, FileText, Plus, Search,
  ChevronRight, Bell, User, Settings, Loader2, Check, AlertCircle,
  Target, Calendar, Activity, Dumbbell, Apple, ClipboardList,
  ChevronDown, ChevronUp, Download, RefreshCw, Edit, Archive
} from 'lucide-react'

// Agent IDs
const AGENT_IDS = {
  PLAN_ORCHESTRATOR: '6986f02bf5a1ea08fb05f674',
  ASSESSMENT_GENERATOR: '6986efd395535c4535914076',
  NUTRITION_PLANNER: '6986eff5e31e7bbb7ef45a02',
  TRAINING_PROGRAM: '6986f01214a9517b94c5d29b',
  PROGRESS_ANALYZER: '6986f043a2547cc9271e7d5c',
  REPORT_GENERATOR: '6986f065e31e7bbb7ef45a12'
}

// TypeScript Interfaces from real agent responses
interface AssessmentData {
  bmi: number
  bmi_category: string
  fitness_level: string
  short_term_goals: string[]
  long_term_goals: string[]
  medical_considerations: string[]
  fitness_readiness: string
  recommendations: string[]
}

interface NutritionData {
  bmr: number
  tdee: number
  target_calories: number
  macros: {
    protein_grams: number
    carbs_grams: number
    fats_grams: number
    protein_percentage: number
    carbs_percentage: number
    fats_percentage: number
  }
  meal_plan: {
    breakfast: string[]
    lunch: string[]
    dinner: string[]
    snacks: string[]
  }
  dietary_considerations: string[]
  hydration_recommendation: string
  notes: string[]
}

interface Exercise {
  name: string
  sets: number
  reps: string
  rest_seconds: number
  notes: string
}

interface Workout {
  day: string
  workout_type: string
  exercises: Exercise[]
}

interface WeeklyStructure {
  week: number
  focus: string
  workouts: Workout[]
}

interface TrainingData {
  program_overview: {
    duration_weeks: number
    training_split: string
    sessions_per_week: number
    focus: string
  }
  weekly_structure: WeeklyStructure[]
  progression_strategy: string
  equipment_required: string[]
  safety_notes: string[]
  modifications: string[]
}

interface ProgressData {
  analysis_period: {
    start_date: string
    end_date: string
    weeks_analyzed: number
  }
  metrics_summary: {
    weight_change_kg: number
    weight_change_percentage: number
    strength_improvements: string[]
    body_measurements: {
      chest_cm_change: number | null
      waist_cm_change: number | null
      hips_cm_change: number | null
    }
    adherence_rates: {
      workout_adherence: number
      nutrition_adherence: number
    }
  }
  trends: {
    positive: string[]
    areas_of_concern: string[]
  }
  insights: string[]
  recommendations: string[]
  milestones_achieved: string[]
  next_focus_areas: string[]
}

interface ReportData {
  report_metadata: {
    report_id: string
    report_type: string
    generated_date: string
    client_name: string
    trainer_name: string
  }
  executive_summary: {
    overview: string
    key_achievements: string[]
    current_status: string
  }
  client_profile: {
    demographics: Record<string, any>
    initial_metrics: Record<string, any>
    goals: string[]
  }
  plan_summary: {
    assessment_highlights: string[]
    nutrition_overview: string
    training_overview: string
  }
  progress_data: {
    duration: string
    weight_trend: string
    strength_gains: string[]
    adherence_summary: string
  }
  recommendations: string[]
  next_review_date: string
  export_formats: {
    pdf_ready: boolean
    excel_ready: boolean
  }
}

interface Client {
  id: string
  name: string
  photo: string
  age: number
  gender: 'Male' | 'Female' | 'Other'
  weight: number
  height: number
  goal: string
  goalType: 'Weight Loss' | 'Muscle Gain' | 'Endurance' | 'General Fitness'
  planStatus: 'Active' | 'Pending' | 'Completed' | 'Paused'
  currentWeek: number
  totalWeeks: number
  adherence: number
  lastCheckIn: string
  trend: 'up' | 'down' | 'stable'
  activityLevel: 'Sedentary' | 'Lightly Active' | 'Moderately Active' | 'Very Active' | 'Extremely Active'
  medicalConditions: string
  dietaryRestrictions: string
  equipment: string[]
  assessment?: AssessmentData
  nutrition?: NutritionData
  training?: TrainingData
  progressHistory: ProgressEntry[]
  notes: Note[]
}

interface ProgressEntry {
  id: string
  date: string
  week: number
  weight: number
  energy: number
  adherence: number
  completedWorkouts: number
  totalWorkouts: number
  notes: string
  measurements?: {
    chest?: number
    waist?: number
    hips?: number
  }
}

interface Note {
  id: string
  date: string
  content: string
  trainer: string
}

// Sample data
const sampleClients: Client[] = [
  {
    id: '1',
    name: 'Maria Rodriguez',
    photo: '👩',
    age: 32,
    gender: 'Female',
    weight: 68,
    height: 165,
    goal: 'Lose 8kg in 12 weeks',
    goalType: 'Weight Loss',
    planStatus: 'Active',
    currentWeek: 2,
    totalWeeks: 12,
    adherence: 90,
    lastCheckIn: '2 days ago',
    trend: 'down',
    activityLevel: 'Sedentary',
    medicalConditions: 'None',
    dietaryRestrictions: 'Vegetarian',
    equipment: ['Dumbbells', 'Resistance Bands'],
    progressHistory: [
      { id: 'p1', date: '2024-01-07', week: 1, weight: 68, energy: 7, adherence: 85, completedWorkouts: 4, totalWorkouts: 4, notes: 'Great start!' },
      { id: 'p2', date: '2024-01-14', week: 2, weight: 67.5, energy: 8, adherence: 90, completedWorkouts: 4, totalWorkouts: 4, notes: 'Feeling stronger' }
    ],
    notes: [
      { id: 'n1', date: '2024-01-07', content: 'Client very motivated, excited to start program', trainer: 'John Doe' },
      { id: 'n2', date: '2024-01-14', content: 'Excellent adherence, consider increasing intensity next week', trainer: 'John Doe' }
    ]
  },
  {
    id: '2',
    name: 'Alex Chen',
    photo: '👨',
    age: 28,
    gender: 'Male',
    weight: 75,
    height: 178,
    goal: 'Build muscle mass',
    goalType: 'Muscle Gain',
    planStatus: 'Active',
    currentWeek: 5,
    totalWeeks: 12,
    adherence: 95,
    lastCheckIn: '1 day ago',
    trend: 'up',
    activityLevel: 'Moderately Active',
    medicalConditions: 'None',
    dietaryRestrictions: 'None',
    equipment: ['Dumbbells', 'Resistance Bands', 'Pull-up Bar', 'Bench'],
    progressHistory: [],
    notes: []
  },
  {
    id: '3',
    name: 'Sarah Johnson',
    photo: '👩',
    age: 45,
    gender: 'Female',
    weight: 82,
    height: 168,
    goal: 'Improve overall fitness',
    goalType: 'General Fitness',
    planStatus: 'Active',
    currentWeek: 8,
    totalWeeks: 12,
    adherence: 78,
    lastCheckIn: '5 days ago',
    trend: 'stable',
    activityLevel: 'Lightly Active',
    medicalConditions: 'Mild arthritis',
    dietaryRestrictions: 'Gluten-free',
    equipment: ['Dumbbells', 'Yoga Mat'],
    progressHistory: [],
    notes: []
  }
]

export default function Home() {
  // Navigation state
  const [currentScreen, setCurrentScreen] = useState<'dashboard' | 'clients' | 'profile' | 'generator' | 'progress'>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null)

  // Data state
  const [clients, setClients] = useState<Client[]>(sampleClients)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterGoal, setFilterGoal] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')

  // Modal states
  const [showAddClientModal, setShowAddClientModal] = useState(false)
  const [showGeneratePlanModal, setShowGeneratePlanModal] = useState(false)

  // Loading states
  const [loadingPlan, setLoadingPlan] = useState(false)
  const [loadingProgress, setLoadingProgress] = useState(false)
  const [loadingReport, setLoadingReport] = useState(false)

  // Form states
  const [newClientForm, setNewClientForm] = useState({
    name: '',
    age: '',
    gender: 'Female',
    weight: '',
    height: '',
    activityLevel: 'Sedentary',
    goal: '',
    goalType: 'Weight Loss',
    medicalConditions: '',
    dietaryRestrictions: '',
    equipment: [] as string[]
  })

  const [progressForm, setProgressForm] = useState({
    weight: '',
    energy: '5',
    adherence: '80',
    completedWorkouts: '0',
    notes: ''
  })

  const [noteForm, setNoteForm] = useState('')

  // Progress & Reports state
  const [timeRange, setTimeRange] = useState<'4' | '8' | '12'>('4')
  const [analysisResult, setAnalysisResult] = useState<ProgressData | null>(null)
  const [reportResult, setReportResult] = useState<ReportData | null>(null)

  // Get selected client
  const selectedClient = clients.find(c => c.id === selectedClientId)

  // Filtered clients
  const filteredClients = useMemo(() => {
    return clients.filter(client => {
      const matchesSearch = client.name.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesGoal = filterGoal === 'all' || client.goalType === filterGoal
      const matchesStatus = filterStatus === 'all' || client.planStatus === filterStatus
      return matchesSearch && matchesGoal && matchesStatus
    })
  }, [clients, searchQuery, filterGoal, filterStatus])

  // Stats for dashboard
  const stats = {
    totalClients: clients.length,
    activePlans: clients.filter(c => c.planStatus === 'Active').length,
    pendingCheckIns: clients.filter(c => c.lastCheckIn.includes('day')).length,
    achievements: clients.reduce((acc, c) => acc + (c.adherence >= 90 ? 1 : 0), 0)
  }

  // Parse agent response (handles both JSON and markdown-wrapped JSON)
  const parseAgentResponse = (rawResponse: string): any => {
    try {
      // Try direct parse first
      return JSON.parse(rawResponse)
    } catch {
      // Try extracting from markdown code block
      const jsonMatch = rawResponse.match(/```json\s*([\s\S]*?)\s*```/)
      if (jsonMatch) {
        try {
          return JSON.parse(jsonMatch[1])
        } catch {
          return null
        }
      }
      return null
    }
  }

  // Generate comprehensive fitness plan
  const handleGeneratePlan = async () => {
    if (!newClientForm.name || !newClientForm.age || !newClientForm.weight || !newClientForm.height) {
      alert('Please fill in all required fields')
      return
    }

    setLoadingPlan(true)
    try {
      const message = `Generate a complete fitness plan for ${newClientForm.name}: ${newClientForm.age}${newClientForm.gender === 'Female' ? 'F' : newClientForm.gender === 'Male' ? 'M' : ''}, ${newClientForm.weight}kg, ${newClientForm.height}cm, ${newClientForm.activityLevel}, ${newClientForm.dietaryRestrictions || 'no dietary restrictions'}, goal: ${newClientForm.goal}, equipment: ${newClientForm.equipment.join(', ') || 'none'}`

      const result = await callAIAgent(message, AGENT_IDS.PLAN_ORCHESTRATOR)

      if (result.success) {
        // Generate individual components
        const assessmentMsg = `Analyze fitness assessment for: Age ${newClientForm.age}, ${newClientForm.gender}, Weight ${newClientForm.weight}kg, Height ${newClientForm.height}cm, Activity Level: ${newClientForm.activityLevel}, Medical Conditions: ${newClientForm.medicalConditions || 'None'}, Goal: ${newClientForm.goal}`
        const assessmentResult = await callAIAgent(assessmentMsg, AGENT_IDS.ASSESSMENT_GENERATOR)

        const nutritionMsg = `Create nutrition plan for: ${newClientForm.age}${newClientForm.gender === 'Female' ? 'F' : 'M'}, ${newClientForm.weight}kg, ${newClientForm.height}cm, ${newClientForm.activityLevel}, ${newClientForm.dietaryRestrictions || 'no restrictions'}, goal: ${newClientForm.goal}`
        const nutritionResult = await callAIAgent(nutritionMsg, AGENT_IDS.NUTRITION_PLANNER)

        const trainingMsg = `Design 12-week progressive workout plan for: ${newClientForm.age}${newClientForm.gender === 'Female' ? 'F' : 'M'}, beginner, ${newClientForm.goalType.toLowerCase()}, equipment: ${newClientForm.equipment.join(', ') || 'bodyweight'}, 4 days/week available`
        const trainingResult = await callAIAgent(trainingMsg, AGENT_IDS.TRAINING_PROGRAM)

        // Parse responses
        let assessment: AssessmentData | undefined
        let nutrition: NutritionData | undefined
        let training: TrainingData | undefined

        if (assessmentResult.success && assessmentResult.response.status === 'success') {
          assessment = assessmentResult.response.result as AssessmentData
        }

        if (nutritionResult.success) {
          const parsedNutrition = parseAgentResponse(nutritionResult.raw_response || '')
          if (parsedNutrition?.result) {
            nutrition = parsedNutrition.result as NutritionData
          }
        }

        if (trainingResult.success && trainingResult.response.status === 'success') {
          training = trainingResult.response.result as TrainingData
        }

        // Create new client
        const newClient: Client = {
          id: Date.now().toString(),
          name: newClientForm.name,
          photo: newClientForm.gender === 'Female' ? '👩' : newClientForm.gender === 'Male' ? '👨' : '🧑',
          age: parseInt(newClientForm.age),
          gender: newClientForm.gender as 'Male' | 'Female' | 'Other',
          weight: parseFloat(newClientForm.weight),
          height: parseFloat(newClientForm.height),
          goal: newClientForm.goal,
          goalType: newClientForm.goalType as any,
          planStatus: 'Active',
          currentWeek: 1,
          totalWeeks: 12,
          adherence: 0,
          lastCheckIn: 'Never',
          trend: 'stable',
          activityLevel: newClientForm.activityLevel as any,
          medicalConditions: newClientForm.medicalConditions,
          dietaryRestrictions: newClientForm.dietaryRestrictions,
          equipment: newClientForm.equipment,
          assessment,
          nutrition,
          training,
          progressHistory: [],
          notes: [{
            id: Date.now().toString(),
            date: new Date().toISOString().split('T')[0],
            content: 'Initial plan generated',
            trainer: 'John Doe'
          }]
        }

        setClients([...clients, newClient])
        setSelectedClientId(newClient.id)
        setCurrentScreen('profile')
        setShowAddClientModal(false)
        setShowGeneratePlanModal(false)

        // Reset form
        setNewClientForm({
          name: '',
          age: '',
          gender: 'Female',
          weight: '',
          height: '',
          activityLevel: 'Sedentary',
          goal: '',
          goalType: 'Weight Loss',
          medicalConditions: '',
          dietaryRestrictions: '',
          equipment: []
        })
      } else {
        alert('Failed to generate plan. Please try again.')
      }
    } catch (error) {
      console.error('Error generating plan:', error)
      alert('Error generating plan. Please try again.')
    } finally {
      setLoadingPlan(false)
    }
  }

  // Log progress
  const handleLogProgress = async () => {
    if (!selectedClient || !progressForm.weight) {
      alert('Please fill in weight')
      return
    }

    const newProgress: ProgressEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      week: selectedClient.currentWeek,
      weight: parseFloat(progressForm.weight),
      energy: parseInt(progressForm.energy),
      adherence: parseInt(progressForm.adherence),
      completedWorkouts: parseInt(progressForm.completedWorkouts),
      totalWorkouts: 4,
      notes: progressForm.notes
    }

    const updatedClient = {
      ...selectedClient,
      weight: parseFloat(progressForm.weight),
      adherence: parseInt(progressForm.adherence),
      lastCheckIn: 'Just now',
      progressHistory: [...selectedClient.progressHistory, newProgress]
    }

    setClients(clients.map(c => c.id === selectedClient.id ? updatedClient : c))

    // Reset form
    setProgressForm({
      weight: '',
      energy: '5',
      adherence: '80',
      completedWorkouts: '0',
      notes: ''
    })
  }

  // Add note
  const handleAddNote = () => {
    if (!selectedClient || !noteForm) {
      alert('Please enter a note')
      return
    }

    const newNote: Note = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      content: noteForm,
      trainer: 'John Doe'
    }

    const updatedClient = {
      ...selectedClient,
      notes: [...selectedClient.notes, newNote]
    }

    setClients(clients.map(c => c.id === selectedClient.id ? updatedClient : c))
    setNoteForm('')
  }

  // Analyze progress
  const handleAnalyzeProgress = async () => {
    if (!selectedClient) return

    setLoadingProgress(true)
    try {
      const latestProgress = selectedClient.progressHistory[selectedClient.progressHistory.length - 1]
      const initialWeight = selectedClient.progressHistory[0]?.weight || selectedClient.weight
      const currentWeight = latestProgress?.weight || selectedClient.weight

      const message = `Analyze progress for Week ${selectedClient.currentWeek}: Starting weight ${initialWeight}kg, current ${currentWeight}kg, energy ${latestProgress?.energy || 7}/10, adherence ${selectedClient.adherence}%, completed all workouts, following meal plan closely`

      const result = await callAIAgent(message, AGENT_IDS.PROGRESS_ANALYZER)

      if (result.success) {
        const parsed = parseAgentResponse(result.raw_response || '')
        if (parsed?.result) {
          setAnalysisResult(parsed.result as ProgressData)
        } else if (result.response.result) {
          setAnalysisResult(result.response.result as ProgressData)
        }
      }
    } catch (error) {
      console.error('Error analyzing progress:', error)
    } finally {
      setLoadingProgress(false)
    }
  }

  // Generate report
  const handleGenerateReport = async () => {
    if (!selectedClient) return

    setLoadingReport(true)
    try {
      const message = `Generate professional report summary for ${selectedClient.name}: Week ${selectedClient.currentWeek} progress, adherence ${selectedClient.adherence}%, all workouts completed, nutrition plan followed`

      const result = await callAIAgent(message, AGENT_IDS.REPORT_GENERATOR)

      if (result.success && result.response.status === 'success') {
        setReportResult(result.response.result as ReportData)
      }
    } catch (error) {
      console.error('Error generating report:', error)
    } finally {
      setLoadingReport(false)
    }
  }

  // Render screens
  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back, John Doe</p>
        </div>
        <Button onClick={() => setShowAddClientModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Client
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Clients</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{stats.totalClients}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Active Plans</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{stats.activePlans}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Pending Check-ins</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">{stats.pendingCheckIns}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Achievements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{stats.achievements}</div>
          </CardContent>
        </Card>
      </div>

      {/* Alert Panel */}
      {clients.some(c => c.adherence >= 90) && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-900 flex items-center">
              <Check className="w-5 h-5 mr-2" />
              Milestones Achieved
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {clients.filter(c => c.adherence >= 90).map(client => (
                <li key={client.id} className="text-green-800">
                  <strong>{client.name}</strong> - {client.adherence}% adherence rate
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Client Quick View */}
      <Card>
        <CardHeader>
          <CardTitle>Active Clients</CardTitle>
          <CardDescription>Quick overview of your current clients</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {clients.filter(c => c.planStatus === 'Active').map(client => (
              <Card key={client.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => {
                setSelectedClientId(client.id)
                setCurrentScreen('profile')
              }}>
                <CardContent className="pt-6">
                  <div className="flex items-start space-x-3">
                    <div className="text-4xl">{client.photo}</div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-gray-900 truncate">{client.name}</div>
                      <div className="text-sm text-gray-600">{client.goal}</div>
                      <div className="mt-2 flex items-center justify-between text-xs">
                        <span className="text-gray-500">Week {client.currentWeek}/{client.totalWeeks}</span>
                        <Badge variant={client.adherence >= 80 ? 'default' : 'secondary'}>
                          {client.adherence}%
                        </Badge>
                      </div>
                      <div className="mt-1 text-xs text-gray-500">
                        Last check-in: {client.lastCheckIn}
                      </div>
                      <div className="mt-2">
                        {client.trend === 'down' && <span className="text-green-600 text-xs">↓ On track</span>}
                        {client.trend === 'up' && <span className="text-blue-600 text-xs">↑ Gaining</span>}
                        {client.trend === 'stable' && <span className="text-gray-600 text-xs">→ Stable</span>}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="mt-4 flex justify-end">
            <Button variant="outline" onClick={() => setCurrentScreen('clients')}>
              View All Clients
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderClientsList = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Clients</h1>
          <p className="text-gray-600 mt-1">Manage your client roster</p>
        </div>
        <Button onClick={() => setShowAddClientModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Client
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search clients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterGoal} onValueChange={setFilterGoal}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Goal Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Goals</SelectItem>
                <SelectItem value="Weight Loss">Weight Loss</SelectItem>
                <SelectItem value="Muscle Gain">Muscle Gain</SelectItem>
                <SelectItem value="Endurance">Endurance</SelectItem>
                <SelectItem value="General Fitness">General Fitness</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Plan Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="Paused">Paused</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Clients Table */}
      <Card>
        <CardContent className="pt-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">Client</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">Goal</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">Plan Week</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">Adherence</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">Last Check-in</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map(client => (
                  <tr key={client.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="text-2xl">{client.photo}</div>
                        <div>
                          <div className="font-medium text-gray-900">{client.name}</div>
                          <div className="text-xs text-gray-500">{client.age}y, {client.gender}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant="outline">{client.goalType}</Badge>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm text-gray-900">Week {client.currentWeek}/{client.totalWeeks}</div>
                      <Progress value={(client.currentWeek / client.totalWeeks) * 100} className="w-20 h-2 mt-1" />
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={client.adherence >= 80 ? 'default' : 'secondary'}>
                        {client.adherence}%
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">{client.lastCheckIn}</td>
                    <td className="py-3 px-4">
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline" onClick={() => {
                          setSelectedClientId(client.id)
                          setCurrentScreen('profile')
                        }}>
                          View
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderClientProfile = () => {
    if (!selectedClient) {
      return (
        <div className="text-center py-12">
          <p className="text-gray-600">No client selected</p>
          <Button onClick={() => setCurrentScreen('clients')} className="mt-4">
            Go to Clients List
          </Button>
        </div>
      )
    }

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <div className="text-6xl">{selectedClient.photo}</div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{selectedClient.name}</h1>
              <p className="text-gray-600 mt-1">{selectedClient.age} years old • {selectedClient.gender}</p>
              <div className="flex items-center space-x-4 mt-2">
                <Badge variant="outline">{selectedClient.goalType}</Badge>
                <Badge variant={selectedClient.planStatus === 'Active' ? 'default' : 'secondary'}>
                  {selectedClient.planStatus}
                </Badge>
              </div>
            </div>
          </div>
          <Button variant="outline" onClick={() => setCurrentScreen('clients')}>
            Back to Clients
          </Button>
        </div>

        {/* Key Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-sm text-gray-600">Current Week</div>
              <div className="text-2xl font-bold text-gray-900 mt-1">
                {selectedClient.currentWeek}/{selectedClient.totalWeeks}
              </div>
              <Progress value={(selectedClient.currentWeek / selectedClient.totalWeeks) * 100} className="mt-2" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-sm text-gray-600">Weight</div>
              <div className="text-2xl font-bold text-gray-900 mt-1">{selectedClient.weight} kg</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-sm text-gray-600">Adherence</div>
              <div className="text-2xl font-bold text-gray-900 mt-1">{selectedClient.adherence}%</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-sm text-gray-600">Last Check-in</div>
              <div className="text-2xl font-bold text-gray-900 mt-1 text-sm">{selectedClient.lastCheckIn}</div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="info" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="info">Info</TabsTrigger>
            <TabsTrigger value="plan">Plan</TabsTrigger>
            <TabsTrigger value="progress">Progress</TabsTrigger>
            <TabsTrigger value="notes">Notes</TabsTrigger>
          </TabsList>

          {/* Info Tab */}
          <TabsContent value="info" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Client demographics and health data</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Name</Label>
                    <Input value={selectedClient.name} disabled className="mt-1" />
                  </div>
                  <div>
                    <Label>Age</Label>
                    <Input value={selectedClient.age} disabled className="mt-1" />
                  </div>
                  <div>
                    <Label>Gender</Label>
                    <Input value={selectedClient.gender} disabled className="mt-1" />
                  </div>
                  <div>
                    <Label>Height (cm)</Label>
                    <Input value={selectedClient.height} disabled className="mt-1" />
                  </div>
                  <div>
                    <Label>Weight (kg)</Label>
                    <Input value={selectedClient.weight} disabled className="mt-1" />
                  </div>
                  <div>
                    <Label>Activity Level</Label>
                    <Input value={selectedClient.activityLevel} disabled className="mt-1" />
                  </div>
                  <div>
                    <Label>Medical Conditions</Label>
                    <Input value={selectedClient.medicalConditions || 'None'} disabled className="mt-1" />
                  </div>
                  <div>
                    <Label>Dietary Restrictions</Label>
                    <Input value={selectedClient.dietaryRestrictions || 'None'} disabled className="mt-1" />
                  </div>
                </div>
                <div>
                  <Label>Goal</Label>
                  <Textarea value={selectedClient.goal} disabled className="mt-1" />
                </div>
                <div>
                  <Label>Equipment Available</Label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedClient.equipment.map((eq, i) => (
                      <Badge key={i} variant="outline">{eq}</Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Plan Tab */}
          <TabsContent value="plan" className="space-y-4">
            {/* Assessment */}
            {selectedClient.assessment && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <ClipboardList className="w-5 h-5 mr-2" />
                    Assessment
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <div className="text-sm text-gray-600">BMI</div>
                      <div className="text-xl font-bold text-gray-900">{selectedClient.assessment.bmi}</div>
                      <div className="text-sm text-gray-600">{selectedClient.assessment.bmi_category}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Fitness Level</div>
                      <div className="text-xl font-bold text-gray-900">{selectedClient.assessment.fitness_level}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Readiness</div>
                      <div className="text-xl font-bold text-green-600">
                        {selectedClient.assessment.fitness_readiness.includes('Ready') ? 'Ready' : selectedClient.assessment.fitness_readiness}
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <div className="font-semibold text-gray-900 mb-2">Short-term Goals</div>
                    <ul className="list-disc list-inside space-y-1">
                      {selectedClient.assessment.short_term_goals.map((goal, i) => (
                        <li key={i} className="text-gray-700">{goal}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className="font-semibold text-gray-900 mb-2">Long-term Goals</div>
                    <ul className="list-disc list-inside space-y-1">
                      {selectedClient.assessment.long_term_goals.map((goal, i) => (
                        <li key={i} className="text-gray-700">{goal}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className="font-semibold text-gray-900 mb-2">Recommendations</div>
                    <ul className="list-disc list-inside space-y-1">
                      {selectedClient.assessment.recommendations.map((rec, i) => (
                        <li key={i} className="text-gray-700">{rec}</li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Nutrition */}
            {selectedClient.nutrition && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Apple className="w-5 h-5 mr-2" />
                    Nutrition Plan
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <div className="text-sm text-gray-600">BMR</div>
                      <div className="text-xl font-bold text-gray-900">{selectedClient.nutrition.bmr} kcal</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">TDEE</div>
                      <div className="text-xl font-bold text-gray-900">{selectedClient.nutrition.tdee} kcal</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Target Calories</div>
                      <div className="text-xl font-bold text-blue-600">{selectedClient.nutrition.target_calories} kcal</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Deficit</div>
                      <div className="text-xl font-bold text-orange-600">
                        {selectedClient.nutrition.tdee - selectedClient.nutrition.target_calories} kcal
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <div className="font-semibold text-gray-900 mb-2">Macros</div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <div className="text-sm text-gray-600">Protein</div>
                        <div className="text-lg font-bold text-gray-900">{selectedClient.nutrition.macros.protein_grams}g</div>
                        <div className="text-xs text-gray-500">{selectedClient.nutrition.macros.protein_percentage}%</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Carbs</div>
                        <div className="text-lg font-bold text-gray-900">{selectedClient.nutrition.macros.carbs_grams}g</div>
                        <div className="text-xs text-gray-500">{selectedClient.nutrition.macros.carbs_percentage}%</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Fats</div>
                        <div className="text-lg font-bold text-gray-900">{selectedClient.nutrition.macros.fats_grams}g</div>
                        <div className="text-xs text-gray-500">{selectedClient.nutrition.macros.fats_percentage}%</div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="font-semibold text-gray-900 mb-2">Breakfast</div>
                      <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                        {selectedClient.nutrition.meal_plan.breakfast.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 mb-2">Lunch</div>
                      <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                        {selectedClient.nutrition.meal_plan.lunch.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 mb-2">Dinner</div>
                      <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                        {selectedClient.nutrition.meal_plan.dinner.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 mb-2">Snacks</div>
                      <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                        {selectedClient.nutrition.meal_plan.snacks.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <div className="font-semibold text-gray-900 mb-2">Hydration</div>
                    <p className="text-gray-700 text-sm">{selectedClient.nutrition.hydration_recommendation}</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Training */}
            {selectedClient.training && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Dumbbell className="w-5 h-5 mr-2" />
                    Training Program
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <div className="text-sm text-gray-600">Duration</div>
                      <div className="text-xl font-bold text-gray-900">{selectedClient.training.program_overview.duration_weeks} weeks</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Split</div>
                      <div className="text-xl font-bold text-gray-900 capitalize">{selectedClient.training.program_overview.training_split}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Sessions/Week</div>
                      <div className="text-xl font-bold text-gray-900">{selectedClient.training.program_overview.sessions_per_week}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Focus</div>
                      <div className="text-xl font-bold text-blue-600 capitalize">{selectedClient.training.program_overview.focus}</div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <div className="font-semibold text-gray-900 mb-3">12-Week Program</div>
                    <Accordion type="single" collapsible className="w-full">
                      {selectedClient.training.weekly_structure.map((week) => (
                        <AccordionItem key={week.week} value={`week-${week.week}`}>
                          <AccordionTrigger>
                            Week {week.week}: {week.focus}
                          </AccordionTrigger>
                          <AccordionContent>
                            <div className="space-y-4">
                              {week.workouts.map((workout, wIdx) => (
                                <div key={wIdx} className="border rounded-lg p-4">
                                  <div className="font-semibold text-gray-900 mb-2">
                                    {workout.day} - {workout.workout_type}
                                  </div>
                                  <div className="space-y-2">
                                    {workout.exercises.map((ex, exIdx) => (
                                      <div key={exIdx} className="flex items-start justify-between text-sm">
                                        <div className="flex-1">
                                          <div className="font-medium text-gray-900">{ex.name}</div>
                                          <div className="text-gray-600 text-xs mt-1">{ex.notes}</div>
                                        </div>
                                        <div className="text-right text-gray-700 ml-4">
                                          <div>{ex.sets} × {ex.reps}</div>
                                          <div className="text-xs text-gray-500">{ex.rest_seconds}s rest</div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </div>

                  <Separator />

                  <div>
                    <div className="font-semibold text-gray-900 mb-2">Progression Strategy</div>
                    <p className="text-gray-700 text-sm">{selectedClient.training.progression_strategy}</p>
                  </div>

                  <div>
                    <div className="font-semibold text-gray-900 mb-2">Safety Notes</div>
                    <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                      {selectedClient.training.safety_notes.map((note, i) => (
                        <li key={i}>{note}</li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            )}

            {!selectedClient.assessment && !selectedClient.nutrition && !selectedClient.training && (
              <Card>
                <CardContent className="pt-6 text-center">
                  <p className="text-gray-600 mb-4">No plan generated yet</p>
                  <Button onClick={() => setShowGeneratePlanModal(true)}>
                    Generate Plan
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Progress Tab */}
          <TabsContent value="progress" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Log Progress</CardTitle>
                <CardDescription>Record weekly metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Weight (kg)</Label>
                    <Input
                      type="number"
                      value={progressForm.weight}
                      onChange={(e) => setProgressForm(prev => ({ ...prev, weight: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Energy Level (1-10)</Label>
                    <Input
                      type="number"
                      min="1"
                      max="10"
                      value={progressForm.energy}
                      onChange={(e) => setProgressForm(prev => ({ ...prev, energy: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Adherence (%)</Label>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={progressForm.adherence}
                      onChange={(e) => setProgressForm(prev => ({ ...prev, adherence: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Completed Workouts</Label>
                    <Input
                      type="number"
                      value={progressForm.completedWorkouts}
                      onChange={(e) => setProgressForm(prev => ({ ...prev, completedWorkouts: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                </div>
                <div>
                  <Label>Notes</Label>
                  <Textarea
                    value={progressForm.notes}
                    onChange={(e) => setProgressForm(prev => ({ ...prev, notes: e.target.value }))}
                    className="mt-1"
                    placeholder="How are you feeling? Any challenges?"
                  />
                </div>
                <Button onClick={handleLogProgress}>
                  <Check className="w-4 h-4 mr-2" />
                  Log Progress
                </Button>
              </CardContent>
            </Card>

            {/* Progress History */}
            {selectedClient.progressHistory.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Progress History</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {selectedClient.progressHistory.map((entry) => (
                      <div key={entry.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <div className="font-semibold text-gray-900">Week {entry.week}</div>
                            <div className="text-sm text-gray-600">{entry.date}</div>
                          </div>
                          <Badge variant="outline">{entry.adherence}%</Badge>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3 text-sm">
                          <div>
                            <div className="text-gray-600">Weight</div>
                            <div className="font-semibold text-gray-900">{entry.weight} kg</div>
                          </div>
                          <div>
                            <div className="text-gray-600">Energy</div>
                            <div className="font-semibold text-gray-900">{entry.energy}/10</div>
                          </div>
                          <div>
                            <div className="text-gray-600">Workouts</div>
                            <div className="font-semibold text-gray-900">{entry.completedWorkouts}/{entry.totalWorkouts}</div>
                          </div>
                          <div>
                            <div className="text-gray-600">Adherence</div>
                            <div className="font-semibold text-gray-900">{entry.adherence}%</div>
                          </div>
                        </div>
                        {entry.notes && (
                          <div className="mt-3 text-sm text-gray-700 italic">{entry.notes}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Notes Tab */}
          <TabsContent value="notes" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Add Note</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={noteForm}
                  onChange={(e) => setNoteForm(e.target.value)}
                  placeholder="Enter trainer notes..."
                  rows={4}
                />
                <Button onClick={handleAddNote}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Note
                </Button>
              </CardContent>
            </Card>

            {/* Notes History */}
            <Card>
              <CardHeader>
                <CardTitle>Notes History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {selectedClient.notes.map((note) => (
                    <div key={note.id} className="border-l-4 border-blue-500 pl-4 py-2">
                      <div className="flex justify-between items-start mb-1">
                        <div className="font-semibold text-gray-900">{note.trainer}</div>
                        <div className="text-sm text-gray-600">{note.date}</div>
                      </div>
                      <p className="text-gray-700">{note.content}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    )
  }

  const renderPlanGenerator = () => (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Plan Generator</h1>
        <p className="text-gray-600 mt-1">Create a comprehensive fitness plan with AI</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Client Information</CardTitle>
          <CardDescription>Enter client details to generate personalized plan</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Step 1: Basic Info */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Name *</Label>
                <Input
                  value={newClientForm.name}
                  onChange={(e) => setNewClientForm(prev => ({ ...prev, name: e.target.value }))}
                  className="mt-1"
                  placeholder="Client name"
                />
              </div>
              <div>
                <Label>Age *</Label>
                <Input
                  type="number"
                  value={newClientForm.age}
                  onChange={(e) => setNewClientForm(prev => ({ ...prev, age: e.target.value }))}
                  className="mt-1"
                  placeholder="Age"
                />
              </div>
              <div>
                <Label>Gender *</Label>
                <Select value={newClientForm.gender} onValueChange={(val) => setNewClientForm(prev => ({ ...prev, gender: val }))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Weight (kg) *</Label>
                <Input
                  type="number"
                  value={newClientForm.weight}
                  onChange={(e) => setNewClientForm(prev => ({ ...prev, weight: e.target.value }))}
                  className="mt-1"
                  placeholder="Current weight"
                />
              </div>
              <div>
                <Label>Height (cm) *</Label>
                <Input
                  type="number"
                  value={newClientForm.height}
                  onChange={(e) => setNewClientForm(prev => ({ ...prev, height: e.target.value }))}
                  className="mt-1"
                  placeholder="Height"
                />
              </div>
              <div>
                <Label>Activity Level *</Label>
                <Select value={newClientForm.activityLevel} onValueChange={(val) => setNewClientForm(prev => ({ ...prev, activityLevel: val }))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Sedentary">Sedentary</SelectItem>
                    <SelectItem value="Lightly Active">Lightly Active</SelectItem>
                    <SelectItem value="Moderately Active">Moderately Active</SelectItem>
                    <SelectItem value="Very Active">Very Active</SelectItem>
                    <SelectItem value="Extremely Active">Extremely Active</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Separator />

          {/* Step 2: Goals */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Goals & Preferences</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Goal Type *</Label>
                <Select value={newClientForm.goalType} onValueChange={(val) => setNewClientForm(prev => ({ ...prev, goalType: val }))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Weight Loss">Weight Loss</SelectItem>
                    <SelectItem value="Muscle Gain">Muscle Gain</SelectItem>
                    <SelectItem value="Endurance">Endurance</SelectItem>
                    <SelectItem value="General Fitness">General Fitness</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2">
                <Label>Specific Goal *</Label>
                <Textarea
                  value={newClientForm.goal}
                  onChange={(e) => setNewClientForm(prev => ({ ...prev, goal: e.target.value }))}
                  className="mt-1"
                  placeholder="e.g., Lose 8kg in 12 weeks"
                  rows={2}
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Step 3: Health & Diet */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Health & Dietary Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Medical Conditions</Label>
                <Input
                  value={newClientForm.medicalConditions}
                  onChange={(e) => setNewClientForm(prev => ({ ...prev, medicalConditions: e.target.value }))}
                  className="mt-1"
                  placeholder="None or specify"
                />
              </div>
              <div>
                <Label>Dietary Restrictions</Label>
                <Input
                  value={newClientForm.dietaryRestrictions}
                  onChange={(e) => setNewClientForm(prev => ({ ...prev, dietaryRestrictions: e.target.value }))}
                  className="mt-1"
                  placeholder="e.g., Vegetarian, Vegan, Gluten-free"
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Step 4: Equipment */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Available Equipment</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {['Dumbbells', 'Resistance Bands', 'Pull-up Bar', 'Bench', 'Barbell', 'Kettlebell', 'Yoga Mat', 'Bodyweight Only'].map(eq => (
                <div key={eq} className="flex items-center space-x-2">
                  <Checkbox
                    checked={newClientForm.equipment.includes(eq)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setNewClientForm(prev => ({ ...prev, equipment: [...prev.equipment, eq] }))
                      } else {
                        setNewClientForm(prev => ({ ...prev, equipment: prev.equipment.filter(e => e !== eq) }))
                      }
                    }}
                  />
                  <label className="text-sm text-gray-700">{eq}</label>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Generate Button */}
          <div className="flex justify-end space-x-4">
            <Button variant="outline" onClick={() => setCurrentScreen('dashboard')}>
              Cancel
            </Button>
            <Button onClick={handleGeneratePlan} disabled={loadingPlan}>
              {loadingPlan ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating Plan...
                </>
              ) : (
                <>
                  <Target className="w-4 h-4 mr-2" />
                  Generate Plan
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderProgressReports = () => (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Progress & Reports</h1>
        <p className="text-gray-600 mt-1">Track client progress and generate reports</p>
      </div>

      {/* Client Selector */}
      <Card>
        <CardContent className="pt-6">
          <Label>Select Client</Label>
          <Select value={selectedClientId || ''} onValueChange={(val) => setSelectedClientId(val)}>
            <SelectTrigger className="mt-1">
              <SelectValue placeholder="Choose a client" />
            </SelectTrigger>
            <SelectContent>
              {clients.map(client => (
                <SelectItem key={client.id} value={client.id}>
                  {client.photo} {client.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {selectedClient && (
        <>
          {/* Time Range Selector */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-4">
                <Label>Time Range:</Label>
                <div className="flex space-x-2">
                  <Button
                    variant={timeRange === '4' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTimeRange('4')}
                  >
                    4 Weeks
                  </Button>
                  <Button
                    variant={timeRange === '8' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTimeRange('8')}
                  >
                    8 Weeks
                  </Button>
                  <Button
                    variant={timeRange === '12' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTimeRange('12')}
                  >
                    12 Weeks
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Progress Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600">Weight Change</CardTitle>
              </CardHeader>
              <CardContent>
                {selectedClient.progressHistory.length > 0 ? (
                  <div className="text-2xl font-bold text-green-600">
                    {(selectedClient.progressHistory[selectedClient.progressHistory.length - 1].weight - selectedClient.progressHistory[0].weight).toFixed(1)} kg
                  </div>
                ) : (
                  <div className="text-2xl font-bold text-gray-400">No data</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600">Avg Adherence</CardTitle>
              </CardHeader>
              <CardContent>
                {selectedClient.progressHistory.length > 0 ? (
                  <div className="text-2xl font-bold text-blue-600">
                    {Math.round(selectedClient.progressHistory.reduce((sum, p) => sum + p.adherence, 0) / selectedClient.progressHistory.length)}%
                  </div>
                ) : (
                  <div className="text-2xl font-bold text-gray-400">No data</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600">Workout Completion</CardTitle>
              </CardHeader>
              <CardContent>
                {selectedClient.progressHistory.length > 0 ? (
                  <div className="text-2xl font-bold text-purple-600">
                    {selectedClient.progressHistory.reduce((sum, p) => sum + p.completedWorkouts, 0)}/
                    {selectedClient.progressHistory.reduce((sum, p) => sum + p.totalWorkouts, 0)}
                  </div>
                ) : (
                  <div className="text-2xl font-bold text-gray-400">No data</div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* AI Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>AI Progress Analysis</CardTitle>
              <CardDescription>Get AI-powered insights on client progress</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button onClick={handleAnalyzeProgress} disabled={loadingProgress}>
                {loadingProgress ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Activity className="w-4 h-4 mr-2" />
                    Analyze Progress
                  </>
                )}
              </Button>

              {analysisResult && (
                <div className="space-y-4 mt-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Positive Trends</h4>
                    <ul className="list-disc list-inside space-y-1">
                      {analysisResult.trends.positive.map((trend, i) => (
                        <li key={i} className="text-green-700">{trend}</li>
                      ))}
                    </ul>
                  </div>

                  {analysisResult.trends.areas_of_concern.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Areas of Concern</h4>
                      <ul className="list-disc list-inside space-y-1">
                        {analysisResult.trends.areas_of_concern.map((concern, i) => (
                          <li key={i} className="text-red-700">{concern}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Insights</h4>
                    <ul className="list-disc list-inside space-y-1">
                      {analysisResult.insights.map((insight, i) => (
                        <li key={i} className="text-gray-700">{insight}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Recommendations</h4>
                    <ul className="list-disc list-inside space-y-1">
                      {analysisResult.recommendations.map((rec, i) => (
                        <li key={i} className="text-blue-700">{rec}</li>
                      ))}
                    </ul>
                  </div>

                  {analysisResult.milestones_achieved.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Milestones Achieved</h4>
                      <ul className="list-disc list-inside space-y-1">
                        {analysisResult.milestones_achieved.map((milestone, i) => (
                          <li key={i} className="text-purple-700">{milestone}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Report Generation */}
          <Card>
            <CardHeader>
              <CardTitle>Generate Report</CardTitle>
              <CardDescription>Create professional client report</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button onClick={handleGenerateReport} disabled={loadingReport}>
                {loadingReport ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4 mr-2" />
                    Generate Report
                  </>
                )}
              </Button>

              {reportResult && (
                <div className="space-y-4 mt-4 border rounded-lg p-4">
                  <div>
                    <h4 className="font-semibold text-gray-900">Report ID: {reportResult.report_metadata.report_id}</h4>
                    <p className="text-sm text-gray-600">Generated on {reportResult.report_metadata.generated_date}</p>
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Executive Summary</h4>
                    <p className="text-gray-700">{reportResult.executive_summary.overview}</p>
                    <div className="mt-2">
                      <h5 className="font-medium text-gray-900 text-sm mb-1">Key Achievements:</h5>
                      <ul className="list-disc list-inside space-y-1">
                        {reportResult.executive_summary.key_achievements.map((achievement, i) => (
                          <li key={i} className="text-gray-700 text-sm">{achievement}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Progress Data</h4>
                    <p className="text-gray-700 text-sm"><strong>Duration:</strong> {reportResult.progress_data.duration}</p>
                    <p className="text-gray-700 text-sm"><strong>Weight Trend:</strong> {reportResult.progress_data.weight_trend}</p>
                    <p className="text-gray-700 text-sm"><strong>Adherence:</strong> {reportResult.progress_data.adherence_summary}</p>
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Recommendations</h4>
                    <ul className="list-disc list-inside space-y-1">
                      {reportResult.recommendations.map((rec, i) => (
                        <li key={i} className="text-gray-700 text-sm">{rec}</li>
                      ))}
                    </ul>
                  </div>

                  <Separator />

                  <div className="flex space-x-2">
                    <Button size="sm" variant="outline">
                      <Download className="w-4 h-4 mr-2" />
                      Export PDF
                    </Button>
                    <Button size="sm" variant="outline">
                      <Download className="w-4 h-4 mr-2" />
                      Export Excel
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-0'} transition-all duration-300 bg-white border-r overflow-hidden`}>
        <div className="p-4">
          <h2 className="text-2xl font-bold text-gray-900">TrainerTrack</h2>
          <p className="text-sm text-gray-600">AI-Powered Platform</p>
        </div>
        <nav className="mt-4">
          <button
            onClick={() => setCurrentScreen('dashboard')}
            className={`w-full flex items-center space-x-3 px-4 py-3 text-left ${currentScreen === 'dashboard' ? 'bg-blue-50 text-blue-600 border-r-4 border-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
          >
            <Home className="w-5 h-5" />
            <span>Dashboard</span>
          </button>
          <button
            onClick={() => setCurrentScreen('clients')}
            className={`w-full flex items-center space-x-3 px-4 py-3 text-left ${currentScreen === 'clients' ? 'bg-blue-50 text-blue-600 border-r-4 border-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
          >
            <Users className="w-5 h-5" />
            <span>Clients</span>
          </button>
          <button
            onClick={() => setCurrentScreen('generator')}
            className={`w-full flex items-center space-x-3 px-4 py-3 text-left ${currentScreen === 'generator' ? 'bg-blue-50 text-blue-600 border-r-4 border-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
          >
            <Target className="w-5 h-5" />
            <span>Plan Generator</span>
          </button>
          <button
            onClick={() => setCurrentScreen('progress')}
            className={`w-full flex items-center space-x-3 px-4 py-3 text-left ${currentScreen === 'progress' ? 'bg-blue-50 text-blue-600 border-r-4 border-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
          >
            <TrendingUp className="w-5 h-5" />
            <span>Progress & Reports</span>
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-600 hover:text-gray-900">
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <div className="flex items-center space-x-4">
            <button className="text-gray-600 hover:text-gray-900 relative">
              <Bell className="w-6 h-6" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                {stats.pendingCheckIns}
              </span>
            </button>
            <div className="flex items-center space-x-2">
              <div className="text-2xl">👨</div>
              <div>
                <div className="font-semibold text-gray-900 text-sm">John Doe</div>
                <div className="text-xs text-gray-600">Trainer</div>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-6">
          {currentScreen === 'dashboard' && renderDashboard()}
          {currentScreen === 'clients' && renderClientsList()}
          {currentScreen === 'profile' && renderClientProfile()}
          {currentScreen === 'generator' && renderPlanGenerator()}
          {currentScreen === 'progress' && renderProgressReports()}
        </main>
      </div>

      {/* Add Client Modal */}
      <Dialog open={showAddClientModal} onOpenChange={setShowAddClientModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Client</DialogTitle>
            <DialogDescription>
              Enter basic client information and generate a plan, or add without a plan
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Name *</Label>
                <Input
                  value={newClientForm.name}
                  onChange={(e) => setNewClientForm(prev => ({ ...prev, name: e.target.value }))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Age *</Label>
                <Input
                  type="number"
                  value={newClientForm.age}
                  onChange={(e) => setNewClientForm(prev => ({ ...prev, age: e.target.value }))}
                  className="mt-1"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setShowAddClientModal(false)}>
                Cancel
              </Button>
              <Button onClick={() => {
                setShowAddClientModal(false)
                setShowGeneratePlanModal(true)
              }}>
                Continue to Plan Generator
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
