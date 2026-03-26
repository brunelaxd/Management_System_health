import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";

export default function Profile() {
  const { user } = useAuth();
  const { data: profile, isLoading } = trpc.health.profile.get.useQuery();
  const updateProfile = trpc.health.profile.update.useMutation();

  const [formData, setFormData] = useState({
    heightCm: profile?.heightCm || "",
    weightKg: profile?.weightKg || "",
    bloodType: profile?.bloodType || "",
    allergies: profile?.allergies || "",
    medicalConditions: profile?.medicalConditions || "",
    lifestyleGoals: profile?.lifestyleGoals || "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile.mutateAsync({
        heightCm: formData.heightCm ? parseFloat(formData.heightCm) : undefined,
        weightKg: formData.weightKg ? parseFloat(formData.weightKg) : undefined,
        bloodType: formData.bloodType || undefined,
        allergies: formData.allergies || undefined,
        medicalConditions: formData.medicalConditions || undefined,
        lifestyleGoals: formData.lifestyleGoals || undefined,
      });
      toast.success("Perfil atualizado com sucesso!");
    } catch (error) {
      toast.error("Erro ao atualizar perfil");
    }
  };

  if (isLoading) return <DashboardLayout><div>Carregando...</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Meu Perfil</h1>
          <p className="text-muted-foreground mt-1">Gerencie seus dados de saúde pessoais</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Informações Pessoais</CardTitle>
            <CardDescription>Seu nome e email cadastrados</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Nome</Label>
                <Input value={user?.name || ""} disabled className="mt-2" />
              </div>
              <div>
                <Label>Email</Label>
                <Input value={user?.email || ""} disabled className="mt-2" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Dados de Saúde</CardTitle>
            <CardDescription>Informações importantes para análise personalizada</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="heightCm">Altura (cm)</Label>
                  <Input
                    id="heightCm"
                    name="heightCm"
                    type="number"
                    placeholder="170"
                    value={formData.heightCm}
                    onChange={handleChange}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="weightKg">Peso (kg)</Label>
                  <Input
                    id="weightKg"
                    name="weightKg"
                    type="number"
                    placeholder="70"
                    value={formData.weightKg}
                    onChange={handleChange}
                    className="mt-2"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="bloodType">Tipo Sanguíneo</Label>
                <Input
                  id="bloodType"
                  name="bloodType"
                  placeholder="O+"
                  value={formData.bloodType}
                  onChange={handleChange}
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="allergies">Alergias</Label>
                <Textarea
                  id="allergies"
                  name="allergies"
                  placeholder="Liste suas alergias conhecidas..."
                  value={formData.allergies}
                  onChange={handleChange}
                  className="mt-2"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="medicalConditions">Condições Médicas</Label>
                <Textarea
                  id="medicalConditions"
                  name="medicalConditions"
                  placeholder="Descreva qualquer condição médica relevante..."
                  value={formData.medicalConditions}
                  onChange={handleChange}
                  className="mt-2"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="lifestyleGoals">Objetivos de Estilo de Vida</Label>
                <Textarea
                  id="lifestyleGoals"
                  name="lifestyleGoals"
                  placeholder="Descreva seus objetivos de saúde e bem-estar..."
                  value={formData.lifestyleGoals}
                  onChange={handleChange}
                  className="mt-2"
                  rows={3}
                />
              </div>

              <Button type="submit" disabled={updateProfile.isPending}>
                {updateProfile.isPending ? "Salvando..." : "Salvar Alterações"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
