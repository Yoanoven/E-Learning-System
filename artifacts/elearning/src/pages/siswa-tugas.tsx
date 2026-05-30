import { useState } from "react";
import { useGetSiswaTugas, getGetSiswaTugasQueryKey } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { Link } from "wouter";

export default function SiswaTugas() {
  const { data: tugas, isLoading } = useGetSiswaTugas({}, {
    query: { queryKey: getGetSiswaTugasQueryKey({}) }
  });

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold tracking-tight">Tugas Sekolah</h2>

      {isLoading ? (
        <div>Loading...</div>
      ) : tugas?.length === 0 || !tugas ? (
        <div className="text-center py-10 text-muted-foreground">Tidak ada tugas tersedia.</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tugas.map(t => {
            const isSubmitted = !!t.submission;
            const isGraded = isSubmitted && t.submission?.nilai !== null;
            const isOverdue = new Date(t.deadline) < new Date() && !isSubmitted;

            return (
              <Card key={t.id} className={isOverdue ? "border-destructive" : ""}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl line-clamp-1">{t.judul}</CardTitle>
                    {isGraded ? <CheckCircle2 className="h-5 w-5 text-green-500" /> :
                     isSubmitted ? <Clock className="h-5 w-5 text-yellow-500" /> :
                     isOverdue ? <XCircle className="h-5 w-5 text-destructive" /> :
                     <Clock className="h-5 w-5 text-muted-foreground" />}
                  </div>
                  <CardDescription>{t.mapel_nama}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tenggat Waktu:</span>
                      <span className={isOverdue ? "text-destructive font-medium" : ""}>
                        {new Date(t.deadline).toLocaleDateString('id-ID')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status:</span>
                      <span className="font-medium">
                        {isGraded ? "Sudah Dinilai" : isSubmitted ? "Sudah Dikumpulkan" : "Belum Dikerjakan"}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t">
                    <Link href={`/siswa/tugas/${t.id}`} className="text-sm font-medium text-primary hover:underline">
                      {isSubmitted ? "Lihat Detail →" : "Kerjakan Tugas →"}
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
