import { useParams, useLocation } from "wouter";
import { useState } from "react";
import { useGetSiswaTugas, useSubmitTugas, getGetSiswaTugasQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function SiswaTugasDetail() {
  const { id } = useParams();
  const tugasId = Number(id);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Find the specific assignment from the list
  const { data: tugasList, isLoading } = useGetSiswaTugas({}, {
    query: { queryKey: getGetSiswaTugasQueryKey({}) }
  });
  
  const tugas = tugasList?.find(t => t.id === tugasId);
  
  const [jawaban, setJawaban] = useState("");
  const [filePath, setFilePath] = useState("");
  
  const submitTugas = useSubmitTugas();

  if (isLoading) return <div>Loading...</div>;
  if (!tugas) return <div>Tugas tidak ditemukan.</div>;

  const isSubmitted = !!tugas.submission;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitTugas.mutate({
      id: tugasId,
      data: {
        jawaban: tugas.tipe === "essay_online" ? jawaban : null,
        file_path: tugas.tipe === "upload_file" ? filePath : null
      }
    }, {
      onSuccess: () => {
        toast({ title: "Tugas berhasil dikumpulkan" });
        queryClient.invalidateQueries({ queryKey: getGetSiswaTugasQueryKey({}) });
        setLocation("/siswa/tugas");
      }
    });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">{tugas.judul}</h2>
        <p className="text-muted-foreground mt-2">{tugas.mapel_nama} • Deadline: {new Date(tugas.deadline).toLocaleString('id-ID')}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Deskripsi Tugas</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap">{tugas.deskripsi || "Tidak ada deskripsi."}</p>
        </CardContent>
      </Card>

      {isSubmitted ? (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle>Status Pengumpulan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-md bg-muted p-4">
              <p className="text-sm font-medium">Dikumpulkan pada: {new Date(tugas.submission!.submitted_at!).toLocaleString('id-ID')}</p>
              {tugas.tipe === "essay_online" ? (
                <div className="mt-2 text-sm whitespace-pre-wrap">{tugas.submission!.jawaban}</div>
              ) : (
                <div className="mt-2 text-sm">
                  <a href={tugas.submission!.file_path!} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                    Lihat File Terkirim
                  </a>
                </div>
              )}
            </div>
            
            {tugas.submission!.nilai !== null && (
              <div className="rounded-md border p-4 space-y-2">
                <h4 className="font-semibold text-lg">Nilai: {tugas.submission!.nilai} / {tugas.nilai_maks}</h4>
                {tugas.submission!.feedback && (
                  <div>
                    <span className="text-sm font-medium text-muted-foreground">Catatan Guru:</span>
                    <p className="text-sm italic">"{tugas.submission!.feedback}"</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Kumpulkan Tugas</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {tugas.tipe === "essay_online" ? (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Jawaban Anda</label>
                  <Textarea 
                    rows={6} 
                    value={jawaban} 
                    onChange={e => setJawaban(e.target.value)} 
                    placeholder="Ketik jawaban Anda di sini..."
                    required
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Link / Path File</label>
                  <Input 
                    value={filePath} 
                    onChange={e => setFilePath(e.target.value)} 
                    placeholder="Masukkan URL file Google Drive / dll"
                    required
                  />
                </div>
              )}
              <Button type="submit" disabled={submitTugas.isPending}>
                {submitTugas.isPending ? "Mengirim..." : "Kumpulkan"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
