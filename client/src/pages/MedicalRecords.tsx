import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, FileText, Calendar } from "lucide-react";

export default function MedicalRecords() {
  const { user } = useAuth();
  const { data: records, isLoading } = trpc.health.records.list.useQuery();
  const createRecord = trpc.health.records.create.useMutation();

  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    recordType: "",
    recordDate: new Date().toISOString().split('T')[0],
    description: "",
    attachmentUrl: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createRecord.mutateAsync({
        recordType: formData.recordType,
        recordDate: new Date(formData.recordDate),
        description: formData.description,
        attachmentUrl: formData.attachmentUrl || undefined,
      });
      toast.success("Registro médico adicionado com sucesso!");
      setFormData({
        recordType: "",
        recordDate: new Date().toISOString().split('T')[0],
        description: "",
        attachmentUrl: "",
      });
      setIsOpen(false);
    } catch (error) {
      toast.error("Erro ao adicionar registro");
    }
  };

  if (isLoading) return <DashboardLayout><div>Carregando...</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Histórico Médico</h1>
            <p className="text-muted-foreground mt-1">Visualize e gerencie seus registros médicos</p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Novo Registro
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Adicionar Registro Médico</DialogTitle>
                <DialogDescription>
                  Adicione um novo registro ao seu histórico médico
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="recordType">Tipo de Registro</Label>
                  <select
                    id="recordType"
                    name="recordType"
                    value={formData.recordType}
                    onChange={handleChange}
                    className="w-full mt-2 px-3 py-2 border border-input rounded-md bg-background text-foreground"
                    required
                  >
                    <option value="">Selecione um tipo</option>
                    <option value="Exame">Exame</option>
                    <option value="Diagnóstico">Diagnóstico</option>
                    <option value="Medicação">Medicação</option>
                    <option value="Consulta">Consulta</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="recordDate">Data</Label>
                  <Input
                    id="recordDate"
                    name="recordDate"
                    type="date"
                    value={formData.recordDate}
                    onChange={handleChange}
                    className="mt-2"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">Descrição</Label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="Descreva o registro..."
                    value={formData.description}
                    onChange={handleChange}
                    className="mt-2"
                    rows={3}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="attachmentUrl">URL do Documento (opcional)</Label>
                  <Input
                    id="attachmentUrl"
                    name="attachmentUrl"
                    type="url"
                    placeholder="https://..."
                    value={formData.attachmentUrl}
                    onChange={handleChange}
                    className="mt-2"
                  />
                </div>

                <Button type="submit" disabled={createRecord.isPending} className="w-full">
                  {createRecord.isPending ? "Adicionando..." : "Adicionar Registro"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Records Timeline */}
        <div className="space-y-4">
          {records && records.length > 0 ? (
            records.map((record, index) => (
              <Card key={record.id}>
                <CardContent className="pt-6">
                  <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                      {index < (records.length - 1) && (
                        <div className="w-0.5 h-12 bg-border my-2" />
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-foreground">{record.recordType}</h3>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                            <Calendar className="h-4 w-4" />
                            {new Date(record.recordDate).toLocaleDateString('pt-BR')}
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mt-3">{record.description}</p>
                      {record.attachmentUrl && (
                        <a
                          href={record.attachmentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-primary hover:underline mt-2 inline-block"
                        >
                          Ver documento →
                        </a>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="pt-6 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">Nenhum registro médico adicionado ainda</p>
                <p className="text-sm text-muted-foreground mt-2">Clique em "Novo Registro" para adicionar seu primeiro registro</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
