import { useState } from "react";
import { useListMateri, getListMateriQueryKey } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export default function GuruMateri() {
  const [mapelId, setMapelId] = useState<number | undefined>(undefined);
  
  const { data: materi, isLoading } = useListMateri(
    mapelId ? { mapel_id: mapelId } : {},
    { query: { queryKey: getListMateriQueryKey(mapelId ? { mapel_id: mapelId } : {}) } }
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Manajemen Materi</h2>
        <Button>Tambah Materi</Button>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Judul</TableHead>
              <TableHead>Mata Pelajaran</TableHead>
              <TableHead>Kelas</TableHead>
              <TableHead>Tipe</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-6">Loading...</TableCell>
              </TableRow>
            ) : materi?.length === 0 || !materi ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">Tidak ada materi</TableCell>
              </TableRow>
            ) : (
              materi.map(m => (
                <TableRow key={m.id}>
                  <TableCell className="font-medium">{m.judul}</TableCell>
                  <TableCell>{m.mapel_nama}</TableCell>
                  <TableCell>{m.kelas_nama}</TableCell>
                  <TableCell className="capitalize">{m.tipe}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
