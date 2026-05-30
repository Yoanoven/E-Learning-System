import { useListMapel } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function AdminMapel() {
  const { data: mapel, isLoading } = useListMapel();

  if (isLoading) return <div>Loading mapel...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Manajemen Mata Pelajaran</h2>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Mata Pelajaran</TableHead>
              <TableHead>Deskripsi</TableHead>
              <TableHead>Guru Pengampu</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mapel?.map(m => (
              <TableRow key={m.id}>
                <TableCell className="font-medium">{m.nama_mapel}</TableCell>
                <TableCell>{m.deskripsi || "-"}</TableCell>
                <TableCell>{m.guru_nama || "-"}</TableCell>
              </TableRow>
            ))}
            {(!mapel || mapel.length === 0) && (
              <TableRow>
                <TableCell colSpan={3} className="text-center py-6 text-muted-foreground">
                  Tidak ada data mata pelajaran.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
