import { useGetSiswaMateri, getGetSiswaMateriQueryKey } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { BookOpen, ExternalLink, FileText } from "lucide-react";

export default function SiswaMateri() {
  const { data: materi, isLoading } = useGetSiswaMateri({}, {
    query: { queryKey: getGetSiswaMateriQueryKey({}) }
  });

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold tracking-tight">Materi Pembelajaran</h2>

      {isLoading ? (
        <div>Loading...</div>
      ) : materi?.length === 0 || !materi ? (
        <div className="text-center py-10 text-muted-foreground">Tidak ada materi tersedia saat ini.</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {materi.map(m => (
            <Card key={m.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl line-clamp-1">{m.judul}</CardTitle>
                  {m.tipe === 'link' ? <ExternalLink className="h-5 w-5 text-muted-foreground" /> :
                   m.tipe === 'file' ? <FileText className="h-5 w-5 text-muted-foreground" /> :
                   <BookOpen className="h-5 w-5 text-muted-foreground" />}
                </div>
                <CardDescription>{m.mapel_nama}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-2">{m.deskripsi || "Tidak ada deskripsi"}</p>
                <div className="mt-4 pt-4 border-t">
                  <a href="#" className="text-sm font-medium text-primary hover:underline">
                    Buka Materi →
                  </a>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
