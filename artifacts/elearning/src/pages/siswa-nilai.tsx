import { useGetSiswaNilai, getGetSiswaNilaiQueryKey } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function SiswaNilai() {
  const { data: nilai, isLoading } = useGetSiswaNilai({
    query: { queryKey: getGetSiswaNilaiQueryKey() }
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Daftar Nilai</h2>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Mata Pelajaran</TableHead>
              <TableHead>Judul Tugas</TableHead>
              <TableHead>Nilai</TableHead>
              <TableHead>Catatan Guru</TableHead>
              <TableHead>Tanggal Dinilai</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-6">Loading...</TableCell>
              </TableRow>
            ) : nilai?.length === 0 || !nilai ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-6 text-muted-foreground">Belum ada nilai.</TableCell>
              </TableRow>
            ) : (
              nilai.map((n, i) => (
                <TableRow key={i}>
                  <TableCell className="font-medium">{n.mapel_nama}</TableCell>
                  <TableCell>{n.judul_tugas}</TableCell>
                  <TableCell className="font-semibold text-primary">
                    {n.nilai !== null ? `${n.nilai} / ${n.nilai_maks}` : 'Belum Dinilai'}
                  </TableCell>
                  <TableCell className="italic text-sm">{n.feedback || '-'}</TableCell>
                  <TableCell>{n.dinilai_at ? new Date(n.dinilai_at).toLocaleDateString('id-ID') : '-'}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
