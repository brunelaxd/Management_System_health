import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { getLoginUrl } from "@/const";
import { Activity, Heart, Zap } from "lucide-react";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isAuthenticated && user) {
      setLocation('/dashboard');
    }
  }, [isAuthenticated, user, setLocation]);

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col">
      {/* Navigation */}
      <nav className="flex justify-between items-center px-6 py-4 bg-white/80 backdrop-blur-md border-b">
        <div className="flex items-center gap-2">
          <Heart className="h-6 w-6 text-red-500" />
          <span className="text-xl font-bold text-foreground">HealthAI</span>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-2xl text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              Cuide da Sua Saúde com Inteligência
            </h1>
            <p className="text-xl text-muted-foreground">
              Monitore suas métricas de saúde, receba recomendações personalizadas com IA e mantenha um histórico completo de sua saúde.
            </p>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <Activity className="h-8 w-8 text-blue-500 mx-auto mb-3" />
              <h3 className="font-semibold text-foreground mb-2">Monitoramento Contínuo</h3>
              <p className="text-sm text-muted-foreground">Acompanhe suas métricas de saúde em tempo real</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <Zap className="h-8 w-8 text-yellow-500 mx-auto mb-3" />
              <h3 className="font-semibold text-foreground mb-2">IA Personalizada</h3>
              <p className="text-sm text-muted-foreground">Recomendações inteligentes baseadas em seus dados</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <Heart className="h-8 w-8 text-red-500 mx-auto mb-3" />
              <h3 className="font-semibold text-foreground mb-2">Bem-estar Total</h3>
              <p className="text-sm text-muted-foreground">Cuide de sua saúde física e mental</p>
            </div>
          </div>

          {/* CTA Button */}
          <div className="pt-4">
            <a href={getLoginUrl()}>
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-white px-8 py-6 text-lg">
                Começar Agora
              </Button>
            </a>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-md border-t py-4 text-center text-sm text-muted-foreground">
        <p>© 2026 HealthAI. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}
