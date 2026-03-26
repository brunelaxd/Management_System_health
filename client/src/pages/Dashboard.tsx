import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from "recharts";
import { trpc } from "@/lib/trpc";
import { Activity, Heart, Moon, Droplets, TrendingUp, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

export default function Dashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  
  const { data: summary, isLoading: summaryLoading } = trpc.health.metrics.getSummary.useQuery();
  const { data: weeklyMetrics } = trpc.health.metrics.getWeekly.useQuery();
  const { data: recommendations } = trpc.health.recommendations.list.useQuery();
  const { data: profile } = trpc.health.profile.get.useQuery();

  const generateRecommendations = trpc.health.recommendations.generate.useMutation();

  const handleGenerateRecommendations = async () => {
    await generateRecommendations.mutateAsync();
  };

  // Format data for charts
  const chartData = weeklyMetrics?.map((metric) => ({
    date: new Date(metric.metricDate).toLocaleDateString('pt-BR', { weekday: 'short' }),
    heartRate: Number(metric.heartRateAvg) || 0,
    steps: (metric.stepsCount || 0) / 1000, // Convert to thousands
    sleep: Number(metric.sleepDuration) || 0,
  })) || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Bem-vindo, {user?.name}!</h1>
            <p className="text-muted-foreground mt-1">Acompanhe sua saúde e bem-estar</p>
          </div>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Frequência Cardíaca</CardTitle>
              <Heart className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary?.avgHeartRate || 0} bpm</div>
              <p className="text-xs text-muted-foreground">Média semanal</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Passos</CardTitle>
              <Activity className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(summary?.totalSteps || 0).toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Total semanal</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sono</CardTitle>
              <Moon className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary?.avgSleep || 0}h</div>
              <p className="text-xs text-muted-foreground">Média por noite</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">IMC</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {profile && profile.heightCm && profile.weightKg
                  ? (Number(profile.weightKg) / ((Number(profile.heightCm) / 100) ** 2)).toFixed(1)
                  : "-"}
              </div>
              <p className="text-xs text-muted-foreground">Índice de massa corporal</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Frequência Cardíaca (Semanal)</CardTitle>
              <CardDescription>Sua frequência cardíaca ao longo da semana</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="heartRate" stroke="#ef4444" name="BPM" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Passos (Semanal)</CardTitle>
              <CardDescription>Atividade física em milhares de passos</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="steps" fill="#3b82f6" name="Mil passos" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Qualidade do Sono (Semanal)</CardTitle>
              <CardDescription>Horas de sono por noite</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area type="monotone" dataKey="sleep" fill="#a855f7" stroke="#a855f7" name="Horas" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Recommendations */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recomendações Personalizadas</CardTitle>
              <CardDescription>Baseado em sua análise de saúde</CardDescription>
            </div>
            <Button onClick={handleGenerateRecommendations} disabled={generateRecommendations.isPending}>
              {generateRecommendations.isPending ? "Gerando..." : "Gerar Novas"}
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recommendations && recommendations.length > 0 ? (
                recommendations.map((rec) => (
                  <div key={rec.id} className="flex gap-4 p-4 border rounded-lg bg-muted/50">
                    <AlertCircle className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm">{rec.recommendationType}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{rec.content}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Nenhuma recomendação disponível. Clique em "Gerar Novas" para obter recomendações personalizadas.</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button onClick={() => setLocation('/medical-records')} variant="outline" className="h-auto py-4">
            <div className="text-left">
              <div className="font-semibold">Histórico Médico</div>
              <div className="text-xs text-muted-foreground">Visualizar registros</div>
            </div>
          </Button>
            <Button onClick={() => setLocation('/habits')} variant="outline" className="h-auto py-4">
            <div className="text-left">
              <div className="font-semibold">Registrar Hábitos</div>
              <div className="text-xs text-muted-foreground">Alimentação, hidratação, humor</div>
            </div>
          </Button>
            <Button onClick={() => setLocation('/profile')} variant="outline" className="h-auto py-4">
            <div className="text-left">
              <div className="font-semibold">Meu Perfil</div>
              <div className="text-xs text-muted-foreground">Dados de saúde</div>
            </div>
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}
