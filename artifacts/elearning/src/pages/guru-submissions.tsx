import { useParams } from "wouter";
import { useGetTugasSubmissions, useInputNilai, getGetTugasSubmissionsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function GuruSubmissions() {
  const { id } = useParams();
  const tugasId = Number(id);
  const { data: submissions, isLoading } = useGetTugasSubmissions(tugasId, {
    query: { enabled: !!tugasId, queryKey: getGetTugasSubmissionsQueryKey(tugasId) }
  });
  
  const [nilaiInput, setNilaiInput] = useState<{ [key: number]: number }>({});
  const inputNilai = useInputNilai();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleInputNilai = (submissionId: number) => {
    const nilai = nilaiInput[submissionId];
    if (nilai === undefined) return;
    
    inputNilai.mutate({
      id: submissionId,
      data: { nilai }
    }, {
      onSuccess: () => {
        toast({ title: "Nilai berhasil disimpan" });
        queryClient.invalidateQueries({ queryKey: getGetTugasSubmissionsQueryKey(tugasId) });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Submissions Tugas</h2>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama Siswa</TableHead>
              <TableHead>Jawaban/File</TableHead>
              <TableHead>Waktu Kumpul</TableHead>
              <TableHead>Nilai</TableHead>
              <TableHead>Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-6">Loading...</TableCell>
              </TableRow>
            ) : submissions?.length === 0 || !submissions ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-6 text-muted-foreground">Belum ada siswa yang mengumpulkan.</TableCell>
              </TableRow>
            ) : (
              submissions.map(sub => (
                <TableRow key={sub.id}>
                  <TableCell className="font-medium">{sub.siswa_nama}</TableCell>
                  <TableCell>
                    {sub.file_path ? (
                      <a href={sub.file_path} target="_blank" rel="noreferrer" className="text-primary hover:underline">Lihat File</a>
                    ) : (
                      <span className="text-sm line-clamp-2">{sub.jawaban}</span>
                    )}
                  </TableCell>
                  <TableCell>{sub.submitted_at ? new Date(sub.submitted_at).toLocaleString('id-ID') : '-'}</TableCell>
                  <TableCell>
                    <div className="w-24">
                      <Input 
                        type="number" 
                        min="0" 
                        max="100" 
                        defaultValue={sub.nilai || ''}
                        onChange={(e) => setNilaiInput({...nilaiInput, [sub.id]: Number(e.target.value)})}
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button size="sm" onClick={() => handleInputNilai(sub.id)}>Simpan</Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
