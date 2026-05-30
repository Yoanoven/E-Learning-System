import { useListKelas } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function AdminKelas() {
  const { data: kelas, isLoading } = useListKelas();

  if (isLoading) return <div>Loading kelas...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Manajemen Kelas</h2>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama Kelas</TableHead>
              <TableHead>Jurusan</TableHead>
              <TableHead>Tahun Ajaran</TableHead>
              <TableHead>Jumlah Siswa</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {kelas?.map(k => (
              <TableRow key={k.id}>
                <TableCell className="font-medium">{k.nama_kelas}</TableCell>
                <TableCell>{k.jurusan}</TableCell>
                <TableCell>{k.tahun_ajaran}</TableCell>
                <TableCell>{k.jumlah_siswa || 0}</TableCell>
              </TableRow>
            ))}
            {(!kelas || kelas.length === 0) && (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">
                  Tidak ada data kelas.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
