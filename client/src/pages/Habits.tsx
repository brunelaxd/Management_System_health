import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Apple, Droplets, Smile } from "lucide-react";

export default function Habits() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [habits, setHabits] = useState<Array<{
    id: string;
    type: string;
    date: string;
    description: string;
    rating?: number;
  }>>([]);

  const [formData, setFormData] = useState({
    type: "",
    description: "",
    rating: "5",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newHabit = {
        id: Date.now().toString(),
        type: formData.type,
        date: new Date().toISOString().split('T')[0],
        description: formData.description,
        rating: parseInt(formData.rating),
      };
      setHabits(prev => [newHabit, ...prev]);
      toast.success("Hábito registrado com sucesso!");
      setFormData({
        type: "",
        description: "",
        rating: "5",
      });
      setIsOpen(false);
    } catch (error) {
      toast.error("Erro ao registrar hábito");
    }
  };

  const getHabitIcon = (type: string) => {
    switch (type) {
      case "Alimentação":
        return <Apple className="h-5 w-5 text-orange-500" />;
      case "Hidratação":
        return <Droplets className="h-5 w-5 text-blue-500" />;
      case "Humor":
        return <Smile className="h-5 w-5 text-yellow-500" />;
      default:
        return null;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Meus Hábitos</h1>
            <p className="text-muted-foreground mt-1">Registre seus hábitos diários de saúde</p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Novo Hábito
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Registrar Novo Hábito</DialogTitle>
                <DialogDescription>
                  Registre um hábito de saúde para hoje
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="type">Tipo de Hábito</Label>
                  <select
                    id="type"
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    className="w-full mt-2 px-3 py-2 border border-input rounded-md bg-background text-foreground"
                    required
                  >
                    <option value="">Selecione um tipo</option>
                    <option value="Alimentação">Alimentação</option>
                    <option value="Hidratação">Hidratação</option>
                    <option value="Exercício">Exercício</option>
                    <option value="Humor">Humor</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="description">Descrição</Label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="Descreva o hábito registrado..."
                    value={formData.description}
                    onChange={handleChange}
                    className="mt-2"
                    rows={3}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="rating">Avaliação (1-10)</Label>
                  <Input
                    id="rating"
                    name="rating"
                    type="number"
                    min="1"
                    max="10"
                    value={formData.rating}
                    onChange={handleChange}
                    className="mt-2"
                  />
                </div>

                <Button type="submit" className="w-full">
                  Registrar Hábito
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Habits Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Apple className="h-4 w-4 text-orange-500" />
                Alimentação
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {habits.filter(h => h.type === "Alimentação").length}
              </div>
              <p className="text-xs text-muted-foreground">registros esta semana</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Droplets className="h-4 w-4 text-blue-500" />
                Hidratação
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {habits.filter(h => h.type === "Hidratação").length}
              </div>
              <p className="text-xs text-muted-foreground">registros esta semana</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Smile className="h-4 w-4 text-yellow-500" />
                Humor
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {habits.filter(h => h.type === "Humor").length}
              </div>
              <p className="text-xs text-muted-foreground">registros esta semana</p>
            </CardContent>
          </Card>
        </div>

        {/* Habits List */}
        <Card>
          <CardHeader>
            <CardTitle>Histórico de Hábitos</CardTitle>
            <CardDescription>Seus registros recentes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {habits.length > 0 ? (
                habits.map((habit) => (
                  <div key={habit.id} className="flex gap-4 p-4 border rounded-lg bg-muted/50">
                    <div className="flex-shrink-0">
                      {getHabitIcon(habit.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold text-sm">{habit.type}</h4>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(habit.date).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                        {habit.rating && (
                          <div className="text-sm font-semibold text-primary">
                            {habit.rating}/10
                          </div>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-2">{habit.description}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">Nenhum hábito registrado ainda</p>
                  <p className="text-sm text-muted-foreground mt-2">Clique em "Novo Hábito" para começar</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
