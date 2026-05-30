import { useGetRekapNilai, getGetRekapNilaiQueryKey } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function GuruNilai() {
  const { data: rekap, isLoading } = useGetRekapNilai(1, { // Hardcoded to 1 for demo without complex select
    query: { queryKey: getGetRekapNilaiQueryKey(1) }
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Rekap Nilai Siswa</h2>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama Siswa</TableHead>
              <TableHead>Rata-rata Nilai</TableHead>
              <TableHead>Detail Nilai</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center py-6">Loading...</TableCell>
              </TableRow>
            ) : rekap?.length === 0 || !rekap ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center py-6 text-muted-foreground">Tidak ada data nilai</TableCell>
              </TableRow>
            ) : (
              rekap.map((r, i) => (
                <TableRow key={i}>
                  <TableCell className="font-medium">{r.siswa_nama}</TableCell>
                  <TableCell>{r.rata_rata ? r.rata_rata.toFixed(2) : '-'}</TableCell>
                  <TableCell>
                    {r.nilai_list?.map(n => (
                      <div key={n.assignment_id} className="text-sm">
                        {n.judul_tugas}: {n.nilai || 'Belum dinilai'} / {n.nilai_maks}
                      </div>
                    ))}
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
