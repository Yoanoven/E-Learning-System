import { useState } from "react";
import { useListTugas, getListTugasQueryKey } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function GuruTugas() {
  const [mapelId, setMapelId] = useState<number | undefined>(undefined);
  
  const { data: tugas, isLoading } = useListTugas(
    mapelId ? { mapel_id: mapelId } : {},
    { query: { queryKey: getListTugasQueryKey(mapelId ? { mapel_id: mapelId } : {}) } }
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Manajemen Tugas</h2>
        <Button>Tambah Tugas</Button>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Judul</TableHead>
              <TableHead>Mata Pelajaran</TableHead>
              <TableHead>Kelas</TableHead>
              <TableHead>Tipe</TableHead>
              <TableHead>Deadline</TableHead>
              <TableHead>Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-6">Loading...</TableCell>
              </TableRow>
            ) : tugas?.length === 0 || !tugas ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-6 text-muted-foreground">Tidak ada tugas</TableCell>
              </TableRow>
            ) : (
              tugas.map(t => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium">{t.judul}</TableCell>
                  <TableCell>{t.mapel_nama}</TableCell>
                  <TableCell>{t.kelas_nama}</TableCell>
                  <TableCell className="capitalize">{t.tipe.replace('_', ' ')}</TableCell>
                  <TableCell>{new Date(t.deadline).toLocaleDateString('id-ID')}</TableCell>
                  <TableCell>
                    <Link href={`/guru/tugas/${t.id}/submissions`} className="text-primary hover:underline text-sm font-medium">
                      Lihat Submissions ({t.total_submissions || 0})
                    </Link>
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
